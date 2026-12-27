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
  (Node 22).
- Team device has connected the OpenCode Console workspace `Aksaraa` (per owner
  report) but is **not enrolled** yet on the real device. Generate a fresh
  enrollment code on the owner device when ready (codes expire in 10 min).
- Production deploys remain **owner-only** via local `gh`; v1 has no merge /
  prod / rollback gateway endpoint and no MCP/git smart-HTTP yet.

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
  - `PROD_DB_PASSWORD` is unset; workflow uses its existing schema-gate fallback.
- Environments: `staging` and `prod` deployment branch policy = `main` only;
  `prod` required reviewer = `askaraamini` (`prevent_self_review: false`).
- `deploy.yml` deploy job uses `environment: ${{ inputs.target }}`.
- Added `verify.yml` (typecheck, unit tests, tree doctor; no secrets, read-only
  token), `CODEOWNERS` (`.github/`, `scripts/`, `docs/agent-release/` →
  `@askaraamini`).
- Rulesets active: `main` (deletion, non-fast-forward), `prod` (deletion,
  non-fast-forward, linear history). Direct owner pushes allowed for release
  train; team never has GitHub credentials.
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
  read, checks read, contents write, pull_requests write, actions write;
  events none).
- Source repo: private `Aksaraa01/release-gateway` (`main` = initial v1).
- Helper CLI: `scripts/agent-release/agent.mjs` (Node 22). Device token stored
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

### Verification evidence already run
- GitHub `verify.yml` run `52103123181` — success; staging dry-run `52103127968`
  — success. Re-verified after restoring public visibility: Verify
  `52104141519`, staging dry-run `52104145868` — both success.
- Gateway `/health` returned `{"ok":true,...}`.
- Owner device enrollment + `whoami` ✓; `changes` via GitHub App ✓.
- Test team device (`e2etest`, temporary): enrollment ✓; `submit` created
  PR #1 (`test(gateway): smoke test PR (do not merge)`, commit `888c42d0`)
  ✓; PR closed and branch `team/e2etest/gateway-smoke` deleted; test device
  revoked.
- Negative checks with team token: `GET /api/admin/devices` → 401;
  `POST /api/deploy/prod` → 404.
- Gateway-triggered staging dry-run: run `52108403758` (check final status in
  GitHub; it uses the same workflow that passed above).

## What is next

### Immediate: enroll the real team device
1. On the **owner device** (owner admin token must exist at
   `~/.config/aksaraa/release-admin-token`), create a one-time code (10 min):
   ```powershell
   node scripts/agent-release/agent.mjs admin-enroll --member <name> --role team
   ```
   (Node 22 is currently available at
   `C:\Users\User\AppData\Local\Temp\opencode\node22\node.exe` on this device;
   on other devices use any Node 22.)
2. On the **team device**, in the repo clone:
   ```powershell
   node scripts/agent-release/agent.mjs enroll <code>
   node scripts/agent-release/agent.mjs whoami   # expect role: team
   ```
3. Run clean-device checks (`testing.md`): no `gh` auth, no `~/.ssh` keys, no
   `.env*` prod/staging secrets.
4. Follow [testing.md](./testing.md) §3 clean-device E2E: branch
   `team/<member>/<topic>`, commit, `submit`, owner reviews/merges, team runs
   `staging --dry-run` then `staging`.

### Future gateway work (v2)
- MCP server / remote tools + git smart-HTTP endpoint (current v1 uses the CLI
  and REST).
- Owner step-up (passkey/TOTP) and owner-only merge/prod/rollback tools.
- Automatic audit log review endpoint (`audit:*` KV entries exist).
- Update `docs/agent-release/` runbook/testing/architecture as features land.

## How a new session should start (team or owner device)

1. Pull latest `main` (`git pull`; repo is public for read). On team device the
   helper CLI is `scripts/agent-release/agent.mjs`.
2. Confirm OpenCode `/connect` is on the Console workspace `Aksaraa`.
3. Prompt the agent:

   > Baca `AGENTS.md` dan `docs/agent-release/STATUS.md`, lalu lanjutkan dari
   > langkah yang belum selesai. Patuhi hard rules: di device tim jangan login
   > GitHub, jangan buat/copy SSH key, jangan baca/simpan `.env` produksi, dan
   > jangan deploy prod.

4. On a **team device**, readiness check before work:
   - `opencode --version` (V2 >= 2.4.6), `git --version`, `node --version` (22),
   - no GitHub login (`gh auth status` fails / `gh` absent),
   - no `~/.ssh` deploy key,
   - no production/staging `.env*`.
5. If not enrolled yet: wait for the owner's enrollment code, then run
   `node scripts/agent-release/agent.mjs enroll <code>`.
6. While v1 is the only gateway: team can clone/fetch public repo, edit on
   `team/<member>/<topic>`, commit, `submit` to open a PR, and trigger staging
   after merge. No prod, no merge, no protected paths.

## Hard rules (repeat)

- Team devices: no GitHub login, no SSH keys, no `.env` secrets, no prod deploy.
- Owner/team don't put credentials in git, docs, chat, or logs.
- Repo is public: assume everything committed and every Actions log is
  world-readable; secrets live only in write-only Environment secrets.
- Prod testing data restricted to profile `rafi-novi` (`AGENTS.md`).
- Builds run on GitHub Actions runner, never on the VPS.
- Gateway admin token and owner device token must never be copied to a team
  device.
