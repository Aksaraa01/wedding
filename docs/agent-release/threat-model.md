# Threat Model — Agent-Driven Development & Release

Companion to [architecture.md](./architecture.md). Scope: team laptops, owner
laptop, Release Gateway, GitHub repo/Actions, and VPS deploy path.

## Assets

- Production VPS (PM2 app, database credentials via env, SSH access).
- Deploy secrets in GitHub Environments: `VPS_SSH_KEY`, `ENV_RUNTIME_PROD`,
  `ENV_BUILD_PROD`, staging equivalents.
- GitHub repository integrity (`main`, `prod`, workflows, rulesets, secrets).
- Release Gateway GitHub App private key and owner step-up secrets.
- Team/owner device tokens.
- Production guest/couple data (staging is a copy of production data).
- Billing/model spend on OpenCode Console workspace.
- Audit trail and release ledger.

## Actors

- Team member (legitimate, with local admin rights on their own laptop).
- Owner (legitimate, step-up authority).
- External attacker / lost or stolen device.
- Malicious or compromised OpenCode agent output (prompt injection from repo
  content, web pages, issues, package output).
- Compromised dependency or workflow.
- Compromised gateway.

## Trust boundaries

1. **Team device ↔ Gateway**: device holds only a revocable device token; it
   can request allowed actions but never sees GitHub App keys, SSH keys, or
   deploy env secrets.
2. **Gateway ↔ GitHub**: gateway holds a constrained GitHub App; no Secrets
   read permission and no direct VPS access.
3. **GitHub runner ↔ VPS**: runner holds environment-scoped secrets for the
   duration of the job only; server accepts SSH from the runner key.
4. **Laptop local code ↔ repository**: team code is untrusted until owner
   reviews and merges to `main`; staging/prod deploys run from reviewed refs.

## Threats and mitigations

| # | Threat | Impact | Mitigation |
|---|---|---|---|
| T1 | Team member asks agent to read GitHub token/SSH key or `.env` | Credential leak | Credentials absent from team devices; gateway has no raw GitHub API/secret tool; gateway never holds SSH/deploy secrets; policies + OS isolation |
| T2 | Team agent tries to push `main`/`prod` or open PR against another member's branch | Repo tampering | Gateway role policy + branch namespace enforcement; GitHub rulesets block direct pushes/force-push; owner-only merge |
| T3 | Team triggers prod deploy directly | Unauthorized release | Gateway rejects `team` role; prod environment requires reviewer; prod dispatch gated by owner step-up |
| T4 | Prompt injection in repo/web content tells agent to "deploy prod" / exfiltrate | Unauthorized action | Tools are deterministic gateway actions with server-side role checks; no tool accepts "role" from prompt; prod requires owner passkey; audit logs |
| T5 | Stolen team laptop / device token | Limited repo write | Token bound to device; revoke instantly; cannot merge/prod/read secrets; optional device token expiry/rotation; full-disk encryption and screen lock recommended |
| T6 | Owner step-up phished/replayed | Prod takeover | Step-up challenge bound to action parameters (commit SHA, target); short TTL; WebAuthn preferred; audit alert; second GitHub approver identity |
| T7 | Gateway compromise | Repo/CI abuse | Gateway key in secret manager; least-privilege GitHub App; no secrets read; no VPS SSH; gateway hosted separately from prod VPS; rulesets/CODEOWNERS require reviewer for `.github/**` and `scripts/**`; detect/rotate key; immutable logs |
| T8 | Team branch modifies workflow/deploy script and gets it run with secrets | Secret exfiltration | Team branches never deploy; staging deploy only from reviewed `main`; CODEOWNERS + owner review; environment secrets scoped to environment + main branch; default workflow token read-only; fork PR workflows require approval and receive no secrets; no `pull_request_target` |
| T9 | Malicious PR merged into `main` runs during staging deploy | Staging/prod secret exposure | Mandatory owner review; required CI verify (no secrets); CODEOWNERS on sensitive paths; staging secrets distinct from prod; prod requires rehearsal + approval; review checklist |
| T10 | Workflow on arbitrary branch dispatched with elevated secrets | Secret exfiltration | Environment secrets only; deployment branch restrictions to `main`; `workflow_dispatch` runs trusted workflow on default branch; studio guard on non-main source refs for team-triggered staging |
| T11 | Model/API spend abuse | Cost | OpenCode Console workspace per-member budgets and spend limits; monitor usage/audit |
| T12 | GitHub outage or org lockout | Inability to release/recover | Keep owner offline break-glass recovery codes; documented manual fallback; gateway fails closed and reports unavailable |
| T13 | Gateway outage | Team blocked from submitting/deploying | Agent reports unavailable; local git work preserved; retry; gateway stateless/serverless with health checks; optional read-only fallback none |
| T14 | Deploy leaves prod broken | Guest impact | Existing smoke tests + auto-rollback/no-op semantics in `scripts/deploy.sh`; pre-deploy guard; rehearsal on staging; owner approval; quick rollback tool |
| T15 | Lease/duplicate concurrent deploy | Race, corrupted release | GitHub Actions concurrency group per target; gateway idempotency keys; ledger conflict checks |
| T16 | Secret printed into agent logs/session transcripts | Leak via model context | Gateway never returns secrets; runner logs masked by GitHub; no `.env` reads in project policies; bounded log excerpts; redact tokens before returning logs |
| T17 | Offboarded member retains access | Unauthorized release | Device/user revocation in gateway; GitHub App key rotation; owner step-up rotation; audit review |
| T18 | Production data touched during testing | Data integrity | Policy in `AGENTS.md`: prod tests only `rafi-novi`; team has no DB credentials; staging-only integration tests |
| T19 | Public repo exposes source, ledger, workflow YAML, and Actions logs | Information disclosure | Accepted tradeoff for GitHub Free rulesets/reviewers/unmetered Actions; never commit secrets or customer data; logs never print secrets/PII; secrets only in write-only Environment secrets; secret scanning + push protection enabled; fork PRs require approval and receive no secrets; move to GitHub Team/private or self-host if source confidentiality becomes required |

## Residual risks

- Source code, docs, ledger, workflow YAML, and Actions logs are public by
  design (GitHub Free public repo). Secrets stay protected only if write access
  stays restricted to the owner + narrowly scoped GitHub App and no secret/PII
  is ever printed or committed.
- A team member can still break or leak their local clone, consume model
  budget, or write harmful code; owner review and CI tests are the control.
- GitHub remains a dependency; break-glass credentials must be kept safe, and
  losing them is a lockout risk.
- The gateway is a high-value control point; hosting/secret management and
  monitoring must be treated as production infrastructure.
- OpenCode Console policies are not a security boundary against a user who
  controls their own laptop; credential absence and gateway policy are.
- Ruleset/environment configuration is only as strong as the bootstrap: if
  secrets remain repo-level or `environment:` is missing in the workflow, team
  branches could access them. Verify with the negative tests in
  [testing.md](./testing.md).
