# Agent-Driven Development & Release Architecture

Status: **Gateway v1 deployed on Cloudflare Workers; team-device enrollment/E2E next** (last updated 2026-12-27)
Live handoff state for the next agent session: [STATUS.md](./STATUS.md)
Gateway URL: `https://aksaraa-release-gateway.aksaraa-gateway.workers.dev`
Agent helper CLI: `node scripts/agent-release/agent.mjs <command>`
Owner: Aksaraa engineering
Applies to: `Aksaraa01/wedding`

This directory documents the target operating model for letting a team develop
and ship changes through OpenCode agents **without anyone on the team or the
owner operating GitHub or SSH directly**.

## Fixed requirements

1. **No developer machine is a server.** Neither the owner's Mac nor any team
   laptop has to stay powered on or online for development, staging deploys, or
   production deploys.
2. **No GitHub account or credential is held by the team (or used by the owner
   day-to-day).** GitHub remains the source of truth, CI, and deployment gate,
   but only through a machine identity controlled by the Release Gateway.
3. **No SSH on team devices.** The VPS SSH key exists only as a GitHub
   Environment secret and is used only by the GitHub Actions runner.
4. **Production data is never touched by team agents.** Production testing is
   restricted to the `rafi-novi` profile (see `AGENTS.md`).
5. **Team may trigger staging deploys; production deploys are owner-only.**
6. **Builds never run on the VPS.** Building and deploying happen on the GitHub
   Actions runner (or, if a literal local build is ever required, on an
   owner-controlled build device — never on the VPS and never on team devices).
7. **OpenCode runs locally on each device** and connects to the shared OpenCode
   Console workspace for models, spend limits, workspace rules, and usage
   auditing. There is no shared OpenCode server that has to stay online.
8. **The GitHub repository is public on a GitHub Free org** so rulesets,
   environment required reviewers, and unmetered Actions minutes stay free.
   Source, docs, ledger, workflow files, and Actions logs are world-readable.
   Secrets live only in Environment secrets (`staging`/`prod`) and are write-only
   to GitHub — never committed, never printed in logs. If source
   confidentiality is ever required, upgrade to GitHub Team (private) or move to
   a self-hosted forge.

## Architecture at a glance

```text
Team laptop                               Owner laptop
OpenCode (local) + Console workspace      OpenCode (local) + Console workspace
  no GitHub login, no SSH keys              no routine GitHub login
          \                                      /
           \  HTTPS: release MCP + git gateway  /
            v                                    v
        +--------------------------------------------------+
        | Release Gateway (serverless, e.g. Cloudflare)    |
        |  - authenticates user / device, roles            |
        |  - policy engine + audit log                     |
        |  - GitHub App private key (only place it lives)  |
        +--------------------------------------------------+
                              |
                    GitHub App API (short-lived)
                              v
        GitHub `Aksaraa01/wedding`
          PRs, `main`/`prod`, rulesets, environments
                              |
                       workflow_dispatch
                              v
        GitHub Actions runner (ubuntu-latest)
          - holds ENV_BUILD_*, ENV_RUNTIME_*, VPS_SSH_KEY in
            GitHub Environment secrets
          - builds the app, then SSH (outbound) to the VPS
                              |
                              v
        VPS staging / prod (PM2)  +  releases/ledger.jsonl
```

## Agreed decisions

| Topic | Decision |
|---|---|
| Hosting of OpenCode | Local install on each person's device; shared OpenCode Console workspace for models/rules/budgets. No always-on OpenCode server. |
| GitHub access | Only a GitHub App via the Release Gateway. Humans do not open GitHub in normal operation. |
| Staging deploy trigger | Team (through their agent → Gateway) and owner. |
| Production deploy trigger | Owner only, with a fresh step-up confirmation (passkey/TOTP). |
| Merge authority | Verified gateway PRs auto-merge to `main` after `verify` CI passes (auto-merge workflow `auto-merge.yml`, 2026-12-27); only gateway-bot team PRs into `main` with allowed paths qualify. Owner review is optional/async for staging; production promotion stays owner-only. |
| Build location | GitHub Actions runner; VPS never runs `next build`. |
| SSH credential | GitHub Environment secrets only; the runner uses it. Never on team or owner devices. |
| Gateway hosting | **Decided 2026-12-27:** Cloudflare Workers (serverless, no machine to keep awake; never on the prod VPS). |
| Repository visibility | **Public** (`Aksaraa01/wedding`) for GitHub Free rulesets + environment reviewers + unmetered Actions. Public source; secrets only in Environment secrets; only owner + gateway GitHub App can write. |

## Proposed defaults still to build/confirm

- **Gateway stack:** Cloudflare Workers + Durable Objects/KV (Cloudflare auth
  and GitHub App creation still needed before deploy). The production VPS must
  not host the gateway.
- **Owner step-up:** WebAuthn passkey preferred, TOTP fallback.
- **Second GitHub identity for approval:** a machine "release-approver" GitHub
  account whose credentials live only in the gateway vault, so GitHub
  environment/ruleset approvals are a second gate independent of the gateway
  role check.
- **Break-glass:** owner keeps GitHub recovery access offline in a vault for
  disaster recovery, not for daily use.

## Document map

- [STATUS.md](./STATUS.md) — living handoff: what is done, what is blocked,
  and the exact next steps for a new owner/team agent session.
- [architecture.md](./architecture.md) — components, trust boundaries, roles,
  gateway tool surface, end-to-end flows, and the concrete repo/GitHub changes
  needed.
- [threat-model.md](./threat-model.md) — assets, attackers, threats and
  mitigations, plus residual risks.
- [runbook.md](./runbook.md) — one-time bootstrap, onboarding, daily flows,
  staging/prod release, rollback, revocation, recovery.
- [testing.md](./testing.md) — test levels, concrete cases, safe production
  testing rules, and required evidence.

## Current state vs target

| Area | Today (2026-12-27) | Target |
|---|---|---|
| Repo/CI | Public `Aksaraa01/wedding`; `Deploy` workflow with `target`/`source_branch`/`dry_run` + `environment: inputs.target`; ledger on `main`; `verify.yml`; CODEOWNERS; rulesets active; secret scanning + push protection enabled; default workflow token read-only; fork PRs require approval | Same workflow + Release Gateway orchestration |
| Deploy secrets | Environment secrets `staging`/`prod` (`ENV_BUILD_*`, `ENV_RUNTIME_*`, `VPS_SSH_KEY`, `VPS_KNOWN_HOSTS`); repo-level secrets empty | Same |
| Environment protection | Both environments restricted to `main`; `prod` required reviewer `askaraamini` | `prod` reviewer becomes release-approver/gateway-gated |
| Deploy trigger | Owner runs `gh workflow run`; team/owner trigger staging via gateway CLI (dry-run + real staging verified; gateway pins main SHA at dispatch); prod remains owner `gh` only | Agent calls Release Gateway for staging; owner confirms prod via step-up |
| Email notification | `deploy.yml` sends Resend email for non-dry-run staging/prod success or failure; resolves PR title/body/files (walks past ledger commits; merge/squash subject fallback), failure email lists failed steps; omits unavailable fields; env secrets set in `staging`/`prod` | Active; owner emailed when staging is ready for review / deploys fail |
| Deploy resilience | Guard ignores ledger/docs-only upstream commits; `Deploy` accepts optional `pinned_sha` (gateway pins staging to main SHA); shared VPS deploy lock serializes staging+prod with wait; `/api/deploy/status` returns jobs/failed_steps/log_excerpt; prod branch carries app+runtime release scripts only while workflow YAML loads from `main`; main ledger is authoritative for staging verification (see runbook §6.0) | Continue hardening |
| Team access | Real team device `tim` enrolled (role `team`, device id `6d098eed-...`); clean-device + v1 negative checks passed; auto-merge workflow active; PR #2 auto-merged to `main` after Verify (`b575f0bf`) | OpenCode locally + Gateway device token + CLI |
| GitHub credentials | Owner device `gh`/git auth (sole admin/collaborator); no team accounts | Only Gateway holds GitHub App credentials; owner break-glass only |
| SSH | Actions runner secret for CI; owner local break-glass key | Actions runner secret only; no device keys |
| Build | GitHub Actions runner (current workflow) | Unchanged |
| Gateway | **v1 deployed** at `https://aksaraa-release-gateway.aksaraa-gateway.workers.dev` (Cloudflare Worker + `GATEWAY_KV`; GitHub App `aksaraa-release-gateway` id 6417263 / installation 198085013; source in private repo `Aksaraa01/release-gateway`). REST API + helper CLI; MCP/git smart HTTP + owner step-up/prod tools deferred. | Full gateway with MCP/git endpoint + owner prod step-up |
| Docs | This directory + live STATUS.md | Kept in sync as implementation lands |

## Implementation phases

1. **Docs** — this directory (done).
2. **GitHub hardening** — DONE owner-side (2026-12-27): env secrets migrated
   (repo secrets empty), `environment: ${{ inputs.target }}`, `verify` workflow,
   CODEOWNERS, rulesets active, `prod` required reviewer restored, public-repo
   Actions hardening + secret scanning/push protection enabled. Verified:
   Verify run `52103123181` and staging dry-run `52103127968` green.
3. **Release Gateway** — **v1 deployed** (Cloudflare Worker + KV; GitHub App
   installed; Cloudflare secrets set; helper CLI in
   `scripts/agent-release/agent.mjs`). Verified: health, owner enrollment, GitHub
   App PR submit (test PR closed), staging dry-run dispatch, team role denial.
   MCP server, git smart-HTTP endpoint, owner step-up and prod/rollback tools
   remain future work. Source repo: `Aksaraa01/release-gateway` (private).
4. **Agent integration** — v1 via helper CLI; MCP/git remote setup remains for
   the full architecture.
5. **Rollout** — enroll the real team device now (owner issues one-time code),
   run the clean-device E2E in [testing.md](./testing.md), then continue the
   full gateway features while keeping prod owner-only.
