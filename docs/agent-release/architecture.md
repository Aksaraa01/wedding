# Agent-Driven Release Architecture

See [README.md](./README.md) for requirements and status. This file is the
technical design.

## 1. Components

### 1.1 OpenCode on each device (local)

- Each team member and the owner runs OpenCode on their own laptop/desktop.
- `/connect` links OpenCode to the shared **OpenCode Console workspace**
  (`Aksaraa`). The workspace provides models/providers, per-member spend
  limits, workspace rules, and usage audit.
- A remote MCP server named `aksaraa-release` is configured in OpenCode and
  points at the Release Gateway. The OpenCode config also has a git remote
  pointing at the gateway's git endpoint.
- No GitHub token, `gh` login, SSH key, `.env` build/runtime secret, or VPS
  credential exists on these devices. The only credential is a per-device
  gateway token stored in the OS keychain.
- Team has no GitHub account access. The repo is **public**, so read-only clone
  via HTTPS works without auth; team writes still go through the Release
  Gateway git endpoint. Never put a GitHub credential on a team device.

### 1.2 Release Gateway

A small stateless/serverless service. Proposed: Cloudflare Worker with
Durable Objects or KV for device/role records and audit logs (R2/KV for run
logs if needed). It must not run on the production VPS.

Responsibilities:

- Authenticate users/devices (enrollment code → device token, stored hashed).
- Enforce role policy (`team` vs `owner`) and branch namespaces.
- Keep the GitHub App private key and mint short-lived installation tokens.
- Expose a narrow git endpoint and MCP tools (Section 3).
- Call GitHub APIs: create branch/commit/PR, merge, dispatch `Deploy`, read
  checks/runs/log excerpts, write audit records.
- Require a fresh owner step-up (WebAuthn passkey preferred, TOTP fallback) for
  merge, prod release steps, and rollback.
- Never read GitHub Actions secrets, never hold the VPS SSH key, never expose a
  raw shell or arbitrary GitHub API proxy to agents.

### 1.3 GitHub App

Machine identity installed on `Aksaraa01/wedding` (and, if used, the ghost
release-approver account is separate). Proposed least-privilege permissions:

| Permission | Access | Why |
|---|---|---|
| Metadata | read | mandatory |
| Contents | read/write | push team branches, merge via PR |
| Pull requests | read/write | open/read/merge PRs |
| Actions | read/write | `workflow_dispatch`, read run status/logs |
| Checks | read | report CI status to agents |
| Secrets | none | gateway must never read deploy secrets |
| Administration | none | rulesets/env config done at bootstrap |

The private key lives only in the gateway's secret store. Installation tokens
are short-lived and minted per request/run.

### 1.4 GitHub repository and environments

- `main` — integration/staging tip, protected. No direct push; merge only via
  reviewed PR approved by owner.
- `prod` — release branch, linear history only, protected same as `main`.
- Environments `staging` and `prod` hold **all** deploy secrets:
  - both: `VPS_SSH_KEY`, `VPS_KNOWN_HOSTS`, `ENV_BUILD_<ENV>`,
    `ENV_RUNTIME_<ENV>` (and any env-specific additions such as
    `PROD_DB_PASSWORD`);
  - `staging`: deployment branches restricted to `main`; team-triggered
    deploys allowed through the gateway;
  - `prod`: deployment branches restricted to `main` (workflow is dispatched on
    `main`), required reviewer = owner/release-approver, only owner-gated
    gateway calls reach it.
- **Public-repo security note (current GitHub Free setup):** the repo is public
  so rulesets, environment required reviewers, and unmetered Actions remain
  free. Source code, docs, ledger, workflow files, and Actions run logs are
  world-readable; secrets stay in Environment secrets (write-only, never shown
  to public users), repo-level secrets are empty, default workflow token is
  read-only, fork PRs from external contributors require approval and receive no
  secrets, and secret scanning + push protection are enabled. Never commit
  credentials or customer data; never print secrets/PII in logs. If source
  confidentiality is ever required, upgrade to GitHub Team (private) or move to
  a self-hosted forge.
- The `Deploy` job must declare `environment: ${{ inputs.target }}` so the
  protection rules and environment secrets actually apply.
- CODEOWNERS must require owner review for `.github/**` and `scripts/**`
  (workflow and deploy logic cannot be changed by an unreviewed team commit).
- Add a `verify` CI workflow on PRs that runs without secrets (lint,
  typecheck, unit tests) so the gateway can report checks before owner review.

### 1.5 GitHub Actions runner and VPS

Existing `Deploy` workflow stays the execution engine:

- `target=staging`, `source_branch=main`: build staging bundle on runner,
  predeploy guard, `scripts/deploy.sh --target staging`, smoke tests, ledger
  entry.
- `target=staging`, `source_branch=prod`: mandatory rehearsal of a prod release
  on staging.
- `target=prod`: build prod bundle on runner, deploy with `--branch prod`,
  smoke tests, ledger entry.
- `dry_run=true`: build + guard only, no upload or restart.

The SSH key is written to a temp file on the ephemeral runner only and deleted
when the job finishes. Neither the gateway nor any human device performs SSH.

## 2. Trust boundaries and secrets

| Asset | Stored where | Readable by |
|---|---|---|
| GitHub App private key | Gateway secret store | Gateway runtime only |
| Device/owner gateway tokens | OS keychain on device; hash in gateway | Device + gateway |
| Owner passkey/TOTP secret | Owner's authenticator; verifier in gateway | Owner + gateway |
| `VPS_SSH_KEY`, `VPS_KNOWN_HOSTS` | GitHub Environment secrets | Actions runner for that environment |
| `ENV_BUILD_*`, `ENV_RUNTIME_*` | GitHub Environment secrets | Actions runner for that environment |
| Model/provider keys | OpenCode Console workspace | Console / OpenCode auth |
| Break-glass GitHub recovery | Owner offline vault | Owner only, emergency |
| Audit records | Gateway storage + GitHub audit log + ledger | Owner; gateway for writes |

Primary security boundary is **absence of credentials** on team devices and
the gateway's role enforcement. OpenCode policies/Console rules reduce
accidents but are not the primary control (a user controlling their own laptop
can always run code locally).

## 3. Gateway interface (proposed)

### Git endpoint

- Agent uses a normal git remote: `https://git-gateway.<domain>/wedding.git`
  (device token supplied via git credential helper/keychain).
- Push allowed only to `refs/heads/team/<member>/*`; any push touching `main`,
  `prod`, or another member's namespace is rejected.
- Gateway forwards accepted branch updates to GitHub using the GitHub App
  token, where the branch namespace is mirrored and a PR can be opened.
- Public repo allows read-only clone/fetch via HTTPS for anyone; writes and
  team branch pushes go through the gateway git endpoint using the device token.

### MCP tools

| Tool | Role | Behaviour |
|---|---|---|
| `whoami` | team, owner | returns role, device id, limits |
| `list_changes` / `get_change` | team, owner | PR/branch status, checks summary, diff summary |
| `open_change` | team, owner | ensure PR exists for a pushed `team/<member>/*` branch |
| `get_checks` | team, owner | CI status for a commit/PR |
| `trigger_staging_deploy` | team, owner | dispatch `Deploy` staging from `main` only; optional `dry_run`; returns run id/status |
| `get_deploy_status` | team, owner | workflow run status + bounded log excerpt + ledger context |
| `review_change` / `request_changes` | owner | record owner review decision (optional comment) |
| `merge_change` | owner + step-up | merge PR into `main`; branch protection + approver identity |
| `prepare_release` | owner + step-up | pick commits to `prod`, start staging rehearsal (`target=staging`, `source_branch=prod`) |
| `verify_release` | owner | record verification of rehearsal/staging against commit/build id |
| `deploy_prod` | owner + step-up | dispatch `target=prod`; requires verified rehearsal + prod environment approval |
| `rollback_prod` | owner + step-up | redeploy previous verified release; requires reason |
| `list_audit` | owner | recent gateway audit events |

Agents never get a generic `github_api` or `shell_on_server` tool. Gateway
returns structured, bounded results and truncates logs before sending them to a
model to reduce secret/data leakage.

### Enrollment and step-up

- Owner agent (or bootstrap CLI) creates a one-time enrollment code (short TTL)
  bound to a role and member name.
- Team device exchanges the code for a device token; token ID is shown in
  audit logs. Revoking the record rejects the token immediately.
- Owner step-up issues a challenge bound to the exact action parameters
  (e.g. PR number, commit SHA, target environment). Approval cannot be replayed
  for a different commit or target.

## 4. Roles and policy matrix

| Action | Team | Owner |
|---|---|---|
| Read repo / clone | yes | yes |
| Push branch | only `team/<member>/*` via gateway | yes via gateway |
| Open PR | yes (for own branch) | yes |
| Merge to `main` | no | yes + step-up |
| Trigger staging deploy (from `main`) | yes | yes |
| Trigger staging dry-run | yes | yes |
| Prod pick/rehearsal | no | yes + step-up |
| Deploy prod | no | yes + step-up |
| Rollback prod | no | yes + step-up |
| Read deploy secrets / SSH | no | no (runner only) |
| Manage users/devices/roles | no | yes + step-up |
| Change workflow/deploy scripts | via owner-reviewed PR/CODEOWNERS only | yes via owner review |

## 5. End-to-end flows

### 5.1 Bootstrap (one-time, trusted operator / owner)

1. Create/install GitHub App on `Aksaraa01/wedding` with scopes in 1.3; store
   private key in gateway secret store.
2. Configure GitHub environments and move repo secrets to environment secrets;
   add `environment: ${{ inputs.target }}` to `Deploy` job; restrict branches;
   set prod required reviewer; enable rulesets and CODEOWNERS.
3. Deploy the Release Gateway (serverless) with its own storage and audit log.
4. Owner enrolls owner device and generates first team enrollment code.
5. Keep break-glass GitHub recovery offline in owner vault.

### 5.2 Team onboarding

1. Install OpenCode on personal device; `/connect` to Console workspace
   (models + budget + rules).
2. Agent configures remote MCP `aksaraa-release` and gateway git remote.
3. Exchange one-time enrollment code → device token stored in keychain.
4. Agent verifies `whoami` shows role `team`.

### 5.3 Development and change submission

1. Agent clones/fetches repo (public HTTPS read or gateway remote), creates
   branch `team/<member>/<topic>`, edits files; pushes go through the gateway.
2. Runs local checks that need no secrets (lint, typecheck, unit tests; local
   Supabase if needed).
3. Team asks agent to submit. Agent pushes to gateway remote; gateway validates
   token/role/namespace, pushes to GitHub as the bot, opens/updates a PR, and
   requests CI `verify`.
4. Agent reports PR summary and check status; no GitHub URL login required.

### 5.4 Review and merge

1. Owner asks their agent to summarize a PR: agent calls `get_change` +
   `get_checks`, inspects diff via gateway.
2. Owner approves. Agent calls `merge_change`; gateway issues a bound step-up
   challenge to the owner; after passkey/TOTP confirmation, gateway merges via
   the release-approver identity (second GitHub gate validates review).
3. `main` now updates; existing repo rule for prod picks remains: `prod` only
   receives cherry-pick/release commits.

### 5.5 Staging deploy (team-triggerable)

1. After the change is merged into `main`, team asks agent to deploy staging.
2. Agent calls `trigger_staging_deploy` (optional `dry_run`). Gateway checks
   role and that the target commit is on `main`, then dispatches `Deploy`
   with `target=staging`, `source_branch=main`.
3. Runner builds from `main`, deploys to staging with staging environment
   secrets, runs smoke, records ledger `staged`.
4. Gateway polls workflow and returns run status, build ID, commit, and ledger
   state to the agent. The agent verifies staging (health API, affected
   templates/pages, screenshots if UI changed).
5. Staging deploys run only from reviewed `main`, never from an unreviewed
   team branch (that branch would execute its own `package.json`/deploy code
   with staging secrets on the runner).

### 5.6 Production release (owner only)

> **Current v1 implementation:** there is no gateway prod/rehearsal/rollback
> endpoint yet. The owner-only local `gh` flow, including the `main` vs `prod`
> branch/workflow split and the two ledgers, is documented in
> `runbook.md` §6. The steps below are the target gateway v2 design.

1. Owner asks agent to prepare release for a commit/release.
2. Agent runs existing flow through gateway:
   - verify commit was verified on staging,
   - pick to `prod` (`release:pick` semantics),
   - run rehearsal: `Deploy` with `target=staging`, `source_branch=prod`
     (staging environment),
   - verify rehearsal (health/CSS/affected pages), record `verify_release`.
3. Owner requests production deploy. Gateway checks rehearsal/verification
   state, requires step-up bound to commit SHA, dispatches `target=prod`.
4. GitHub Environment `prod` requires reviewer approval (second gate);
   runner builds with prod secrets, deploys `--branch prod`, smoke tests,
   records ledger `deployed`.
5. Agent verifies live prod: `RELEASE.json` / `/api/health/env` commit matches,
   `/api/health` ok, affected pages. Production testing data limited to
   `rafi-novi`.

### 5.7 Rollback

Owner agent calls `rollback_prod` with target previous verified release,
reason, and step-up; gateway dispatches prod deploy of that release; runner
deploys, smoke checks, ledger recorded. No team access.

### 5.8 Offboarding / revocation

- Owner revokes device/user in gateway → token rejected immediately; audit
  shows last actions.
- Gateway admin can rotate GitHub App key; old key invalid.
- Owner step-up secret rotation invalidates old challenges.
- If gateway is unreachable, owner uses offline break-glass to recover.

## 6. Changes required in this repository (when implementation starts)

1. `.github/workflows/deploy.yml`:
   - add `environment: ${{ inputs.target }}` to the deploy job;
   - consider explicit guard that `prod` dispatch is only callable by the
     release-approver bot / owner-gated path;
   - keep `dry_run`, ledger commit logic, and concurrency group.
2. Add `.github/workflows/verify.yml` (no secrets; lint/typecheck/unit tests on
   PRs/branches) for fast pre-review checks.
3. Add `CODEOWNERS` protecting `.github/**`, `scripts/**`, `docs/agent-release/**`.
4. Documentation under `docs/agent-release/` kept current with operational
   reality.
5. Gateway code: recommended separate repository (e.g.
   `Aksaraa01/release-gateway`) because it holds credentials, has its own
   deployment, and should not be editable by a team PR to the app repo.
6. OpenCode configuration templates/snippets for remote MCP + gateway remote
   (no secrets), onboarding commands.

## 7b. Gateway v1 implementation status (2026-12-27)

A working **v1** is deployed; it covers team enrollment, PR submission and
staging dispatch through a helper CLI + REST API (MCP server and git smart-HTTP
endpoint described above are deferred):

- Cloudflare Worker: `aksaraa-release-gateway` →
  `https://aksaraa-release-gateway.aksaraa-gateway.workers.dev`
  (KV binding `GATEWAY_KV`, id `a746decf6f344d5eae3537a7ecb191f3`).
- Source code: private GitHub repo `Aksaraa01/release-gateway`.
- GitHub App: `aksaraa-release-gateway`, id `6417263`, installation
  `198085013` on `Aksaraa01` scoped to `Aksaraa01/wedding`; permissions
  metadata/checks read; contents/pull_requests/actions write.
- Worker secrets (names only): `GITHUB_APP_ID`, `GITHUB_INSTALLATION_ID`,
  `GITHUB_APP_PRIVATE_KEY` (PKCS#8 PEM), `ADMIN_TOKEN`.
- Client helper CLI: `scripts/agent-release/agent.mjs` (Node 22). Device token
  stored at `~/.config/aksaraa/release-device.json`; owner admin token at
  `~/.config/aksaraa/release-admin-token` (owner device only).
- v1 tools: `enroll`, `whoami`, `submit` (branch `team/<member>/*` → PR via
  GitHub App), `staging [--dry-run]`, `status`, `changes`, plus owner-only
  `admin-enroll` / `admin-devices` / `admin-revoke`.
- Not in v1: MCP server/git smart-HTTP, owner passkey step-up, prod
  deploy/rollback endpoints, automatic ledger updates beyond the existing
  workflow. Owner keeps prod via local `gh`.
- **Auto-merge (added 2026-12-27):** `.github/workflows/auto-merge.yml` triggers
  on `Verify` workflow_run success for `pull_request`; it only merges open,
  non-draft PRs authored by `aksaraa-release-gateway[bot]` (or
  `app/aksaraa-release-gateway`), base `main`, head branch `team/*` in this repo,
  and rejects any PR touching protected paths (`.github/**`, deploy/ops scripts,
  `.env*`, keys). After merge it deletes the remote team branch. This removes
  owner PR review as a blocker for staging while production stays owner-gated.

### 7c. Production branch and ledger reality (added 2026-12-27)

These facts are easy to miss and caused confusion during the PR #5/#6 release;
`runbook.md` §6 is the operational procedure.

- **Workflow source vs build source:** `gh workflow run deploy.yml --ref main`
  uses the workflow YAML on `main`, then checks out `prod` (for `target=prod`
  or rehearsal `target=staging, source_branch=prod`) for the build. Therefore
  `.github/workflows/deploy.yml` is intentionally absent on `prod`; workflow
  changes merged to `main` already govern prod dispatches. Always dispatch with
  `--ref main`.
- **Prod branch contents (corrected 2026-12-27):** after PR #5 was found
  incomplete on prod, all remaining files (`.github/workflows/deploy.yml`,
  `docs/agent-release/**`, `scripts/agent-release/agent.mjs`) were synced to
  `prod` (`573eccff`), on top of the three runtime scripts (`55d6058c`). A PR
  claimed as released must be complete on `prod`; verify with
  `git diff origin/main origin/prod -- <PR paths>`. Workflow dispatch still
  uses `--ref main` (workflow YAML comes from the dispatch ref; build checks
  out `prod`).
- **Ledger split:** `main:releases/ledger.jsonl` holds staging `staged` /
  `verified` / `rejected` entries and runner `deployed` entries. The `prod`
  branch has its own historical `releases/ledger.jsonl` with `picked` entries;
  it is not automatically updated with new main staging verifications, so
  `release-pick.mjs` on `prod` can report a stale verified staging tip. Main's
  ledger is authoritative for staging verification; see runbook §6.0/§6.2 for
  the allowed workaround and recording rules.
- **Divergent prod files:** `prod` omits unreleased `main` work (e.g. organizer
  portal features that also touch `src/app/api/login/route.ts`). Cherry-picks
  may auto-merge cleanly or conflict; the mandatory prod rehearsal on staging
  is the safety net, and real conflicts must go back to the owner instead of
  being hand-resolved on `prod`.
- **Windows scripts:** `release-verify.mjs` / `release-pick.mjs` use
  `git rev-parse ...^{commit}` via Node `execSync`; Windows `cmd.exe` can eat
  `^` and fail with `Needed a single revision`. Use WSL/Linux or append the
  ledger JSONL entry manually (see runbook §6.0/§6.1).

## 7. Open questions

- Confirm Cloudflare Workers vs small VM for the gateway.
- Confirm passkey-only vs passkey + TOTP fallback for owner step-up.
- Confirm whether owner wants a separate "release-approver" GitHub machine
  account for GitHub-native approvals (recommended) or accepts gateway-only
  approval plus ruleset bypass.
- Decide whether `.github/**`/`scripts/**` changes always require owner
  approval (recommended) and how emergency prod hotfixes are handled.
