# Runbook — Agent-Driven Development & Release

Operational procedures for the architecture in [architecture.md](./architecture.md).
Until the Release Gateway is implemented, this is the intended target runbook;
sections marked **[bootstrap]** are one-time setup tasks.

> **Current repo state (2026-12-27):** `Aksaraa01/wedding` is **public** on a
> GitHub Free org so rulesets, environment required reviewers, and unmetered
> Actions remain available. Secrets live in Environment secrets only (repo-level
> secrets empty); `staging` and `prod` deployment branch policy is `main`;
> `prod` requires reviewer `askaraamini`; rulesets on `main`/`prod` are active;
> default workflow token is read-only; fork PR workflows require approval for
> all external contributors; secret scanning + push protection enabled. Public
> repo means source/docs/ledger/Actions logs are readable by anyone — never put
> secrets or customer data in git or logs.

## 1. One-time bootstrap

### 1.1 GitHub App and gateway secret

1. Create a GitHub App installed on `Aksaraa01/wedding` with permissions from
   `architecture.md` §1.3 (Metadata read, Contents write, Pull requests write,
   Actions write, Checks read; no Secrets, no Administration).
2. Store the App ID and private key only in the Release Gateway secret store.
3. Deploy the gateway (recommended: serverless Cloudflare Worker; never on the
   production VPS). Record its base URL.
4. Configure gateway owner identity + passkey/TOTP step-up in the gateway
   secret store/vault.

### 1.2 Move GitHub secrets to Environments

In GitHub repository settings → Environments:

- Create/keep `staging`:
  - secrets: `ENV_BUILD_STAGING`, `ENV_RUNTIME_STAGING`, `VPS_SSH_KEY`,
    `VPS_KNOWN_HOSTS`
  - deployment branches and tags: only `main`
  - required reviewers: none (team triggers via gateway)
- Create/keep `prod`:
  - secrets: `ENV_BUILD_PROD`, `ENV_RUNTIME_PROD`, `PROD_DB_PASSWORD` (if
    used), `VPS_SSH_KEY`, `VPS_KNOWN_HOSTS`
  - deployment branches and tags: only `main`
  - required reviewers: owner / release-approver identity

Delete the moved secrets from repository-level Actions secrets after
verifying the workflow uses environment secrets.

### 1.3 Harden the repository

- Add `environment: ${{ inputs.target }}` to the `deploy` job in
  `.github/workflows/deploy.yml`.
- Add `.github/workflows/verify.yml`: PR/branch lint, typecheck, tests that
  need no secrets.
- Add `CODEOWNERS`:
  - `.github/**` → owner/release-approver
  - `scripts/**` → owner/release-approver
  - `docs/agent-release/**` → owner/release-approver
- Rulesets on `main` and `prod`:
  - block deletion and non-fast-forward/force-push;
  - require pull request + owner/release-approver approval for `main`;
  - require `verify` check;
  - only release bot/identity may bypass for ledger commits or release picks
    (do not grant broad bypass to the gateway app if that allows workflow
    edits to run with secrets);
  - `prod` remains linear history (cherry-pick only).
- Disable repo-level access for team members; they do not need GitHub accounts
  or invitation to the org for day-to-day work.
- In GitHub Actions settings, disallow unreviewed workflow runs from branches
  / outside collaborators as applicable.

### 1.4 Verify secrets do not leak

From a team account/device test:

- `env | grep -i -E 'github|token|ssh|supabase'` should show no production
  credentials.
- `ls ~/.ssh` has no `aksaraa_deploy` key.
- `git push origin main` fails (no credentials/remote not on GitHub).
- Triggering a workflow from a random team branch cannot access environment
  secrets.

## 2. Team onboarding (per device) — v1 commands

1. Install OpenCode on the device; sign in and `/connect` to the OpenCode
   Console workspace `Aksaraa` (member role, spend limit set). Node 22+ (Node 26
   observed working) and Git are required for the helper CLI; install on PATH
   when possible (otherwise invoke via full path e.g.
   `C:\Program Files\nodejs\node.exe` and `C:\Program Files\Git\cmd\git.exe`).
2. On the **owner device**, create a one-time enrollment code (10 min TTL):
   ```bash
   node scripts/agent-release/agent.mjs admin-enroll --member <name> --role team
   ```
3. On the **team device**, in the wedding repo clone:
   ```bash
   node scripts/agent-release/agent.mjs enroll <code>
   node scripts/agent-release/agent.mjs whoami   # expect role: team
   ```
   The device token is stored at `~/.config/aksaraa/release-device.json`.
4. Clone/fetch repo (public HTTPS read) and run safe local checks.
5. The generic MCP/git-remote onboarding in section 3 is the future full
   gateway; v1 uses the CLI endpoints.

No GitHub login, no SSH key, no `.env` file on the device.

## 2b. Enrollment code rotation / offboarding (v1)

- Codes expire after 600 seconds; create a fresh one for each device.
- Owner can list/revoke devices:
  ```bash
  node scripts/agent-release/agent.mjs admin-devices
  node scripts/agent-release/agent.mjs admin-revoke <device-id>
  ```
- Admin token lives only on the owner device at
  `~/.config/aksaraa/release-admin-token`; never copy it to a team device.

## 3. Daily development flow

1. Ask agent: "start task `<topic>`".
   - Agent fetches latest `main`, creates branch `team/<member>/<topic>`.
2. Agent edits code; run local no-secret checks (lint, typecheck, unit tests).
3. Optional: preview locally using local Supabase/seed data only — never
   production credentials.
4. Ask agent: "submit this change".
   - Agent commits locally on `team/<member>/<topic>` (clean tree, no secrets).
   - Agent runs:
     ```bash
     node scripts/agent-release/agent.mjs submit --title "<title>" --body "<body>"
     ```
   - Gateway creates/updates the branch via GitHub App, opens/updates the PR
     (bot author), and runs `verify` CI.
   - Agent reports PR summary and checks. `agent.mjs changes [pr_number]` lists
     or inspects open PRs.
5. Team cannot merge or deploy prod. Wait for owner review.

## 4. Review, auto-merge, and production gate

1. CI `verify` runs automatically on the gateway PR (typecheck, unit tests,
   tree doctor; no secrets). The gateway already blocks team edits to protected
   paths (`.github/**`, deploy/ops scripts, `.env*`, keys) and foreign branch
   namespaces.
2. When `Verify` succeeds on a gateway-bot PR into `main` from `team/*`, the
   `auto-merge.yml` workflow merges it into `main` automatically and deletes the
   remote team branch. Owner PR review is therefore **not a blocker** for
   staging/testing. Owner can still inspect via `gh pr view`/`agent.mjs changes`.
3. Owner reviews PRs asynchronously for quality; revert via normal PR/revert if
   needed. Human owner review remains mandatory before **production** promotion
   (see §6).
4. Ledger/commit automation remains unchanged.

## 5. Staging deploy (team or owner)

Precondition: change is already merged into `main`.

1. Ask agent: "deploy staging" (or "dry run staging first").
2. Agent runs (team or owner device):
   ```bash
   node scripts/agent-release/agent.mjs staging --dry-run   # build + guard only
   node scripts/agent-release/agent.mjs staging             # real staging deploy
   ```
   The CLI asks the gateway to dispatch `Deploy` with `target=staging`,
   `source_branch=main` and the current `main` SHA as `pinned_sha`; it polls
   `/api/deploy/status` and prints failed steps + log excerpt on failure.
   - Pinned SHA keeps the build deterministic even if `main` moves while the
     run is queued (`build-env.mjs --commit`, guard `--commit`, and deploy
     checkout all use the same pinned SHA).
   - `deploy.sh` uses one VPS-wide lock (`/home/askaraa/.aksaraa-vps-deploy.lock`)
     shared by staging and prod; a second deploy waits up to 9 min. Do not
     dispatch prod/rehearsal and staging at the same time; also remember a
     concurrency group keeps only 1 running + 1 pending — a third dispatch
     cancels the older pending run.
   - The predeploy guard allows `HEAD` behind `origin/<branch>` only when all
     newer commits touch `releases/ledger.jsonl` or `docs/**`; any app/script
     change still aborts the deploy and rolls back.
3. Agent reports run id, pinned commit, build ID, smoke result, ledger entry.
4. Verify staging:
   - `/api/health` returns `origin: biznet`, `db: ok`;
   - `/api/health/env` (with health token via agent/runner-only path) or
     workflow log confirms expected commit/build ID;
   - affected templates/pages tested (UI change → screenshot via headless
     browser; API change → hit endpoint);
   - ledger shows `staged`.
5. On failure: gateway `/api/deploy/status` returns `jobs`, `failed_steps` and a
   bounded `log_excerpt` (from the failed GitHub Actions job) so the CLI can
   show it to the team; owner also gets the failure email. No prod action.

## 5b. Email notification for staging review (Resend)

`deploy.yml` has a final `Notify by email (Resend)` step that runs on every
non-dry-run deploy (`if: always()`), including failures. Staging success emails
`"Staging ready for review: <change>"`; failure emails include failed step
names and job status; prod gets its own subject.

Change context resolution walks first-parent history (up to 15 commits),
skips `chore(release):*` ledger commits, and resolves a PR via GitHub API or
`Merge pull request #N` / `(#N)` commit subject. It includes PR title/link,
author, up to 8 changed files, and a PR summary; unavailable fields are omitted
(never `n/a`). Non-PR commits fall back to the commit subject. Email logs from
the running job itself are not fetched; the gateway status API carries the log
excerpt after completion.

Required **Environment secrets** in both `staging` and `prod`:

- `NOTIFY_RESEND_API_KEY` — Resend API key with sending access (only the
  workflow runner sees it)
- `NOTIFY_EMAIL_TO` — owner recipient address (comma-separated allowed)
- `NOTIFY_EMAIL_FROM` — optional verified sender, default
  `onboarding@resend.dev` (Resend's test sender only delivers to the account
  owner's address unless a domain is verified, e.g. `notify@aksaraa.com`)

Set them (never paste values into chat or commit):

```bash
gh secret set NOTIFY_RESEND_API_KEY --env staging --repo Aksaraa01/wedding
gh secret set NOTIFY_RESEND_API_KEY --env prod --repo Aksaraa01/wedding
gh secret set NOTIFY_EMAIL_TO --env staging --repo Aksaraa01/wedding
gh secret set NOTIFY_EMAIL_TO --env prod --repo Aksaraa01/wedding
gh secret set NOTIFY_EMAIL_FROM --env staging --repo Aksaraa01/wedding
gh secret set NOTIFY_EMAIL_FROM --env prod --repo Aksaraa01/wedding
```

If the Resend secrets are absent the step logs `skipping` and never fails the
deploy. Dry-run deploys do not send email.

## 6. Production release (owner only)

1. Owner asks agent: "prepare release for commit `<sha>`".
   - Agent verifies commit was staged & verified.
   - Owner picks commit(s) to `prod` with existing `release:pick` flow
     (cherry-pick `-x`, ledger pick entry) from the owner device (v1 has no
     gateway prod/pick tool).
   - Mandatory rehearsal: `gh workflow run deploy.yml -f target=staging
     -f source_branch=prod -f dry_run=false` (optionally pass
     `-f pinned_sha=<prod tip SHA>`).
   - Agent verifies rehearsal (health, affected pages, CSS/HTML checks).
2. Owner asks: "deploy prod".
   - Owner triggers `gh workflow run deploy.yml -f target=prod` (optionally
     `-f pinned_sha=<prod SHA>`). Do not dispatch staging concurrently: the VPS
     lock serializes syncs, and pushing ledger/verify to `main` while a main
     staging deploy is syncing can abort that staging run (ledger/docs-only
     upstream commits are now ignored by the guard, but avoid parallel pushes
     during release).
   - GitHub Environments `prod` requires reviewer approval (owner / future
     release-approver).
   - Runner builds prod from `prod`, deploys to VPS, smoke tests, writes
     ledger `deployed`.
3. Agent verifies prod:
   - `RELEASE.json` / `/api/health/env` commit matches,
   - `/api/health` ok,
   - affected pages live,
   - production test data only `rafi-novi` per `AGENTS.md`.
4. If anything is wrong, use rollback (§7) and inform owner immediately.

## 7. Rollback production

1. Owner asks agent: "rollback prod to `<previous verified sha>`".
2. On the owner device, trigger prod deploy for the target verified release
   using the existing rollback mechanism; record reason/evidence (gateway
   rollback tool with step-up is future work).
3. Verify `/api/health`, `/api/health/env` commit matches, affected pages;
   record evidence in audit/ledger.

## 8. Device revocation and offboarding

- Remove/disable the device in gateway → token rejected immediately.
- For team member offboarding: revoke all their devices, revoke pending
  enrollment codes, audit last actions.
- Rotate GitHub App private key if compromise is suspected; update gateway
  secret store; verify old token fails.
- Rotate owner passkey/TOTP and gateway admin credentials periodically.

## 9. Gateway / GitHub outage

- Gateway down: agents report unavailable; no deploy possible; local git work
  stays on devices.
- GitHub Actions down: staging/prod deploys queue/fail; no manual SSH fallback
  from team devices. Owner may use documented emergency path if required.
- GitHub org lockout: owner uses offline break-glass recovery to restore
  access and re-bootstrap the GitHub App/gateway credentials.

## 10. Incident checklist

1. Revoke affected device token(s) and/or GitHub App key.
2. Freeze prod deploys if integrity is in doubt.
3. Inspect gateway audit log + GitHub audit log + workflow runs + ledger.
4. Roll back prod to last known-good verified commit if needed.
5. Rotate exposed credentials; document incident in `docs/known-issues/`.
