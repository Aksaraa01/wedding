# Standby origin on Fly.io

A second place that can serve `wedding.aksaraa.com`, `*.wedding.aksaraa.com` and
`aksaraa.com` when the Biznet VPS is unreachable. It is a warm standby, not a
second production: it receives no traffic until a DNS record is flipped, and it
is reverted with one command.

Deploy and failover procedure while Biznet is down — and keeping Fly in sync
after it recovers — lives in `docs/standby-deploy.md`. That runbook replaces
the normal deploy flow in `AGENTS.md` until the VPS is back.

## What it is (and is not)

| | Biznet VPS (prod) | Fly standby |
|---|---|---|
| App | Next standalone + Caddy | Next standalone only (no Caddy) |
| `wedding.aksaraa.com` | yes | yes |
| `*.wedding.aksaraa.com` (invitations) | yes | yes |
| `aksaraa.com` + `www` (design catalogue) | yes | yes (`/` → `/design`, mirrored in `src/proxy.ts`) |
| `cdn.aksaraa.com` | Caddy file server | **no** — stays on Biznet |
| `wp.aksaraa.com` | WordPress + MariaDB | **no** — out of scope |
| `wedding-stg.aksaraa.com` | staging | **no** |
| Background workers | yes | **no** (see below) |
| Data | Supabase (Tokyo) | the same Supabase project |

Because invitations are served by the app itself (`/fonts`, `/images`,
`/media`, `/defaults` come from the image, not from `cdn`), the wedding paths
survive with `cdn` down. WordPress-based invitations cannot be served by this
standby; they wait for Biznet.

## The three safety gates

Everything below is **inert on the VPS**: the variables exist only on the Fly
machine, and Fly injects `FLY_APP_NAME` itself, so a copied `.env.production`
cannot switch them on.

1. **`src/instrumentation.ts`** skips `startWpSyncWorker`,
   `startProjectCompletionScheduler` and `startReengageWorker` when
   `FLY_APP_NAME` (or `STANDBY_ORIGIN=1`) is set. Two live origins would reclaim
   each other's `wp_sync_jobs` and send duplicate CS WhatsApp messages to real
   customers. Flip them on only after the VPS is confirmed dead for good.
2. **`src/proxy.ts`** reads the `Host` header (instead of the bind host) and
   treats `/fonts`, `/images`, `/media`, `/defaults`, `/templates` as
   pass-through paths, because there is no Caddy to rewrite or redirect them.
3. **Cron routes** are locked by a standby-only `CRON_SECRET`. Without one,
   `/api/cron/*` compares `""` to `""` and lets any caller through, so the
   secret is required, not optional.

`/api/health` reports `origin: "biznet" | "standby"`, which is how a flip is
verified instead of inferred.

## Commands

```bash
scripts/ops/standby.sh build        # prod build: the same artifact scripts/deploy.sh ships
scripts/ops/standby.sh secrets      # push SUPABASE_SERVICE_ROLE_KEY + standby-only cron secrets
scripts/ops/standby.sh deploy       # docker build (linux/amd64) + fly deploy + smoke
scripts/ops/standby.sh status       # machines, health, DNS state

node scripts/ops/failover.mjs status                  # read-only
node scripts/ops/failover.mjs certs --apply           # the two validation records (once)
node scripts/ops/failover.mjs snapshot --apply        # save Biznet records while healthy
node scripts/ops/failover.mjs to-fly --apply          # wedding hosts take over
node scripts/ops/failover.mjs to-biznet --apply       # back to the VPS
```

`to-fly` refuses to run until the standby answers `/api/health` with
`origin: "standby"`, so DNS cannot be pointed at a dead machine. The Biznet
records are written to `.ops-state/failover-latest.json` **before** the first
change and are the restore source; the file is never overwritten with standby
values.

While failed over, keep the machine warm — an idle machine is stopped and the
first guest pays a ~7 s cold start:

```bash
flyctl machine update <id> --autostop=off -a aksaraa-wedding-standby --yes
```

That update restarts the machine once (~2 s of refused connections).

## What a flip touches

By default, only the wedding hosts:

- `wedding.aksaraa.com` → keep proxied
- `*.wedding.aksaraa.com` → DNS-only, as today

`aksaraa.com` / `www.aksaraa.com` (the design catalogue) stay on Biznet unless
you pass `--include-apex`, because their edge certificate can only be issued
after the flip (the HTTP-01 challenge runs through Cloudflare's proxy once
traffic points at Fly). During an outage the catalogue is down anyway; flipping
it is a separate, deliberate act with a few minutes of 526 while Fly issues.

Records are patched (never deleted and re-created). `cdn`, `wp`, `wedding-stg`,
`education`, `ceriavite` are refused by name.

## Canonical guest links during an outage

`coupleUrl()` mints `https://{slug}.aksaraa.com`, and the invitations already
sent to guests use that form. `*.aksaraa.com` is a DNS-only wildcard pointing at
Biznet, so it does **not** move with the flip above — those links stay dead
until something else fixes them.

The fix is a Cloudflare Single Redirect at the edge (no DNS change, no origin
certificate), managed by `scripts/ops/canonical-redirect.mjs`:

```bash
node scripts/ops/canonical-redirect.mjs status   # what is installed
node scripts/ops/canonical-redirect.mjs test     # zz-uji.aksaraa.com only
node scripts/ops/canonical-redirect.mjs apply    # all canonical guest hosts
node scripts/ops/canonical-redirect.mjs remove   # empty the ruleset
```

`{slug}.aksaraa.com/<path>?<query>` → `302 https://{slug}.wedding.aksaraa.com/<path>?<query>`.
Query strings are preserved verbatim, so `?to=Budi%20%26%20Ani` and
`/scanner/<slug>` survive the hop.

`wedding.aksaraa.com` is in the exclusion list on purpose: including it produces
`wedding.wedding.aksaraa.com` and takes the whole app down. That mistake was made
once while building this rule — always run `test` on `zz-uji` first and confirm
`curl -sI https://wedding.aksaraa.com/` still answers `308 /hero`.

The rule must stay for the whole outage. It is safe to remove afterwards because
`*.aksaraa.com` itself was never modified: once Biznet answers again, Caddy
serves those hosts exactly as before and no guest has to be sent a new link.

Why not point `*.aksaraa.com` at Fly instead: that needs a wildcard certificate
on the app, which needs a DNS-01 challenge at `_acme-challenge.aksaraa.com` — the
name Caddy uses to renew the VPS wildcard and Cloudflare uses for Universal SSL.
Occupying it risks TLS for every host in the zone.

## WordPress invitations on the standby

WordPress content lives only on the Biznet VPS (`wp.aksaraa.com`, MariaDB,
uploads, Elementor masters). Roughly 62% of production profiles are WP-backed
(`active_wp_post_id` set). The standby cannot render them, and there is no
offsite copy of that data yet.

`/w/[slug]` therefore answers a maintenance notice for those profiles when
`FLY_APP_NAME`/`STANDBY_ORIGIN` is set — instant 200 in Indonesian (or English,
following `profile.language`) with the couple's name. The VPS keeps the WP
redirect untouched.

Separately, `getWpPostAlive()` now bounds its `HEAD` probe to 5 s. Without it a
dead WP origin held the invitation request for the full socket timeout, which a
guest reads as a broken link.

## DNS records the standby needs (additive, they move no traffic)

Added once, in Cloudflare, DNS-only:

| Type | Name | Value |
|---|---|---|
| TXT | `_fly-ownership.wedding.aksaraa.com` | `app-dro3jlq` |
| CNAME | `_acme-challenge.wedding.aksaraa.com` | `wedding.aksaraa.com.dro3jlq.flydns.net` |

The TXT proves ownership behind Cloudflare's proxy; the CNAME lets Fly issue the
`wedding.aksaraa.com` and `*.wedding.aksaraa.com` certificates **before** any
traffic moves (DNS-01). Get the current values from
`flyctl certs setup wedding.aksaraa.com -a aksaraa-wedding-standby`.

Do **not** add an `_acme-challenge` record at the zone apex (`_acme-challenge.aksaraa.com`):
that name is what Cloudflare uses to renew its own Universal SSL certificate, and
a CNAME there would break the edge certificate for every `*.aksaraa.com` host.

## Costs

Idle: rootfs (~$0.15/GB/month) plus the wildcard certificate ($1/month).
Failover weekends add egress at $0.04/GB (Singapore). The Free plan is $5 of
usage per month; **crossing $5 bills the whole month at pay-as-you-go from the
first cent**, so watch Billing during a long outage. Before an event night:

```bash
flyctl scale count 1 -a aksaraa-wedding-standby   # keep it hot; back to 0 after
```

## Rehearsal (do this before you need it)

1. `scripts/ops/standby.sh deploy` → health shows `origin: "standby"`.
2. Open `https://aksaraa-wedding-standby.fly.dev/w/<slug>?to=Tamu` — invitation
   renders, images load, RSVP/wishes reach Supabase.
3. `node scripts/ops/failover.mjs snapshot --apply`.
4. In a quiet window: `to-fly --apply`, open `https://wedding.aksaraa.com` and
   one couple subdomain, confirm `origin: "standby"`, then `to-biznet --apply`
   and confirm `origin: "biznet"`.
5. Record the elapsed time; that is the real recovery time.

## Limits worth stating out loud

- The standby will not serve WordPress invitations until WordPress is hosted
  somewhere other than the single VPS.
- There is no offsite backup of MariaDB/uploads yet. A failover recovers
  serving, not data. `wp-backup` (dump to R2 every hour) is a separate, still
  outstanding item.
- The five VPS-only runtime secrets (`SCANNER_JWT_SECRET`,
  `AUTH_SESSION_SECRET`, `CRON_SECRET`, `WA_TARGET_GROUP_JID`, `HEALTH_TOKEN`)
  are not on the standby. `sessionToken.ts` and `scannerJwt.ts` fall back to
  the service-role key, so the app runs; scanner kiosks and dashboard sessions
  may ask for the PIN / a re-login once.
