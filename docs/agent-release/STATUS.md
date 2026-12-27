# STATUS — Agent-Driven Development & Release

Last updated: **2026-12-27**
Owner device used for bootstrap: `DESKTOP-S7J1RLK` (Windows), GitHub account
`askaraamini` (org/repo admin).
This file is the living handoff. **Read this first in any new agent session**,
then follow [README.md](./README.md), [architecture.md](./architecture.md),
[runbook.md](./runbook.md), and [testing.md](./testing.md).

## TL;DR

- GitHub bootstrap for Phase 1 is **done** (public repo + environment secrets +
  environment branch policy + prod reviewer + verify workflow + public-repo
  Actions hardening).
- Release Gateway **v1 is deployed** on Cloudflare Workers:
  `https://aksaraa-release-gateway.aksaraa-gateway.workers.dev`
  (GitHub App `aksaraa-release-gateway` id `6417263`, installation `198085013`
  installed on `Aksaraa01/wedding`).
- Source code of the Worker is in private repo `Aksaraa01/release-gateway`.
- Team-facing helper CLI: `scripts/agent-release/agent.mjs` in this repo
  (Node 22+).
- Real team device `tim` is **enrolled** (role `team`, device id
  `6d098eed-9fad-449b-9d25-29788766c9b3`); clean-device checks and v1 negative
  checks passed.
- **Auto-merge active:** `Verify` CI success on a gateway-bot PR into `main`
  from a `team/*` branch merges automatically (`auto-merge.yml`); owner PR
  review is no longer a blocker for staging/testing. PR #2 auto-merged to
  `main` as `b575f0bf` after Verify run `52113067707` succeeded.
- Production deploys remain **owner-only** via local `gh`; v1 has no merge /
  prod / rollback gateway endpoint and no MCP/git smart-HTTP yet.
- Real team device staging E2E **done** (2026-12-27): dry-run run `52113443951`
  and real staging deploy run `52113711308` (sha `f7ab141a`, build ID
  `-qCAw1CH8Ic8mJ8mMSmlq`) both success; ledger `staged` entry committed on
  `main`; staging `/api/health` `{"status":"ok","origin":"biznet","db":"ok"}`.
- Next: owner-only production release flow (verify/pick/rehearsal/prod deploy,
  see runbook §6) and future gateway v2 work.

## What is done

### Documentation
- Architecture, runbook, testing, threat model, and this STATUS file are in
  `docs/agent-release/` on GitHub `main`.
- `AGENTS.md` points every new agent session here and states team-device hard
  rules.

### GitHub hardening (2026-12-27)
- Repository `Aksaraa01/wedding` is **public** on GitHub Free so rulesets,
  environment required reviewers, and unmetered Actions stay available.
  - Sole collaborator/org member: `askaraamini` (admin). No forks, no other
    invitations.
  - Public exposure: source, docs, ledger, workflow YAML, Actions logs are
    world-readable. **Never** commit secrets/customer data or print secrets/PII
    in logs.
- Secrets live only in **Environment secrets** (repo-level secrets empty):
  - `staging`: `ENV_BUILD_STAGING`, `ENV_RUNTIME_STAGING`, `VPS_SSH_KEY`,
    `VPS_KNOWN_HOSTS`
  - `prod`: `ENV_BUILD_PROD`, `ENV_RUNTIME_PROD`, `VPS_SSH_KEY`,
    `VPS_KNOWN_HOSTS`
  - `PROD_DB_PASSWORD` unset; workflow uses existing schema-gate fallback.
- Environments: `staging` and `prod` deployment branch policy = `main` only;
  `prod` required reviewer = `askaraamini` (`prevent_self_review: false`).
- `deploy.yml` deploy job uses `environment: ${{ inputs.target }}`.
- Added `verify.yml` (typecheck, unit tests, tree doctor; no secrets, read-only
  token), `auto-merge.yml`, `CODEOWNERS` (`.github/`, `scripts/`,
  `docs/agent-release/` → `@askaraamini`).
- Rulesets active: `main` (deletion, non-fast-forward), `prod` (deletion,
  non-fast-forward, linear history).
- Public Actions hardening: default workflow token read-only; fork PR approval =
  `all_external_contributors`; secret scanning + push protection enabled.

### Release Gateway v1 (Cloudflare Worker)
- Worker: `aksaraa-release-gateway` at
  `https://aksaraa-release-gateway.aksaraa-gateway.workers.dev`
  (health endpoint `/health`).
- Cloudflare account: `askaraa.mini@gmail.com`
  (`b375188e5f56e7ac92108a9d29c6e2ef`); `workers.dev` subdomain
  `aksaraa-gateway`; KV namespace `GATEWAY_KV` id
  `a746decf6f344d5eae3537a7ecb191f3`.
- Worker secrets (names only): `GITHUB_APP_ID`, `GITHUB_INSTALLATION_ID`,
  `GITHUB_APP_PRIVATE_KEY` (PKCS#8), `ADMIN_TOKEN`.
- GitHub App: `aksaraa-release-gateway` (id `6417263`, installation `198085013`,
  org `Aksaraa01`, selected repo `Aksaraa01/wedding`; permissions: metadata
  read, checks read, contents write, pull_requests write, actions write; events
  none).
- Source repo: private `Aksaraa01/release-gateway`.
- Helper CLI: `scripts/agent-release/agent.mjs` (Node 22+). Device token stored
  at `~/.config/aksaraa/release-device.json`; owner admin token stored at
  `~/.config/aksaraa/release-admin-token` on the owner device only.
- v1 capabilities:
  - `enroll <code>`, `whoami`, `changes [pr]`
  - `submit --title ... [--body ...] [--branch team/<member>/<topic>]` → commits
    changed files via GitHub App, pushes `team/<member>/*` branch, opens/updates
    PR; team role blocked from `.github/**`, deploy/ops scripts, `.env*`, keys.
  - `staging [--dry-run] [--no-wait]`, `status [run_id]` → dispatch `Deploy`
    target `staging` from `main` and poll run status.
  - Owner admin: `admin-enroll --member <name> --role team|owner`,
    `admin-devices`, `admin-revoke <device-id>`.
  - No prod deploy, merge, rollback endpoint; owner uses `gh` locally.
  - No MCP server or git smart-HTTP endpoint yet (future v2).

### Auto-merge workflow (added 2026-12-27)
- `.github/workflows/auto-merge.yml` triggers on `Verify` `workflow_run`
  completion (pull_request only). It merges only when:
  - Verify conclusion = success;
  - PR is open, not draft, base `main`, head branch `team/*` in this repo;
  - PR author is the gateway bot (`aksaraa-release-gateway[bot]` /
    `app/aksaraa-release-gateway`);
  - changed files contain no protected paths (`.github/**`, deploy/ops scripts,
    `.env*`, key files).
- After merge it deletes the remote team branch.
- Owner PR review is optional/asynchronous; production promotion remains
  owner-only.

### Email notification (added 2026-12-27, awaiting Resend secrets)
- `deploy.yml` now has a final `Notify by email (Resend)` step (`if: always()`,
  non-dry-run only) that emails the owner:
  - staging success: `Staging deploy SUCCESS — ready for review` with commit,
    branch, workflow run URL;
  - staging/prod failure: failure subject + run URL; prod success: prod subject.
- Required Environment secrets in **both** `staging` and `prod`:
  `NOTIFY_RESEND_API_KEY`, `NOTIFY_EMAIL_TO`, optional `NOTIFY_EMAIL_FROM`
  (default sender `onboarding@resend.dev`). Currently NOT set — step skips.
- To activate: create a Resend API key (sending access) and set the secrets on
  the owner device (see runbook §5b). Test by running a real staging deploy and
  confirming the email arrives.
- If no verified Resend domain yet, `onboarding@resend.dev` can only deliver to
  the Resend account owner email; otherwise verify a domain and set
  `NOTIFY_EMAIL_FROM`.

### Verification evidence already run
- GitHub `verify.yml`: runs `52103123181`, `52104141519` success; staging
  dry-runs `52103127968`, `52104145868` success.
- Gateway `/health` returned `{"ok":true,...}`.
- Owner device enrollment + `whoami` ✓; `changes` via GitHub App ✓.
- Test team device (`e2etest`, temporary): enrollment, submit → PR #1, negative
  checks (admin 401, `/api/deploy/prod` 404, protected path 403, foreign
  namespace 403), PR closed/branch deleted, device revoked.
- Gateway-triggered staging dry-run run `52108403758` — success.
- Real team device (`tim`, `LAPTOP-1MH9R47N`):
  - enrolled + `whoami` ✓; clean-device checks (S1 failed push, no `gh`, no
    `~/.ssh`, no `.env`/credential files) ✓;
  - v1 negative checks ✓ (admin 401, prod/merge 404, protected paths/namespace
    403);
  - submitted PR #2 via gateway bot → `Verify` succeeded; auto-merge workflow
    run `52113067707` succeeded; PR #2 merged as `b575f0bf`;
  - team-token staging dry-run runs `52111369978` (sha `61fea12`) and
    `52113443951` (sha `f7ab141`) — success;
  - team-token real staging deploy run `52113711308` — success; sha `f7ab141a`,
    build ID `-qCAw1CH8Ic8mJ8mMSmlq`; ledger `staged` entry committed on `main`
    as `010e06c0`; staging `/api/health` → `{"status":"ok","origin":"biznet","db":"ok"}`;
    `/templates` 200, `/api/web-templates` 200.

## What is next

### Done: real team device staging E2E (2026-12-27)
On `main` `f7ab141a`:
- dry-run: run `52113443951` — success (build + guard only, no upload/restart);
- real staging deploy: run `52113711308` — success; commit `f7ab141a`, build ID
  `-qCAw1CH8Ic8mJ8mMSmlq`; built-in smoke passed;
- ledger entry `staged` committed on `main` as `010e06c0`;
- staging `/api/health` → `{"status":"ok","origin":"biznet","db":"ok"}`;
  `/templates` → 200 (176 KB), `/api/web-templates` → 200;
- evidence recorded in [testing.md](./testing.md) §7.

### Next: production release (owner-only)
Follow `runbook.md` §6: owner verifies staging, picks to `prod`, rehearsal
(`target=staging source_branch=prod`), then `gh workflow run deploy.yml -f
target=prod` with `prod` environment reviewer approval; verify live and ledger.
Test prod data only on `rafi-novi`.

### Future gateway work (v2)
- MCP server / remote tools + git smart-HTTP endpoint (current v1 uses CLI REST).
- Owner step-up (passkey/TOTP) and owner-only merge/prod/rollback tools.
- Audit log review endpoint (`audit:*` KV entries exist).
- Optional AI review comment (non-blocking) if desired; CI Verify + auto-merge
  is already the automatic gate for staging.

## How a new session should start (team or owner device)

1. Pull latest `main` (`git pull` / `git fetch origin main`; repo is public for
   read). Helper CLI is `scripts/agent-release/agent.mjs`.
2. Confirm OpenCode `/connect` is on the Console workspace `Aksaraa`.
3. Prompt the agent:

   > Baca `AGENTS.md` dan `docs/agent-release/STATUS.md`, lalu lanjutkan dari
   > langkah yang belum selesai. Patuhi hard rules: di device tim jangan login
   > GitHub, jangan buat/copy SSH key, jangan baca/simpan `.env` produksi, dan
   > jangan deploy prod. Auto-merge aktif setelah Verify, jadi setelah submit
   > tunggu PR merged ke main sebelum staging.

4. On a **team device**, readiness check:
   - `opencode --version` (V2 >= 2.4.6), `git --version`, `node --version` (22+),
   - no GitHub login (`gh auth status` fails / `gh` absent),
   - no `~/.ssh` deploy key,
   - no production/staging `.env*`.
5. Device should already be enrolled; if not, owner issues a code and device runs
   `node scripts/agent-release/agent.mjs enroll <code>`.

6. Daily flow: branch `team/tim/<topic>` → commit locally → `submit` → wait for
   Verify + auto-merge to `main` → `staging --dry-run`/`staging` → verify →
   report. Owner handles prod-only steps.

## Hard rules (repeat)

- Team devices: no GitHub login, no SSH keys, no `.env` secrets, no prod deploy.
- Owner/team don't put credentials in git, docs, chat, or logs.
- Repo is public: assume everything committed and every Actions log is
  world-readable; secrets live only in write-only Environment secrets.
- Prod testing data restricted to profile `rafi-novi` (`AGENTS.md`).
- Builds run on GitHub Actions runner, never on the VPS.
- Gateway admin token and owner device token must never be copied to a team
  device.
- Auto-merge only applies to gateway-bot `team/*` PRs into `main` that passed
  Verify and touch no protected paths; never bypass it or merge other branches.
