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

## 2. Team onboarding (per device)

1. Install OpenCode on the device; sign in and `/connect` to the OpenCode
   Console workspace `Aksaraa` (member role, spend limit set).
2. Owner agent creates a one-time enrollment code in the gateway for member
   `<name>`, role `team`, TTL minutes.
3. In OpenCode, the agent configures:
   - remote MCP `aksaraa-release` (gateway URL);
   - git remote `gateway` pointing to gateway git endpoint;
   - device token stored in OS keychain (via enrollment code exchange).
4. Agent runs `whoami` → expects `role: team`, device id visible.
5. Agent clones/fetches repo (public HTTPS read or gateway remote) and runs
   safe local checks; pushes only via gateway.

No GitHub login, no SSH key, no `.env` file on the device.

## 3. Daily development flow

1. Ask agent: "start task `<topic>`".
   - Agent fetches latest `main`, creates branch `team/<member>/<topic>`.
2. Agent edits code; run local no-secret checks (lint, typecheck, unit tests).
3. Optional: preview locally using local Supabase/seed data only — never
   production credentials.
4. Ask agent: "submit this change".
   - Agent commits and pushes to gateway remote.
   - Gateway mirrors to GitHub branch namespace, opens PR as bot, runs
     `verify` CI.
   - Agent reports PR summary and checks.
5. Team cannot merge or deploy prod. Wait for owner review.

## 4. Owner review and merge

1. Owner asks agent: "summarize PR #N and its checks".
   - Agent reads diff/checks via gateway; highlights risk and tests.
2. Owner approves or requests changes.
3. On approval, agent calls `merge_change`; gateway requires fresh owner
   step-up bound to the PR/commit, then merges using the release-approver
   identity.
4. Ledger/commit automation remains unchanged.

## 5. Staging deploy (team or owner)

Precondition: change is already merged into `main`.

1. Ask agent: "deploy staging" (or "dry run staging first").
2. Agent calls `trigger_staging_deploy`:
   - `dry_run=true` → build + predeploy guard only; no upload/restart.
   - `dry_run=false` → `Deploy` workflow `target=staging`,
     `source_branch=main`.
3. Agent polls `get_deploy_status`; report run id, commit, build ID, smoke
   result, ledger entry.
4. Verify staging:
   - `/api/health` returns `origin: biznet`, `db: ok`;
   - `/api/health/env` (with health token via agent/runner-only path) or
     workflow log confirms expected commit/build ID;
   - affected templates/pages tested (UI change → screenshot via headless
     browser; API change → hit endpoint);
   - ledger shows `staged`.
5. On failure: agent returns workflow error excerpt (bounded); no prod action.
   Fix on a new branch/PR.

## 6. Production release (owner only)

1. Owner asks agent: "prepare release for commit `<sha>`".
   - Agent verifies commit was staged & verified.
   - Picks commit(s) to `prod` via gateway release flow
     (`release:pick` semantics, cherry-pick `-x`, ledger pick entry).
   - Mandatory rehearsal: `trigger_staging_deploy` with
     `source_branch=prod`.
   - Agent verifies rehearsal (health, affected pages, CSS/HTML checks).
   - Agent records `verify_release`.
2. Owner asks: "deploy prod".
   - Gateway requires fresh owner step-up bound to the commit SHA.
   - GitHub Environments `prod` requires reviewer approval (second gate).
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
2. Gateway requires step-up + reason.
3. Agent dispatches prod deploy for the target verified release (existing
   rollback mechanism / `deploy.sh`), updates ledger/release record.
4. Verify `/api/health`, `/api/health/env` commit matches, affected pages;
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
