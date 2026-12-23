# Agent-Driven Development & Release Architecture

Status: **design / not yet implemented** (last updated 2026-12-23)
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
| Merge authority | Only owner-approved merges reach `main`; the team submits changes, it does not merge. |
| Build location | GitHub Actions runner; VPS never runs `next build`. |
| SSH credential | GitHub Environment secrets only; the runner uses it. Never on team or owner devices. |
| Gateway hosting | Proposed default: Cloudflare Worker (serverless, no machine to keep awake). |

## Proposed defaults still to confirm at build time

- **Gateway host:** Cloudflare Workers + Durable Objects/KV (or a small VM
  separate from the production VPS). The production VPS must not host the
  gateway.
- **Owner step-up:** WebAuthn passkey preferred, TOTP fallback.
- **Second GitHub identity for approval:** a machine "release-approver" GitHub
  account whose credentials live only in the gateway vault, so GitHub
  environment/ruleset approvals are a second gate independent of the gateway
  role check.
- **Break-glass:** owner keeps GitHub recovery access offline in a vault for
  disaster recovery, not for daily use.

## Document map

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

| Area | Today (2026-12-23) | Target |
|---|---|---|
| Repo/CI | GitHub `Aksaraa01/wedding`, `Deploy` workflow with `target`/`source_branch`/`dry_run`, ledger on `main` | Same workflow, hardened with environments and branch rules |
| Deploy secrets | Repo-level GitHub Actions secrets | Environment secrets (`staging`, `prod`) + environment protection |
| Deploy trigger | Owner runs workflow from a device with `gh` auth | Agent calls Release Gateway; owner confirms prod via step-up |
| Team access | Paired/screen-shared onto an owner machine | OpenCode locally on each device + Gateway device token |
| GitHub credentials | Owner's device has `gh`/git auth | Only Gateway holds GitHub App credentials |
| SSH | Owner device key for manual ops; Actions runner secret for CI | Actions runner secret only; no device keys |
| Build | GitHub Actions runner (current workflow) | Unchanged |
| Gateway | Does not exist yet | New serverless service (separate repo recommended) |
| Docs | This directory | Same, kept in sync as implementation lands |

## Implementation phases

1. **Docs** — this directory (done).
2. **GitHub hardening** — move secrets to environment secrets; add
   `environment: ${{ inputs.target }}` to the deploy job; rulesets on `main`
   and `prod`; CI `verify` workflow without secrets; CODEOWNERS for
   `.github/**` and `scripts/**`.
3. **Release Gateway** — GitHub App, device enrollment, role policy, git gateway
   and MCP tools, audit log, owner step-up. Recommended as a separate repository
   (it holds credentials and deploys independently of the app).
4. **Agent integration** — remote MCP config + git remote setup for OpenCode;
   onboarding/offboarding commands.
5. **Rollout** — run the test plan in [testing.md](./testing.md), then switch
   day-to-day work to the gateway and retire owner-device GitHub login from
   normal operation.
