# STATUS — Agent-Driven Development & Release

Last updated: **2026-12-27**
Owner device used for bootstrap: `DESKTOP-S7J1RLK` (Windows), GitHub account
`askaraamini` (org/repo admin).
This file is the living handoff. **Read this first in any new agent session**,
then follow [README.md](./README.md), [architecture.md](./architecture.md),
[runbook.md](./runbook.md), and [testing.md](./testing.md).

## TL;DR

- GitHub bootstrap for Phase 1 is **done** (public repo + environment secrets +
  environment branch policy + prod reviewer + verify workflow + Actions
  hardening).
- The Release Gateway is **not built or deployed yet**. Host is decided:
  **Cloudflare Workers**. Blocked on owner Cloudflare credentials and GitHub App
  creation/install.
- A team device has connected to the OpenCode Console workspace but is **not
  enrolled** in the gateway yet. Until the gateway is live, a team device may
  clone the public repo (read-only), edit locally, and run no-secret checks only;
  it must not push to GitHub or deploy.
- Production deploys remain owner-only (`askaraamini` via `gh workflow run`
  until the gateway exists).

## What is done

### Documentation
- Architecture, runbook, test plan, and threat model live in this directory and
  are pushed to GitHub `main`.
- `AGENTS.md` now points every new agent session to this directory and states
  the team-device hard rules.

### GitHub hardening (2026-12-27)
- Repository `Aksaraa01/wedding` is **public** on GitHub Free. This keeps
  rulesets, environment required reviewers, and unmetered Actions available.
  - Sole collaborator and org member: `askaraamini` (admin). No forks, no other
    invitations.
  - Public exposure accepted: source, docs, ledger, workflow YAML, and Actions
    logs are world-readable. **Never** commit secrets/customer data or print
    secrets/PII in logs.
- **Secrets:** migrated from repository-level secrets to **Environment secrets**
  (repository-level list is now empty):
  - `staging`: `ENV_BUILD_STAGING`, `ENV_RUNTIME_STAGING`, `VPS_SSH_KEY`,
    `VPS_KNOWN_HOSTS`
  - `prod`: `ENV_BUILD_PROD`, `ENV_RUNTIME_PROD`, `VPS_SSH_KEY`,
    `VPS_KNOWN_HOSTS`
  - `PROD_DB_PASSWORD` is not set; the workflow uses its existing schema-gate
    fallback.
- **Environments:**
  - `staging`: deployment branch policy `main` only; no required reviewer.
  - `prod`: deployment branch policy `main` only; required reviewer =
    `askaraamini` (`prevent_self_review: false`).
  - `deploy.yml` deploy job now declares `environment: ${{ inputs.target }}`.
- **Workflows/ownership:** added `.github/workflows/verify.yml` (typecheck, unit
  tests, tree doctor; no secrets, `contents: read`) and `.github/CODEOWNERS`
  (`.github/`, `scripts/`, `docs/agent-release/` -> `@askaraamini`).
- **Protected rulesets restored/active:** `main` (deletion, non-fast-forward) and
  `prod` (deletion, non-fast-forward, linear history). Direct pushes remain
  allowed for the sole owner account so the release train works; team devices
  never get GitHub credentials.
- **Public-repo Actions hardening:**
  - default workflow token permissions: read-only; `can_approve_pull_request_reviews: false`
  - fork PR contributor approval: `all_external_contributors`
  - secret scanning + push protection: enabled
  - never introduce `pull_request_target`

### Verification already run
- `verify.yml` run `52103123181` — success (typecheck + unit tests + tree
  doctor).
- staging `Deploy` **dry-run** run `52103127968` — success (environment secrets
  worked after repo-level secrets were removed; build + predeploy guard only, no
  upload/restart).
- After restoring repo visibility to **public** (rulesets + `prod` reviewer came
  back), both were re-run on `c971cbec` and succeeded:
  - Verify run `52104141519` — success
  - staging dry-run run `52104145868` — success

## What is NOT done yet / blocked

1. **Cloudflare Worker Release Gateway** — not created/deployed.
   - Need owner to authenticate Cloudflare on this owner device (for example
     `wrangler login` or an API token stored outside git; never paste secrets
     into chat) and confirm the Cloudflare account/domain for the worker.
   - Then: scaffold the gateway (recommended separate repo, e.g.
     `Aksaraa01/release-gateway` on Cloudflare Workers), implement device
     enrollment + role policy + audit + MCP/git surface, and deploy.
2. **GitHub App** — not created yet. Needs owner browser/manifest authorization
   in GitHub (owner logged in as `askaraamini`/org admin); store App ID +
   private key only in the Cloudflare Worker secret store. Permissions per
   `architecture.md` §1.3 (no Secrets, no Administration).
3. **Ruleset PR/reviewer tightening for gateway** — after the GitHub App exists,
   decide bypass actors/review requirements for `main`/`prod` and `prod`
   environment reviewer identity (current reviewer is `askaraamini`; plan
   proposed a dedicated release-approver identity).
4. **Team device enrollment** — after gateway deployment, owner creates a
   one-time enrollment code; team device exchanges it for a device token stored
   in the OS keychain, configures remote MCP `aksaraa-release` and gateway git
   remote.
5. **Clean-device E2E testing** — run `testing.md` §3–§7 once gateway is live.
6. **Cloudflare Worker secrets** — set GitHub App key/ID, owner step-up secret,
   audit storage binding, etc. (never in git).

## How a new session should start (team device or owner device)

1. Pull latest `main` (`git pull`; repo is public for read).
2. Confirm OpenCode `/connect` is on the Console workspace `Aksaraa`
   (member role on team device; owner on owner device).
3. Prompt the agent:

   > Baca `AGENTS.md` dan `docs/agent-release/STATUS.md`, lalu lanjutkan dari
   > langkah yang belum selesai. Patuhi hard rules: di device tim jangan login
   > GitHub, jangan buat/copy SSH key, jangan baca/simpan `.env` produksi, dan
   > jangan deploy prod.

4. On a **team device**, run the readiness check before doing anything:
   - `opencode --version` (needs V2 >= 2.4.6 for remote pairing/policies),
   - `git --version`, optional `node --version`,
   - no GitHub login (`gh auth status` fails or `gh` absent),
   - no `~/.ssh` deploy key,
   - no production/staging `.env*`.
5. While the gateway is not yet live: team device only reads/edits a local clone
   and runs no-secret local checks (typecheck/unit tests/local Supabase if set
   up). **Do not push to GitHub or deploy.** Wait for the owner enrollment code.

## Next owner-side steps (in order)

1. Authenticate Cloudflare for Workers on the owner device (secure/local
   credential only, never in git/chat).
2. Create the GitHub App (manifest flow) and install it on `Aksaraa01/wedding`;
   store App credentials in the gateway secret store.
3. Build + deploy the Cloudflare Worker gateway with a non-secret base URL.
4. Update this STATUS.md with: gateway URL, enrollment command, MCP/git remote
   config steps, GitHub App ID (not the key), and the test run IDs.
5. Generate a one-time enrollment code for the team device and run
   `testing.md` clean-device E2E.

## Hard rules (repeat)

- Team devices: no GitHub login, no SSH keys, no `.env` secrets, no prod deploy.
- Owner/team do not put credentials in git, docs, chat, or logs.
- Repo is public: assume everything committed and every Actions log is
  world-readable; secrets live only in write-only Environment secrets.
- Prod testing data is restricted to profile `rafi-novi` (`AGENTS.md`).
- Builds run on GitHub Actions runner, never on the VPS. Never run
  `next build` on the VPS.
