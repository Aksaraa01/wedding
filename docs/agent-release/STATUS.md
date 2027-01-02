# STATUS — Agent-Driven Development & Release

Last updated: **2027-01-02**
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
- Production release of scanner selfie reset `a1c44aec` **done** (2026-12-27):
  cherry-pick `ab960618` on `prod`, pick record `8109b124`; rehearsal staging
  `52118252156`; prod deploy `52119667918` succeeded after owner approval; live
  commit `8109b124`, build `4Dlrw0u09Z0dqNcA6AKaB`; `/api/health` ok; ledger
  `deployed` recorded on `main` (`85bc9653`).
- Production release of **PR #5 + PR #6** **done** (2026-12-27), corrected
  after owner review caught PR #5 incomplete on prod:
  - PR #6: `6b086fae` cherry-picked to `prod` as `b5f2b215`.
  - PR #5: initial release synced only the three runtime scripts (`55d6058c`);
    owner flagged PR #5 missing. Remaining files (`.github/workflows/deploy.yml`,
    `docs/agent-release/**`, `scripts/agent-release/agent.mjs`) synced in
    `573eccff`/`f6c86474`, plus cherry-pick-aware email PR lookup (`ca4a8b3e`);
    final prod tip `86fd4048` matches `main` for all PR #5 paths.
  - Rehearsal `52130373069` success at `86fd4048` (build
    `uoeHtAikQ8nlR_2Wyg__Q`); earlier rehearsal `52129449583` failed on external
    `wp.aksaraa.com` timeout and auto-rolled back. Prod deploy `52131119617`
    owner-approved + success; live commit `86fd4048`, build
    `N6T12K7hU5Hr3IOis3e23`; `/api/health` ok; ledger `deployed` on `main`
    (`8b81463b`). The earlier `78391a3e` deploy was incomplete for PR #5 and is
    superseded.
- **Production login regression PASSED** (2026-12-27, using owner-provided
  Supabase prod access): on live prod, wrong PIN → 401 no cookie; normal login
  `rafi-novi` → 200, redirect `/dashboard/<profile-id>`, cookie
  `aksaraa_session` (HttpOnly, Secure, Path=/), dashboard with cookie 200;
  orphan re-link path temporarily set `rafi-novi.user_id=null`, login → 200,
  profile re-linked to original user, `user_id` restored. Only `rafi-novi` was
  touched; `REGRESSION_PASS: true`.
- **PR #4 Master Guest Hub released to prod** (2026-12-27, explicit owner
  request): product commit `33849309` cherry-picked as `da0c1b23` (4
  `rounded-none` class changes in `src/app/dashboard/[id]/page.tsx`); pick
  ledger + prod tip `3d772c1b`. Rehearsal `52132472728` success (build
  `7Ce3EHaJKopTByaPAbmu6`); prod deploy `52133177168` owner-approved + success;
  live commit `3d772c1b`, build `osOybIOQRt6Zz35NkIc6p`; `/api/health` ok;
  ledger `deployed` on `main` (`efd12d20`). **Prod UI regression PASSED:**
  `rafi-novi` login 200, dashboard HTML 200, `/api/dashboard/<id>` 200, deployed
  client chunk `1mdhz-j25ivm6.js` contains `rounded-none` classes for Reservasi
  Tamu, Checkin Tamu, and Kelola Tamu buttons while the old rounded class is
  gone (`PR4_REGRESSION_PASS: true`).
- **Lace fixes PRs #7-#18 released to prod** (2026-12-29): 12 product commits
  cherry-picked onto `prod` (`3d772c1b` -> `a541da97`), including PR #18
  measured gift-lead fit (2 lines inside the padded panel at 390px). Staging
  `main` review at `a31d6aed` (run `52523764036`, build
  `gzWv93-uRiT6QPE5KJALO`) passed; prod-branch rehearsal run `52525512662`
  success (build `h6bIUIqy8IKUxLOv-XDzy`); prod deploy run `52526659451`
  owner-approved + success, live `a541da9` build `OUBJz69VG1ACXESm3LMzV`,
  `/api/health` ok and live Lace preview renders the gift lead on two lines.
- **Lace PRs #19-#20 released to prod** (2026-12-29): welcome 8px total side
  inset and orientation-aware gallery layout cherry-picked onto `prod`
  (`a541da97` -> `abdc4f45`). Staging `main` review at `074315ea` (run
  `52552784934`, build `wQRzGNa6nE4bIAFYZKXKp`) passed; prod-branch rehearsal
  run `52556766932` success (build `iwBDWZpzCSACfxVtRLltG`); prod deploy run
  `52557931293` owner-approved + success, live `abdc4f4` build
  `BtlqwcGGdHBz-PWdLXp_F`, `/api/health` ok and live Lace preview verified at
  390px.
- **Lace PR #21 released to prod** (2026-12-30): centred orphan gallery tiles
  with flex-wrap (no more left-aligned single portrait hole) and let the
  opening title start at full size so measured fit uses the full padded width
  (couple `drh…-drh…` title grew from 12.5px to 16.8px, one line). Prod
  `abdc4f45` -> `9ffe797e`, build `fX7cavos5y033kXaOI4V5`, prod deploy run
  `52571668319` owner-approved + success, live `/api/health` ok; verified on
  the couple page at 390px.
- **Lace PR #22 released to prod** (2026-12-30): gallery now renders every
  photo full width, one per row (portrait, square and landscape) in editor
  order, preserving each image's aspect ratio; orientation detection removed.
  Prod `9ffe797e` -> `41cffd75`, build `HmM3ILa-rq4wrFlBKrFlB`, prod deploy
  run `52577323629` owner-approved + success, live couple page verified at
  390px (all tiles 328px wide; portrait 0.668 ratio, landscape 1.498).
- **Lace PR #39 released to prod** (2026-12-31): fit-tier long couple names
  centred at their 10px/20px padding (10px text-indent compensation) with
  measured autofit (`PersonName`); CSS prerequisites PRs #31/#37/#38 picked
  alongside PR #39 (4 product commits, applied cleanly). Staging deploy run
  `52912836384` success at `14b56a8` (build `RnzuyBAYbQ6AmmuRmyb33`); staging
  UI verified at 390×844 and 1280×900 (short names unchanged 39px 10/10,
  centre offset 0px; tier1/2/3 names get 10/20 padding + 10px text-indent,
  autofit mobile 31.2/18.92/13.92px desktop 31/22px, text centre exactly on
  card centre 0.00px, no clipping/overflow, zero console errors). Pick ledger
  on `prod`, prod branch tip `6a92ab7d`; staging prod-branch rehearsal run
  `52918340480` success (build `2u58oxFTIvRlMsnE0rSNq`, health/env staging @
  `6a92ab7`, smoke 55 templates OK); prod deploy run `52919554918`
  owner-approved + success, live `6a92ab7` build `ibkzEUvXSeUPYkPpKiPhi`,
  health/env prod @ `6a92ab7`, smoke 55 templates OK. Live prod Lace preview
  verified at 390×844 and 1280×900 (same metrics; prod chunks
  `3d47ij577832d.js` + `2iq3dgkeawl9u.css` carry the fix); `/api/health` ok.
- **All remaining Lace staging PRs released to prod** (2026-12-31, explicit
  owner request that no Lace PR be left behind): PR #26 `b69a62ff` (gallery
  marquee rows with lightbox), PR #29 `7563aa89` (responsive gallery grid by
  native ratio), PR #30 `a07610c5` (welcome 15px/25px padding), PR #32
  `99c921d1` (countdown group down 20px), PR #33 `1ffa636d` ("Kirim Hadiah"
  label above recipient), PR #34 `60f59a68` (story photos keep uploaded aspect
  ratio), PR #35 `276a3258` (fresh chunk hashes + story photo warm
  placeholder/async decode), PR #36 `0d19ee3a` (cover names shifted 10px
  left). All 8 cherry-picked cleanly onto `prod` `6a92ab7d` as `fda19592`,
  `6d6d10d5`, `c290ff5a`, `feca538a`, `f8e24a76`, `d8bde3ad`, `36d22c1b`,
  `c38882b9`; pick ledger `975f8f89` on `prod` (prod tip `975f8f89`).
  Rehearsal run `52922671035` success (build `qFjaFdcvcQsR4jj25TKjK`, 55
  templates, health/env ok); prod deploy run `52923976222` owner-approved +
  success, build `fU1fTyCtVpAZAGdjRZbal`, live health ok, deployed ledger
  `8d625d74` on `main`. Live prod Lace preview at 390×844 and 1280×900
  (after PR #46, prod `2ee80a8c`): welcome 15px/25px, countdown
  159px/119px mobile and 283px/243px desktop, story photos native 1536×1024
  ratio 1.5 shown 211.08×140.72 mobile / 224×149.33 desktop with
  `object-fit:contain`, warm placeholder `#ece5da`, `decoding=async`; gallery
  grid 2 columns with landscape tiles spanning both columns (338×228.66
  mobile / 640×430 desktop, ratio 1.5 preserved); short names 39px mobile /
  38px desktop at 10/10 padding, centre offset 0, no overflow; served CSS
  `2elh9o-_re789.css` and JS `0ztwg5pf5y9--.js` carry the fixes. Live prod
  couple page `drhrifqinaufalhariansyah-drhazkarefaanggayuputri.aksaraa.com`
  at 390×844 and 1280×900: story photos native 800×534 shown
  211.08×140.89 mobile (ratio 1.5 = natural, previously cropped to portrait),
  gallery landscape 338×228.94 / portrait 163.5×239.67 with ratios preserved,
  long names 10/20 padding + 10px text-indent autofit 22.4/21.67px, no
  viewport overflow, zero console errors. Note: PR #34 removed the
  `.lc-gift__send` CSS added by PR #33, so the "Kirim Hadiah" label renders
  unstyled on `main`, staging and prod (matches staging).
- **Lace PR #46 released to prod** (2026-12-31, owner request on prod cover
  `Albarn & Faye`): keep `&` centred and shift only the couple names 10px
  left. CSS-only: move `translateX(-10px)` from `.lc-cover__names` onto its
  direct `> span` name children. PR #46 merged as `2f820cbd`; staging deploy
  run `52925568233` success at `2f820cbd` (build `B0_Q7sIYIiqORklKA1qtV`, 56
  templates); staging UI verified at 390×844 and 1280×900 (`&` centre offset
  0.00px mobile / -0.01px desktop, names `Albarn`/`Faye` visual offset -10px,
  `docScrollWidth` == viewport). Cherry-picked to `prod` as `8281f7d7`, pick
  ledger `2ee80a8c`; rehearsal run `52926664229` success (build
  `4jLFAgA95YaQFNEx5R5O8`, 55 templates, health/env ok); prod deploy run
  `52927469455` owner-approved + success, build `0y7a0d6BDdoRr-1ICjb1F`,
  health/env ok prod @ `2ee80a8`, smoke 55 templates OK, deployed ledger
  `1e72aceb` on `main`. Live prod verification on Lace preview and the real
  couple page: `&` centred (195 vs 195 mobile; 639.99 vs 640 desktop; couple
  194.98 vs 195, offset ≤0.02px), names `Albarn`/`Faye` and
  `Naufal`/`Azka` keep `matrix(1,0,0,1,-10,0)` (visual offset -10px),
  `docScrollWidth` == viewport, zero console errors on the couple page; served
  CSS `2elh9o-_re789.css` has `.lc-cover__names>span{transform:translate(-10px)}`
  with `.lc-cover__names` carrying no transform.
- **Lace mempelai full-name font released to prod** (2026-12-31, owner review
  of comparison screenshots): `.lc-person__name` in the Mempelai section now
  uses **Parisienne** (normal 400, letter-spacing .01em) instead of the slanted
  WindSong script; cover, closing and the `&` keep WindSong; `PersonName`
  autofit and 10/20 centring unchanged. PR #47 (interim Cormorant italic) was
  replaced by PR #48 (Parisienne, merged `8e81ac91`); staging deploy run
  `52944409122` at `2f7ee52` (build `bf7jKy1F-fJigDtCLUXio`, 56 templates)
  verified. Both commits cherry-picked to `prod` as `bb9893a9` + `362f32cf`,
  pick ledger `a419187c`; rehearsal run `52952447063` success (build
  `7OgzlkmH_BT8tFUfNlwyJ`, 55 templates); prod deploy run `52953626458`
  owner-approved + success, build `bdQeuQsqnKhTgBa032Wcv`, health/env ok prod @
  `a419187`, smoke 55 templates OK, deployed ledger `d2c101d8` on `main`.
  Live prod preview + real couple page verified at 390×844 and 1280×900:
  served `3_7no9-euvxyx.css` has `font-family:Parisienne,Allura,cursive;
  font-style:normal;font-weight:400;letter-spacing:.01em` (no Cormorant rule),
  long names autofit 24.87/22.79px mobile (21.94/21.24 on couple) and 26px
  desktop, centre offset 0/-0.01px, 1 line, text within card, no overflow,
  zero console errors. Screenshots `screenshots/lace-person-font/`.
- **Mandailing Memories (`adat-mandailing`) released to prod** (2027-01-02,
  owner request). Staging review at main `0827c6c` verified on staging (build
  `TUPmKKbqTiHG_ZGwQrJuj`, Chrome headless 390×844 + 1440×900 on preview and
  `fikri-diana`, 0 errors; stale staging thumbnail edge cache was purged so the
  regenerated 53,852 B cover is served). Prod pick: 17 adat-mandailing commits
  plus `src/lib/brandContact.ts` dependency (file-only from main `0c462260`/
  `a4f554c2`) cherry-picked onto prod (`a419187c` → `a5becd36`); pick ledgers
  on prod `34f63000`/`a5becd36`; prod-branch rehearsal on staging run
  `53261193826` success (build `_FITcBNjBkeLqMVPoohjZ`, smoke 56 templates OK,
  health/env staging @ `a5becd3`), verified on main `7b1c7cab`; migration
  `20261230000000_adat_mandailing` applied to prod DB via Supabase Management
  API (template row active + schema_migrations row verified). Prod deploy run
  `53264970692` owner-approved + success, build `9CLuMV-qIiYksLd_jMXXs`,
  health/env prod @ `a5becd3`, smoke 56 templates OK, ledger `deployed`
  `3fae4243`. **Schema-gate note:** the first prod run `53262021490` failed at
  the migration-file fallback because `PROD_DB_PASSWORD` was unset; with
  explicit owner approval a temporary one-commit bypass in
  `.github/workflows/deploy.yml` (`a3f301c1`) skipped the fallback for this
  dispatch and was reverted immediately after (`e2c95ab2`). Follow-up resolved
  the same day: owner supplied a Supabase token with `database_config_write`,
  the prod DB password was rotated via Management API and verified through the
  pooler (204 prod migrations applied, 0 missing), `PROD_DB_PASSWORD` was set
  on the `prod` GitHub environment, and prod dry-run run `53267342146`
  confirmed `PROD_DB_PASSWORD is set`, real `schema check (prod)` passed and
  the pre-deploy guard dry-run passed.
  Live prod preview verified at 390×844 and 1440×900: 15 bands in brief order,
  97/97 images loaded, opening title 28px 1 line padding 5px, countdown/quote
  photos `object-fit: contain`, 8 gallery photos, thumbnail 53,852 B fresh,
  0 console errors; `/templates` lists Mandailing Memories and not Moonlight
  Sapphire.
- Deploy resilience fixes landed after the 2026-12-27 concurrent-push incident
  (guard ignores ledger/docs commits, pinned SHA dispatch, shared VPS deploy
  lock, gateway active-run 409 guard, richer email/gateway diagnostics — see
  below). Runbook §6 / architecture §7c (commits `93bb403e`, `a56021dc`) spell
  out the `main` vs `prod` workflow split, the two ledgers, the rule that a
  claimed PR must be complete on `prod`, cherry-pick email lookup, and Windows
  release-script caveats.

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
    `VPS_KNOWN_HOSTS`, `PROD_DB_PASSWORD` (set 2027-01-02 via owner-supplied
    Supabase token with `database_config_write`; prod DB password rotated and
    verified through the pooler; dry-run run `53267342146` ran the real
    `check:schema` and confirmed all 204 prod migrations applied)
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

### Email notification (active, verified 2026-12-27)
- `deploy.yml` has a final `Notify by email (Resend)` step (`if: always()`,
  non-dry-run only) that emails the owner:
  - staging success: `Staging ready for review: <change>` plus target/branch/run;
  - staging/prod failure: failure subject + failed steps + status + run URL;
  - prod success: production subject.
- **Change context resolution (2026-12-27):** walks first-parent history up to
  15 commits, skipping `chore(release):*` ledger commits, resolves a PR via
  GitHub API, the `(cherry picked from commit <sha>)` trailer of prod
  cherry-picks (`ca4a8b3e`), or `Merge pull request #N` / `(#N)` subject, and
  includes PR title, link, author, up to 8 changed files, and a summary. Fields
  are omitted when unavailable (no `n/a` placeholders); non-PR commits fall
  back to the commit subject.
- **Failure detail:** on failure, the email resolves failed step names from the
  run's jobs API (`<job> / <step>`) and includes `Job status`; it never includes
  logs from inside the still-running job. Workflow permissions include
  `actions: read` and `pull-requests: read` so these lookups succeed with the
  scoped workflow token. Gateway-submitted PRs show the submitting team member
  (`tim (via gateway)`) instead of only the bot login.
- Environment secrets configured in **both** `staging` and `prod`:
  `NOTIFY_RESEND_API_KEY`, `NOTIFY_EMAIL_TO` (`askaraa.mini@gmail.com`);
  `NOTIFY_EMAIL_FROM` unset → defaults to `onboarding@resend.dev`.
- Verified: direct Resend test email 200; `Notify by email (Resend)` step
  succeeded on staging runs `52115926694`, `52122671446`, `52122765446`,
  prod-branch rehearsals `52126334069`/`52130373069`, and prod deploys
  `52127060286`/`52131119617` (email sent). Success/failure context resolution
  walks past ledger commits, follows prod cherry-pick trailers, and omits
  unavailable fields; failure-step lookup requires `actions: read`, now present
  in workflow permissions.
- If later sending to more recipients / branding from a domain, verify a domain
  in Resend and set `NOTIFY_EMAIL_FROM` + `NOTIFY_EMAIL_TO` env secrets.

### Deploy resilience fixes (2026-12-27, after staging incident)
Staging run `52117241277` was aborted by the sync guard because a verify-ledger
push landed on `main` during sync (safe rollback; prod unaffected). Fixes:
- **Guard ignores metadata-only upstream commits:** `predeploy-guard.mjs` now
  allows `HEAD` to be behind `origin/<branch>` when the only upstream paths are
  `releases/ledger.jsonl` and `docs/**`; any `src/`/app/script change still fails
  with the list of blocking paths.
- **Pinned SHA:** `Deploy` workflow has optional input `pinned_sha`; checkout
  uses it (must be on the selected branch) and records `DEPLOYED_SHA` from HEAD.
  Gateway `POST /api/deploy/staging` now resolves `main` SHA and passes it, so
  a moving branch tip cannot change what gets built after dispatch. CLI prints
  `dispatched at <sha>`. `scripts/build-env.mjs` accepts `--commit <sha>` for
  pinned builds (proves HEAD is that SHA and the SHA is on `origin/<branch>`),
  and `deploy.sh`/guard receive `--commit` so the guard treats the pinned tree
  as immutable instead of rejecting it for being behind a newer branch tip.
  Owner prod/manual dispatch can pass `pinned_sha` too.
- **VPS-wide deploy lock:** `deploy.sh` now uses one lock
  `/home/askaraa/.aksaraa-vps-deploy.lock` shared by staging and prod, waits up
  to 9 min for the lock (15s polls, 20min stale recovery), and serializes
  syncing/restarts on the 2GB VPS. Workflow concurrency still groups per target
  (`deploy-staging` / `deploy-prod`).
- **Queue caveat + gateway guard:** GitHub Actions keeps only 1 running + 1
  pending per target concurrency group; a third dispatch while two are queued
  cancels the older pending run. Gateway `POST /api/deploy/staging` now returns
  `409` with the active run URL while a gateway-started staging run is still
  queued/in progress (KV key `staging:active_run`), so team retries instead of
  cancelling someone's pending run. This does not track owner-dispatched
  rehearsals or `gh`-dispatched runs — avoid dispatching a new staging deploy
  while a rehearsal/prod deploy is queued.
- **Gateway diagnostics:** `/api/deploy/status?run_id=` now returns job summary
  (`jobs[]`), `failed_steps[]`, and a bounded `log_excerpt` for a failed job
  (best-effort via GitHub App Actions permission); `agent.mjs status` and
  `agent.mjs staging` print failed steps + log excerpt on failure. Diagnostics
  are fetched only after the run completes. Verified against failed run
  `52117241277` (showed `PREDEPLOY GUARD FAILED` + sync message).
- **Not implemented (future):** failed deploys are still not written to
  `releases/ledger.jsonl` (only successful staged/deployed + explicit
  verified/picked entries exist); failure history currently lives in Actions
  runs + email + gateway diagnostics.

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

### Historical: production releases (owner-only)
- Scanner selfie reset `a1c44aec` released 2026-12-27 (prod `8109b124`, build
  `4Dlrw0u09Z0dqNcA6AKaB`).
- PR #5 + PR #6 released 2026-12-27: first prod `78391a3e` (PR #6 + PR #5
  scripts only) was superseded by prod `86fd4048` (build
  `N6T12K7hU5Hr3IOis3e23`, run `52131119617`), which includes complete PR #5
  (`573eccff`/`f6c86474`) + cherry-pick-aware email (`ca4a8b3e`) + PR #6 login
  fix (`b5f2b215`). Prod login regression passed (normal + orphan re-link,
  `rafi-novi` only).
- PR #4 Master Guest Hub released 2026-12-27: prod `3d772c1b` (build
  `osOybIOQRt6Zz35NkIc6p`, run `52133177168`) = PR #5 + PR #6 baseline +
  `da0c1b23` (`33849309`) dashboard cell `rounded-none` fix. Prod login +
  dashboard/client-chunk regression passed (`rafi-novi` only). Current prod tip
  is `3d772c1b`; later `main`-only docs/STATUS commits do not move it.
- Lace PRs #7-#18 released 2026-12-29: prod `a541da97` (build
  `OUBJz69VG1ACXESm3LMzV`, run `52526659451`, owner-approved) = `3d772c1b` +
  12 Lace product commits (`PR #7-#17` + `PR #18` measured gift-lead fit).
  Staging `main` verified at `a31d6aed` (run `52523764036`, build
  `gzWv93-uRiT6QPE5KJALO`); staging prod rehearsal run `52525512662` success
  (build `h6bIUIqy8IKUxLOv-XDzy`). Live prod Lace preview verified at 390px:
  gift lead exactly two lines, title/couple/story fit, gallery aspect ratio,
  countdown and closing strip intact. Prod health ok.
- Lace PRs #19-#20 released 2026-12-29: prod `abdc4f45` (build
  `BtlqwcGGdHBz-PWdLXp_F`, run `52557931293`, owner-approved) = `a541da97` +
  PR #19 (welcome 8px total side inset) + PR #20 (orientation-aware gallery:
  landscape spans both columns, portrait/square stay single-column with ratio
  preserved). Staging `main` verified at `074315ea` (run `52552784934`, build
  `wQRzGNa6nE4bIAFYZKXKp`); staging prod rehearsal run `52556766932` success
  (build `iwBDWZpzCSACfxVtRLltG`). Live prod Lace preview verified at 390px:
  welcome title left/right inset 8px, landscape gallery tiles 328px full width
  at 1.5 ratio with object-fit contain, gift lead still two lines. Prod health ok.
- Lace PR #21 released 2026-12-30: prod `9ffe797e` (build
  `fX7cavos5y033kXaOI4V5`, run `52571668319`, owner-approved) = `abdc4f45` +
  centred flex-wrap gallery (orphan half-width tiles centre instead of leaving
  a blank half-row) + full-size starting welcome title with measured fit
  (44-char salam now fills the padded line at 16.8px instead of 12.5px).
  Staging verified at `f2c92d75` (run `52568793342`, build
  `HpK6xaMGE7h622g6IxGcy`); staging prod rehearsal run `52570177757` success
  (build `70eVZcPoa-sBTnMf9M_qr`). Live prod couple page checked at 390px.
- Lace PR #22 released 2026-12-30: prod `41cffd75` (build
  `HmM3ILa-rq4wrFlBKrFlB`, run `52577323629`, owner-approved) = `9ffe797e` +
  one gallery photo per full-width row for all orientations (editor order and
  original ratios preserved; GalleryTile orientation state removed). Staging
  verified at `f890c5b9` (run `52574471648`, build `dQowpKSUe7sYC1HUD25t5`);
  staging prod rehearsal run `52575703584` success (build
  `B6kH5LC7Vh0MkYkGvr6oI`). Live prod couple page verified at 390px: all 11
  gallery tiles 328px wide, portrait 328×491 (0.668) and landscape 328×219
  (1.498), object-fit contain. Prod health ok.
- Lace PR #39 released 2026-12-31: prod `6a92ab7d` (build
  `ibkzEUvXSeUPYkPpKiPhi`, run `52919554918`, owner-approved) = `41cffd75` +
  PR #31 (fit-tier padding), PR #37 (10px/20px padding), PR #38 (10px
  text-indent centring) and PR #39 (`PersonName` measured autofit); pick
  ledger on `prod`. Staging verified at `14b56a8` (run `52912836384`, build
  `RnzuyBAYbQ6AmmuRmyb33`) and `28419a7`; staging prod rehearsal run
  `52918340480` success (build `2u58oxFTIvRlMsnE0rSNq`). Live prod Lace
  preview verified at 390x844 and 1280x900: short names unchanged, long
  tier names centred on card centre (0.00px offset) with no clipping; prod
  health ok.
- All remaining Lace staging PRs released 2026-12-31: prod `975f8f89` (build
  `fU1fTyCtVpAZAGdjRZbal`, run `52923976222`, owner-approved) = `6a92ab7d` +
  PR #26, #29, #30, #32, #33, #34, #35, #36 (8 product commits, pick ledger
  `975f8f89` on `prod`). Rehearsal run `52922671035` success (build
  `qFjaFdcvcQsR4jj25TKjK`); deployed ledger `8d625d74` on `main`. Live prod
  verified on Lace preview and the real couple page at 390x844 and 1280x900:
  story photos keep native upload ratio, dynamic 2-column gallery with
  landscape tiles spanning both columns, welcome 15/25 padding, countdown
  down 20px, long names autofit centred; prod health ok.
- Lace PR #46 released 2026-12-31: prod `2ee80a8c` (build
  `0y7a0d6BDdoRr-1ICjb1F`, run `52927469455`, owner-approved) = `975f8f89` +
  `8281f7d7` (cover `&` centred, only names shifted 10px left; CSS-only in
  `lace.css`). Staging verified at `2f820cbd` (run `52925568233`, build
  `B0_Q7sIYIiqORklKA1qtV`); rehearsal run `52926664229` success (build
  `4jLFAgA95YaQFNEx5R5O8`); deployed ledger `1e72aceb` on `main`. Live prod
  Lace preview and couple page verified at 390x844 and 1280x900 (`&` on the
  centre line ≤0.02px, names offset -10px, no overflow); prod health ok.
- Lace mempelai full-name font released 2026-12-31: prod `a419187c` (build
  `bdQeuQsqnKhTgBa032Wcv`, run `52953626458`, owner-approved) = `2ee80a8c` +
  `bb9893a9` (PR #47 interim Cormorant italic) + `362f32cf` (PR #48 final
  Parisienne); net effect `.lc-person__name` uses Parisienne instead of
  WindSong, cover/closing/`&` unchanged. Staging verified at `2f7ee52` (run
  `52944409122`, build `bf7jKy1F-fJigDtCLUXio`); rehearsal run `52952447063`
  success (build `7OgzlkmH_BT8tFUfNlwyJ`); deployed ledger `d2c101d8` on
  `main`. Live prod preview and real couple page verified at 390x844 and
  1280x900: computed Parisienne normal 400, long names one line centred with
  no overflow, zero console errors; prod health ok.
- Moonlight Sapphire (`moonlight-sapphire`) ported on team device `tim` and
  merged to `main` via PRs #56 (core), #57 (Prata + Quicksand fonts), #58/#59
  (42 ornaments + 390×824 thumbnail): 16-section order per brief, 59 registered
  extras, copy audit clean with 0 allowlist entries, extras/default checks
  clean, tsc clean, unit 9/9, local 390/1440 screenshots and state matrix
  (empty gates, id defaults, single event/gallery/story, reduced motion,
  lightbox, wishes) passed. Migration `20270102000000_moonlight_sapphire.sql`
  (category `Elegant, Floral`, sort_order 9 next free, tier Baru, eligibility
  from olan, active) is merged on `main`; version `20270102000000` applied and
  recorded on staging `jclolnjkjhyjilvymagr` (template row active, sort_order 9).
  Staging dry-run `53271409107` success and real staging deploy `53271767233`
  success at `bcda606` (`/api/health` ok). Staging smoke passed on
  `https://wedding-stg.aksaraa.com/templates/moonlight-sapphire/preview` and
  couple `fikri-diana` (selected template switched to `moonlight-sapphire`):
  all 16 `data-section` blocks in order, 390×844 + 1440×900,
  `scrollWidth === innerWidth`, zero console errors, zero broken images,
  opening-video iframe mounts on open, 2 events / 7–8 gallery / 3–5 stories /
  5 rundown / 4 swatches / 2 accounts / 3 family / wishes loaded, guest link
  `?to=Budi%20%26%20Ani` resolves the guest and shows the RSVP dock (QR chip
  hidden because `qr_code_book` gate is false on that profile). Preview link:
  `https://wedding-stg.aksaraa.com/templates/moonlight-sapphire/preview`; couple
  link: `https://wedding-stg.aksaraa.com/w/fikri-diana`.

- Moonlight Sapphire animation follow-up (2027-01-02): ported the reference
  closed-cover animation set (`lantern.webp` vendored, 43 webp total) and its
  2.2s gate fade/scale-out into `opening` phase; rebuilt Welcome as the
  reference splash band with staged intro timings (moon 3s, flowers .4s, halo
  2.2s, eyebrow 2.6s, names 3.3/4.1/4.8s, lines 5.8s, date 6.2s, late 6.4s);
  all band reveals now use the reference `view()` timeline ranges and per-band
  transforms; ornament wrappers use reference `data-orn` scroll behaviours while
  inners keep continuous motion; seam/event/story moons wax on scroll via
  `@property --ms-k`; seam lines draw and story moons scale in. Fallback
  IntersectionObserver reveals and reduced-motion/scripting-none remain safe.
  Thumbnail regenerated from the new closed cover (390×824). Local Chrome
  checks confirmed intro computed values at each timing, scroll reveal
  `animation-timeline: view()`, ornament swing transform, reduced motion
  (`animation: none`, opacity 1), zero console errors, 390×824 gate fits
  exactly (button bottom 788, signature visible). Merged via PR #63; staging
  dry-run `53286222613` success and staging deploy `53286440722` success at
  `c197b60` (ledger `a0febb7e`). Staging smoke on preview + `fikri-diana`
  confirmed new gate (844px fit, button 795, no broken images), gate-out
  animation, staged Welcome intro computed values (moon rising, eyebrow/names
  delayed, final visible) and scroll `animation-timeline: view()` for reveals,
  ornament swing (`rotate` moving) and `ms-wax` moons; zero console errors.

- Moonlight Sapphire content revision (2027-01-02): moved the `quote_text` /
  `quote_source` verse block from Kalimat Pembuka (#4) into Welcome (#3), at the
  spot where the generic "Dengan penuh rasa syukur ..." welcome line was; the
  `welcome_message` extra was removed from this template (58 extras) so that
  line is gone. Kalimat Pembuka now renders only `opening_title` +
  `opening_description`. Staging couple `fikri-diana.opening_description` was
  updated in staging DB to remove the leading "Dengan penuh rasa syukur, "
  phrase ("Kami mengundang Bapak/Ibu/Saudara/i ..."). Also fixed dress code
  title fallback to explicit "Busana Acara" / "Dress Code" (was resolving to
  i18n "Tema Busana", causing a duplicate kicker) and aligned staging
  `fikri-diana.dresscode` to the reference palette/copy (Biru Malam, Biru
  Porselen, Pasir, Putih Gading; "Kami akan berbahagia ..."). Local
  docs/audits/tsc clean; staging deploy + smoke for this revision to be
  recorded after deploy.

- Moonlight Sapphire reference alignment round 2 (2027-01-02): cover now has
  the reference staggered entrance (`ms-gate-in`, 1.5s
  cubic-bezier(.22,.61,.36,1), kicker 0s / photo .2s / names .4s / date .6s /
  guest .8s / button 1s); #11 video auto-plays inline on open; closing uses
  centered medallion seam + medallion bloom, blue floral ring, and footer moved
  after closing bouquet; staging `fikri-diana` events aligned to reference
  venue/address/times (Akad 09.00–11.00 WIB, Resepsi 19.00–22.00 WIB, Grand
  Ballroom Hotel Majapahit). Merged via PR #66; staging dry-run `53294510388`
  success and staging deploy `53295779483` success at `11e222a` (ledger
  `40c16906`). Staging smoke on `fikri-diana` confirmed cover entrance
  `ms-gate-in` delays (0/.2/.4/.6/.8/1s), two auto-play YouTube iframes
  (#2 + #11), Welcome quote Ar-Rum + QS. Ar-Rum: 21 with no "Dengan penuh rasa
  syukur" anywhere on the page, Kalimat Pembuka only title/description,
  dresscode single "Busana Acara" title + reference palette rgb(16,27,58) /
  rgb(157,179,218) / rgb(214,190,142) / rgb(244,235,212), both events reference
  venue/time/address, closing seam/ring/photo loaded with footer after the
  closing band, zero console errors, zero broken images, 390px no overflow.

For future releases follow `runbook.md` §6 (updated `93bb403e`, `a56021dc`):
owner verifies staging on the `main` ledger, picks product commits and all
files of any claimed release-tooling PR to `prod` (complete PR, not partial),
records the prod pick ledger, runs a mandatory pinned prod-branch rehearsal on
staging, records `verified` on `main`, then dispatches prod from `--ref main`
with `pinned_sha`, approves the `prod` environment, verifies live + `deployed`
ledger, and runs post-deploy regression on affected flows (`rafi-novi` only).
Test prod data only on `rafi-novi`. Note `main` has other unreleased
organizer/order-flow work — never deploy full `main` blindly; pick only intended
commits. See `runbook.md` §6.0 for the two-ledger split, complete-PR file rule,
divergent-file cherry-pick guidance, cherry-pick email lookup, and the Windows
`^{commit}` script caveat; architecture §7c mirrors the summary.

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
   - `opencode --version` (V2 >= 2.4.6), `git --version`, `node --version`
     (Node 22+; LAPTOP-1MH9R47N has Node v26.15.1 + Git 2.56.1 working),
   - put Git + Node on PATH (recommended); otherwise invoke via full path
     (`C:\Program Files\nodejs\node.exe`, `C:\Program Files\Git\cmd\git.exe`),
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
