# Failback Biznet — Execution Log (17 Dec 2026)

Recovery of wedding + education production from the Fly.io standby back to the
Biznet VPS (`103.93.135.176`) after the 14–17 Dec 2026 Biznet Gio major outage
(status: major_outage since 14 Dec; storage/compute incidents #188/#191/#192/#199).
Companion runbook: `docs/standby-fly.md` and
`docs/standby-deploy.md` (deploy-sementara plan). Ticket with Biznet Gio: **#771643**.

## Outcome

| Host | Before | After |
|---|---|---|
| `wedding.aksaraa.com`, `*.wedding.aksaraa.com` | Fly standby (`origin: standby`) | Biznet VPS (`origin: biznet`) |
| Canonical `{slug}.aksaraa.com` | 302 edge redirect to `.wedding` | Direct 200 from Biznet Caddy |
| `education.aksaraa.com` | Fly app `aksaraa-education-standby` | Biznet VPS PM2 `aksaraa` (:3000) |
| `organizer.aksaraa.com` | 404 loop | 302 → `wedding.aksaraa.com/organizer` (unchanged, permanent) |

Fly apps were **not** deleted: `aksaraa-wedding-standby` stays warm on the same
prod commit as a standby; `aksaraa-education-standby` machine was stopped
(app/cert/secrets retained).

## Parity proof (no feature gap)

| Origin | Commit | Build |
|---|---|---|
| Fly wedding (standby) | `806cee42` (`origin/prod` tip) | `TVRYilAMwE_erevZjjVF-` |
| Biznet wedding (after deploy) | `806cee42` | `2NNJssZA8jQ-WaB8HQqH8` |
| Education Fly (before flip) | `800a599` | — |
| Education Biznet (after deploy) | `bda20a34` (superset: Fly commit + chat fix) | `qZOctLU4I5wyAktrmi2Rn` |

VPS wedding was at `bf24f5e0` (12 Dec) before the failback deploy; the 31-commit
delta to `806cee42` (standby gates, editor payment gate, British Garden, scanner,
check-in, wishes toggle, LED/Noir fixes) is documented in the release ledger.
DB is the shared Supabase prod project on both origins (`check-schema` green via
`build:env`); migrations are expand/contract.

## Steps executed

1. **WordPress backup offsite first** (before any deploy/flip):
   - `wp db export` streamed → `wp_aksaraa-20261217.sql.gz` (56 MB, `gzip -t` OK), pulled to operator machine.
   - `tar czf wp-content` on the VPS (uploads 4.8 GB / 25,647 files) → rsync pull with SHA-256 verified both sides.
   - Education app source+env pulled from `/home/askaraa/app` (excl. `node_modules`/`.next`) before overwrite.
   - Backup location (operator machine, gitignored, mode 700):
     `standby-build/.ops-state/biznet-backup-20261217/` with `SHA256SUMS.txt`.
   - Verified contents: dump has 26 `CREATE TABLE`s; tar lists 34,861 entries.
     Recorded checksums:
     - `9bf1898a…f4  wp_aksaraa-20261217.sql.gz` (56 MB)
     - `1ca418ca…c6  wp-content-20261217.tar.gz` (4.7 GB, identical hash on VPS)
   - Hiccup: the SSH session running tar+sha256sum on the VPS stalled after the
     tar finished (file complete at 20:09 local); the local ssh client was killed
     and the pull finished manually with rsync (`--partial`). No data loss.
2. **WP integrity audit:** 43/43 catalog `wp_master_slug` posts present with
   `_elementor_data`; 92/92 Supabase-linked `active_wp_post_id` posts present and
   published with Elementor data; 1,424 comments; MariaDB active (685 MB).
   Note: Supabase-linked WP profiles read **92**, vs 104 counted on 15 Dec —
   profiles created/changed during the outage (6 registrations 14–16 Dec are
   in-house/none), no WP-side loss; extra historical couple posts remain on disk
   unlinked. Reconcile follow-up if any of those 12 profiles are expected live.
3. **Staging rehearsal (release gate):** built `806cee42` with staging env,
   deployed `--target staging --branch prod`, all template previews + APIs
   healthy, then `release:verify --env staging --ref prod` → ledger commit on
   `main`. Predeploy guard then passed for prod (incl. downgrade check).
4. **Deploy VPS wedding** from clean worktree at `origin/prod`:
   `npm run deploy -- --target prod --branch prod` → `806cee4` online,
   `/api/health/env` on host = commit `806cee42`, fingerprint
   `0a46e8a2212d…`, `dbMedia` ok. (Its postdeploy smoke still hit Fly at that
   point — same commit — so host-local checks were the real proof.)
5. **DNS failback:** `node scripts/ops/failover.mjs to-biznet --apply`
   (snapshot 14 Dec 07:38Z: `wedding` proxied→Biznet, `*.wedding` DNS-only→Biznet).
   Polled to `origin: "biznet"`.
6. **Remove outage redirect:** `node scripts/ops/canonical-redirect.mjs remove`
   → drops only the canonical guest rule; permanent organizer alias kept
   (script updated in `5863a772`/`8d8e12e5`).
7. **Education:** built Aksaraa-live `bda20a34` (includes Fly's `48d32fc` fix),
   rsynced source + `.next` to `/home/askaraa/app` per repo SOP (VPS `.env*`
   kept), `npm rebuild sharp`, `pm2 restart aksaraa`, verified local
   `/api/ready` = `bda20a34… ok:true`. Then flipped CF A
   `education.aksaraa.com`: Fly `66.241.125.28` → `103.93.135.176` (proxied),
   and stopped the Fly education machine.

## Verification matrix (post-flip)

- `wedding.aksaraa.com/api/health` → `origin: biznet, db: ok`
- `postdeploy-smoke --base https://wedding.aksaraa.com` → all template previews,
  critical APIs, WP copy-safety, CDN font/template art 200 — healthy
- `rafi-novi.aksaraa.com/` → 200 direct (no 302); `rafi-novi.wedding…` → 200
- WP invitation `/w/AgungMSiadari-RianidaSimareMare?to=Tamu` → 200, iframe to
  `wp.aksaraa.com/AgungMSiadari-RianidaSimareMare/` (WP live again)
- `wp.aksaraa.com/` → 200; `/organizer` → 200; `organizer.aksaraa.com/` → 302 → 200
- Scanner page → 200; `wp_sync_jobs`: 0 queued/processing (23 historical failed:
  22 patch, 1 duplicate — pre-outage, unchanged)
- `education.aksaraa.com/api/ready` → 200 `version bda20a34… d1:true familySchema:true`

## Lessons baked into the run (keep)

- **Quoted secrets break Fly deploys:** `.env.local` values wrapped in single
  quotes were pushed verbatim to Fly secrets on 15 Dec → all D1/auth calls
  failed. Always unquote dotenv values when pushing `flyctl secrets set`.
- Education Fly initially pointed at the **D1 dev** database
  (`CF_D1_DATABASE_ID == CF_D1_DEV_ID` in Aksaraa-live/.env.local); production
  must use `CF_D1_PROD_ID`. Fixed on Fly via secret override; VPS `.env` already
  correct — keep Fly education secrets aligned if it is ever revived.
- `FLY_API_TOKEN` in the wedding `.env.local.prod` is single-quoted; scripts
  using `tr -d '\r"'` fail auth (401). Strip `'` as well.

## Rollback (if needed)

1. DNS: restore Fly records — `node scripts/ops/failover.mjs to-fly --apply` and
   re-apply canonical rule: `node scripts/ops/canonical-redirect.mjs apply`.
2. Education: PATCH A back to `66.241.125.28`, start Fly machine
   `781769dce63218` (`flyctl machine start -a aksaraa-education-standby`).
3. Wedding code rollback on Biznet: `deploy.sh` snapshot restore or redeploy
   previous verified prod commit; Fly image rollback:
   `flyctl deploy --image <prev> -a aksaraa-wedding-standby`.

## Follow-ups (not part of this failback)

- Hourly WP offsite backup automation (DB + wp-content → R2) — still outstanding.
- Offsite mirror of Supabase `media` bucket.
- Reconcile the 104 → 92 WP-profile count change in Supabase.
- Rotate any secret that was ever printed/pasted during the incident window;
  revoke the stray Fly token copy noted in `~/.env.ops` history if still valid.
- WhatsApp gateway (`aksaraa-cs-wa-real`) remains stopped on the VPS — restore
  separately (session re-pair) when needed; education WA bot likewise.

---

## Follow-up (18 Dec 2026): WP invitation must stay on the slug host

**Symptom:** on a guest's phone browser, opening
`dalbir-pinky.wedding.aksaraa.com/?to=…` ended with the address bar on
`https://wp.aksaraa.com/dalbir-pinky/?to=…` instead of staying on the slug host
with the WP page inside the iframe.

**Diagnosis:** server side was correct on every origin (Biznet pre-outage,
Fly standby, Biznet post-failback): `/w/[slug]` returns 200 with the WP page in a
full-viewport iframe (`src/app/w/[slug]/page.tsx`, unchanged between `bf24f5e0`
and `806cee42` except the standby gate). No frame-busting script exists in the
WP stack (mu-plugin, WeddingPress, Elementor, inline scripts all audited —
only benign editor-mode `window.top` reads). Desktop Chromium also stays on the
slug host after clicking "Open Invitation". The top-frame navigation happens
only in the guest's mobile browser flow (link/popup tap inside the frame
promoted to top-level).

**Fix:** `sandbox` on both WP iframes in `w/[slug]` (active post + demo
fallback) and the editor preview iframe, deliberately **without**
`allow-top-navigation`:

```
sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-presentation allow-modals"
```

**Verified live** (Biznet, `1979d148`): load → top URL stays slug; click
"Open Invitation" → popup closes, content interactive; deliberate
`top.location` attempt inside the frame → blocked by the browser
("Unsafe attempt to initiate navigation…"), top URL unchanged; guestbook
fetch inside the frame → 200; nested YouTube embed loads.

**Released via the normal train:** main `adb67569`, prod `1979d148`;
staging rehearsal + ledger verify (`2583084a` corrects an entry first recorded
against a stale local `prod` ref), deployed to Fly standby first, then Biznet.
Note for future agents: `release:verify --ref prod` resolves the **local**
`prod` branch — fetch and confirm it points at `origin/prod` before use, or
pass `--commit <full-sha>`.
