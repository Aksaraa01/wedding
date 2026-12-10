# Aksaraa Organizer platform

The B2B product: tenant websites, a white-label client portal, an organizer back
office, project/payment tracking, and the Aksaraa catalogue with reseller margin.
This document is the single source of truth for architecture, data, hosts,
branding, and known gaps.

Related: [organizer identity and claim](./ORGANIZER_IDENTITY_CLAIM.md).

## Routes

| Surface | Main host | Organizer host (`{org}.aksaraa.com`) |
|---|---|---|
| Organizer marketing | `/organizer` | — |
| WO login | `/organizer/login` | `/app/login` |
| WO back office | `/organizer/app` | `/app` |
| Tenant website | `/o/{org}` | `/` |
| Client portal login | `/portal/{org}` | `/portal` |
| Client portal project | `/portal/{org}/{profileId}` | `/portal/{profileId}` |
| Couple invitation | `/w/{coupleSlug}` and `{couple}.wedding.aksaraa.com` | `/w/{coupleSlug}` |
| Couple dashboard | `/dashboard/{profileId}` | `/dashboard/{profileId}` |
| Claim link | `/claim/{token}` | `/claim/{token}` |
| Ops commission settings | `/ops/commissions` | main host only |
| Ops console | `/ops/*` | main host only |

## Hosts and sessions

- Organizer hosts are resolved from `WO_HOST_SLUGS` (comma separated) today.
  Production must replace this with the domain table plus an edge cache.
- `src/proxy.ts` maps organizer hosts to clean paths and 308-redirects old
  platform paths (`/o/{org}`, `/portal/{org}`, `/organizer/app`).
- It also sets a non-HttpOnly `wo_host` cookie so client components can build
  clean URLs without duplicating the tenant list.
- Cookies are host-scoped by design. The client and WO sessions are separate
  (`aksaraa_session`, `aksaraa_wo`), so an organizer and a couple can be signed
  in on the same host.
- Never branch on `nextUrl.hostname` in production; it is the bind host in the
  standalone runtime. Use the `Host` header or Caddy mapping.

## Data model (organizer additions)

| Table / column | Purpose |
|---|---|
| `organizations` | Tenant identity, brand, plan, status, quota |
| `organization_members` | Staff accounts (email + password), roles, notification prefs |
| `organization_sites` | Website theme, content, publish status |
| `organization_stages` | Per-org project stages |
| `wo_packages` | Organizer's commercial packages; `included_package_codes` holds one Aksaraa product |
| `organization_leads` | Leads from the tenant website |
| `client_notifications`, `client_push_subscriptions` | Couple notifications and web push |
| `organization_notifications`, `organization_push_subscriptions` | Staff notifications and web push |
| `wedding_profiles` | Projects; `organization_id`, `wo_stage`, payment fields |
| `wedding_profiles.access_pin` | Per-project client PIN (never the global PIN) |
| `wedding_profiles.claim_*` | One-time claim token hash, expiry, sent/claimed timestamps |
| `package_commissions` | Default reseller percent + cap per Aksaraa product |
| `organization_commissions` | Per-organizer override of percent/cap/active |
| `organizer_orders` | Reseller order snapshot (price, commission, net, status) |
| `organizer_commissions` | Ledger row per paid order (`accrued`/`paid`/`void`) |
| `organizer_payouts` | Payout records (table exists, UI not built) |
| `project_products` | Product entitlement attached to a project after payment |
| `client_catalogue_requests` | Dormant: retained for history after the portal upsell UI was removed |

Identity is global (`users.phone_number`). Projects do not auto-link to an
existing account: they start unclaimed and are linked only after the couple
opens the claim link and sets a project PIN.

## Identity and claim

1. Organizer creates a project: no user is created, `user_id` is null, claim
   token generated (7 days).
2. Organizer sends the claim link via WhatsApp (copy button in project detail).
3. Couple opens `/claim/{token}`, sets a 6-digit PIN.
4. Server validates the token, finds or creates `users`, links `user_id`, stores
   `access_pin`, clears the token, signs a couple session.
5. Portal login with `org_slug` verifies `access_pin`; the main host keeps using
   `users.pin`. Existing projects were migrated with `access_pin = users.pin`.

## Payments

- Captured at project creation: `payment_status`, `dp_amount`, `payment_method`,
  `paid_at`, `payment_note`.
- This is the client-to-organizer flow. Organizer-to-Aksaraa remittance for
  catalogue products is a separate future ledger.

## Catalogue and margin

- Prices come from `packages` + `product_price_tiers` via `getPriceBook()`.
- `package_commissions` stores the platform default `percent` (20) and
  `max_amount`. `organization_commissions` overrides it per organizer; the
  organizer margin is `min(price * percent, max)` using the override first.
- `/organizer/app/catalogue` renders the same `/customize` page in an embedded
  iframe (`?embed=organizer`), with a margin strip above it.
- A WO package selects exactly one Aksaraa product (radio). The API caps
  `included_package_codes` to one code and mirrors an invitation tier into
  `entitlement_package_code`.
- Orders: `organizer_orders` snapshots price, commission, and net at creation.
  Statuses: `pending_payment` -> `paid` / `cancelled` (refund is not implemented).
- Paying an order writes `project_products` (the entitlement) and an
  `organizer_commissions` row with status `accrued`.
- Invitation products are exclusive: paying a new tier marks the previous one
  `replaced` and updates `wedding_profiles.package_type`.
- `GET /api/organizer/commissions` returns accrued/paid totals for the portal.
- Ops commission settings live at `/ops/commissions`: choose "Default semua
  organizer" or a specific organizer, edit percent/cap/active, and reset an
  override back to the default. The organizer catalogue shows accrued/paid
  totals and their own effective commission.
- Ops package changes are propagated end to end: `wedding_profiles` (package,
  add-ons, total, voucher), `feature_actions`, `project_products` (entitlement),
  a client-visible `project_updates` entry, plus organizer and client
  notifications. Historical orders and commissions are never rewritten. A
  template that the new tier cannot use produces a warning for ops.
- Invitation content is never reset by a package change. Names, dates, stories,
  gallery, template content, and guests stay in the database. Features the new
  package does not include are hidden by the feature gates and come back when the
  package is raised again. Only add-on configuration that is invalid for the new
  package (WA tier, express, galeri slider) is dropped; no media or guest data is
  deleted.
- Settlement uses the existing ops queue. Creating an organizer project enqueues
  it (`belum_bayar`), and ops marks it `sudah_bayar` when the organizer has
  settled. Queue cards and detail show the organizer name, so ops knows which
  tenant an item belongs to. No separate organizer payout/settlement table is
  needed for the reseller model.
- `organizer_payouts` remains reserved for a future model where Aksaraa collects
  the client payment and pays the commission out.
- Not yet: settlement between organizer and Aksaraa (see below), refunds, and
  wiring DGB/galeri entitlements into their feature gates.
- `organizer_payouts` is reserved for the future model where Aksaraa collects
  payment and pays commission out. In the current reseller model the organizer
  collects, keeps the commission, and owes Aksaraa the net amount; that needs an
  `organizer_settlements` flow (period total of `net_amount`, status, reference).

## Branding

- `getOrgBrandById()` (`src/lib/orgBrand.ts`) is cached for 10 minutes and is the
  single source of name, logo, WhatsApp, website, and hero image.
- `toTemplateBrand()` feeds in-house templates through `TemplateProps.brand`.
- `withBrandLabels()` overrides `event_labels.brand` and `.site`.
- In-house templates use the organizer name and logo in their footer; the
  Aksaraa logo is hidden for organizer clients. If no logo is uploaded, the mark
  is omitted and only the name shows.
- `/preview/{id}` (editor preview in the dashboard) receives the same brand.
- OG: invitation falls back to the organizer hero then logo when the couple has
  no usable photo. Portal and claim pages publish organizer OG metadata.
- Not yet: generated OG cards, template gate/header logos, WP/Elementor
  templates, per-organizer favicon/PWA.

## Notifications

- Staff and couple notifications are org/profile scoped.
- Web Push uses VAPID keys from the runtime env. Without keys, in-app
  notifications still work and push is skipped.
- Browser notifications while a tab is open use polling; service worker push
  covers closed tabs once subscribed.

## Environment

Names only; never commit values.

- Core: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
  `SUPABASE_SERVICE_ROLE_KEY`.
- Sessions: `AUTH_SESSION_SECRET` (fallbacks documented in `sessionToken.ts`).
- Push: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`.
- Hosts: `WO_HOST_SLUGS` (temporary organizer host list).
- Site: `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SITE_ENV`.

## Local testing

- Main host: `http://localhost:3000`.
- Organizer host: `http://ever-after.localhost:3000` (Chrome/Firefox resolve
  `*.localhost` to loopback). Also `taman-saraswati.localhost`,
  `studio-lumen.localhost`.
- Demo WO users: `owner@everafter.test`, `owner@saraswati.test`,
  `owner@lumen.test`, password `demo12345`.
- Demo clients: Alya `+628111111111` / `123456`, Sinta `+628155555555` /
  `123456`, Nadia `+628133333333` / `123456`.
- Ops: `08123456789` / `123456`.

## Scalability notes

- Brand reads are cached; keep them out of the per-view query fan-out.
- Host resolution must move from the env list to a `organization_domains` table
  with an edge/in-memory cache before many tenants exist.
- Catalogue embed is an iframe because the wedding package page is the source of
  truth. If it becomes a bottleneck, extract a shared catalogue component.
- Prefer CSS variables for tenant colors; avoid per-tenant JS bundles.
- One brand query per request maximum; metadata and page share the cache.
- Proxy should stay database-free; resolve hosts in Caddy/edge or a cached map.

## Known gaps / next phases

1. Production hosts: wildcard DNS, Caddy mapping, certificates, domain table,
   canonical redirects from old links.
2. Commerce: order ledger, commission accrual/payout, ops commission UI,
   applying DGB/galeri entitlements.
3. Branding: generated OG cards, gate/header logo, per-org favicon/PWA, WP
   template patching.
4. Auth: PIN reset, project chooser for multiple projects per org, ops handoff
   across hosts.
5. Payments: edit details after creation, receipts.
6. Ops: deploy migrations, build, smoke tests on Linux.

## Conventions

- Server-only modules must not be imported into client components.
- Organization identity always comes from the signed session or the host, never
  from a request body.
- API handlers validate ownership by `organization_id` before writes.
- Keep demo data and migrations additive; never drop a column used by a live
  release.
- Document new tables and env vars here when adding a phase.

## Product documents (organizer-facing)

Two AIDA documents share the same visual system, assets, and feature breakdown,
each opening from a different problem so an organizer sees the one that matches
their pain:

- `public/product/aksaraa-organizer.html` opens from **client communication**:
  project news scattered across chats, solved by the client portal and one
  shared progress timeline.
- `public/product/aksaraa-organizer-bisnis.html` opens from **business
  visibility**: leads in chat, manual payment notes, and invisible commission,
  solved by the dashboard, back office, and commission ledger.

Both live at `/product/aksaraa-organizer*.html` and use screenshots from
`public/product/img/`. The feature inventory is a six-card breakdown (Website,
Back office, Portal klien, Undangan digital, Tamu & acara, Penjualan &
white-label), each with a thumbnail and a short feature list. Do not turn it
back into a chip wall.

Rules: recapture a screenshot when its surface changes, keep prices aligned with
the price book, no em dashes, no black action buttons (terracotta only).

### Organizer website themes

The tenant website ships four themes in `src/lib/woThemes.ts`:

- `editorial` (Editorial Ivory), `garden` (Garden Romantic), `studio` (Modern Studio)
- `canvas` (Canvas Full-Bleed): every section is an edge-to-edge photograph with
  a dark scrim and overlaid text; packages and testimonials use translucent
  glass panels.

Page background is per site, stored in
`organization_sites.content.appearance.background` (hex). An empty string means
"follow the theme default". `woContrast()` derives foreground, surface, border,
and header tokens from the chosen colour, so text flips between dark and light
automatically. Full-bleed photos are never recoloured; the background only fills
the solid sections, header, and footer. The editor exposes the colour picker in
`/organizer/app/site` under the theme grid, with cream/warm/sand/charcoal
shortcuts and a "Ikuti tema" reset.

Adding `canvas` required migration `20261209000000_wo_canvas_theme.sql` to widen
the `organization_sites.theme_id` check constraint. Keep the registry, the
constraint, and the editor in sync when another theme is added.

### Commission per organizer

Commission has two layers:

- **Default**: `/ops/commissions` sets the percentage and cap used by every
  organizer without an override. It is reached from the Organizer page header
  ("Komisi default"), not from its own top-level ops menu.
- **Per organizer**: the Add Organizer wizard (step "Komisi") and the Edit
  Organizer modal both carry the product list, so each tenant can have a
  different percentage and cap from day one. The organizer detail drawer shows
  the same rows with an inline save and a "Default" reset.

Rows live in `organization_commissions` keyed by `(organization_id,
package_code)`; missing rows fall back to `package_commissions`. Orders snapshot
the computed commission at creation, so changing a percentage later never
rewrites history. The catalogue and order creation both read the organizer
override first.

### Organizer website: hero video, socials, template visibility

- **Hero video**: `WoSiteContent.hero.youtubeUrl` stores a YouTube link
  (watch, youtu.be, shorts, embed, live). `youtubeVideoId()` normalises it to
  `https://youtu.be/{id}`. The renderer uses the YouTube IFrame API with
  `mute=1`, `loop=1`, `controls=0`, `modestbranding=1`, `rel=0`,
  `iv_load_policy=3`, `cc_load_policy=0`, `disablekb=1`, `fs=0`. The player is
  invisible until it actually plays, the outer frame is cropped 1.2x to hide
  player chrome, and `hero.imageUrl` stays as the poster and fallback. A blocked
  autoplay therefore shows the poster, never a YouTube play button or title.
- **Socials**: `contact.instagram` and `contact.tiktok` render as
  `instagram.com/{handle}` and `tiktok.com/@{handle}` in the contact section and
  footer. `organizations.tiktok` is the identity-level field (ops add/edit,
  organizer site editor). `socialHandle()` strips `@` and full URLs.
- **Global organizer templates**: `web_templates.show_for_organizers` is the
  single global switch. Ops flips the "Tampil di organizer" checkbox on the
  template card or in the edit modal. Organizer clients fetch
  `/api/web-templates?organizer=1`; direct Aksaraa customers see the full
  catalogue. There is no per-organizer allowlist; that experiment was removed.
- **Editor preview branding**: the web-invitation API returns the organizer
  `brand`; the editor passes it to the preview iframe and label set. Template
  footers use `profile.brand` for logo, name, link, Instagram, and WhatsApp,
  with Aksaraa only as the direct-customer fallback.

### Project recap and Excel export

`/organizer/app/projects` can filter projects by project date (`created_at`,
WIB day boundaries) or wedding date (`estimated_wedding_date`), then export the
same filtered rows to `.xlsx`. The dashboard shows a small total/paid/remaining
summary and an export link for all active projects.

- Server filter: `GET /api/organizer/projects?date_field=wedding&from=YYYY-MM-DD&to=YYYY-MM-DD`
  (`date_field` defaults to `project`; both bounds are optional).
- Export: `GET /api/organizer/projects/export` with the same params. Uses
  `src/lib/woProjectReport.ts` so the list and the file never disagree.
- Amounts: total = `wo_project_price ?? total_project_cost ?? package price`;
  paid = `dp_amount` (or full total when `payment_status = FULLY_PAID`); remaining
  = total - paid, never below zero.
- Excel columns: Daftar Proyek, Tanggal Proyek, Status Proyek, Paket, Total
  Amount, Jumlah Bayar, Sisa Bayar, Tanggal Pernikahan, plus a TOTAL row.
- The report is scoped by the WO session's `organization_id`; no cross-tenant
  access. `20261210000000_wo_project_report_indexes.sql` adds the wedding-date
  index used by the filter.

### Organizer marketing page (`/organizer`)

The apex organizer page sells the platform end to end, not only invitations:
website, catalogue, back office, client portal, and invitation, in that order.
Hard rules for this page:

- **No prices.** Plans show capacity (5 / 25 / 100+ active projects) and what is
  included; the only call to action is "Diskusikan kebutuhan Anda" to WhatsApp.
  Never print a nominal, and never leave a dead "Minta penawaran" button.
- **Vertical neutral.** Copy names wedding organizer, event organizer, studio
  foto, videografi, salon dan MUA, dekorasi, katering, venue, bridal, kids party,
  and corporate event. Do not lock the page to three verticals in the title,
  eyebrow, or metadata.
- **Full bleed theme showcase.** Every theme in `WO_THEMES` renders as a
  full-width plate with no side margins on desktop and a full-width mobile plate
  on handsets. Mobile uses the real mobile site capture
  (`/organizer/themes/{id}-mobile.webp`), never the desktop image scaled down.
  Adding a theme to the registry forces a new `THEME_TAGS` entry at build time,
  which is intentional: the landing page cannot silently miss a theme.
- **Shared shell.** `OrganizerHeader` and `OrganizerFooter` in
  `src/components/organizer-landing/` are used by both `/organizer` and
  `/organizer/studi-kasus`. Do not reintroduce a per-page copy of the nav.
- **Assets.** Theme plates live in `public/organizer/themes/`, captured from the
  staging demo tenants at 1600x1000 (desktop) and 390x844 @2x (mobile), then
  written as webp under 70 KB. Hero image: `public/organizer/hero.webp`.
- **OG image.** `public/og/aksaraa-organizer.jpg` (1200x630). Regenerate with
  `scripts/og/aksaraa-organizer.html`:

  ```bash
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new \
    --disable-gpu --hide-scrollbars --window-size=1200,630 --virtual-time-budget=8000 \
    --screenshot=/tmp/og.png \
    "file://$PWD/scripts/og/aksaraa-organizer.html"
  ```

  Then downscale or re-encode to JPEG around 60 to 200 KB.
- Primary actions stay terracotta (`#B34E3F`, hover `#9E3B2D`). No black CTAs.
- No em dashes in customer copy.

### Website packages, leads and verticals

- **Pilih paket opens the lead form, not WhatsApp.** `WoPackageButton` shows the
  package summary and the same `WoLeadForm` used by Daftar/konsultasi, with the
  package preselected. Submitting writes `organization_leads` (source
  `website`) and notifies the organizer, so the inquiry lands in the Lead list.
- **`organization_leads.quantity`** (default 1, migration
  `20261210000001_org_lead_quantity.sql`) records how many packages or units a
  guest asked for.
- **Verticals live in `src/lib/verticals.ts`**: wedding, event, photography,
  videography, salon, bridal, decor, catering, venue, kids, corporate, other.
  Ops forms, tenant copy (`verticalCopy`), and the lead form all read that list;
  add a type there, never in one surface only.
- **`usesGuests`** drives the "Estimasi tamu" field. `other` (Lainnya) does not
  ask for a headcount; every other vertical keeps it.
