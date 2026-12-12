# Organizer e-commerce / order flow — specification

Status: **agreed design, not implemented yet.** This file is the handoff for the
next session. Read it together with `AGENTS.md` and `docs/ORGANIZER_PLATFORM.md`.

## Goal

Turn the single-package client portal into an order flow:

- A client can buy several organizer packages in one order, with quantity.
- A website visitor can order directly, claim an account with a PIN, and land in
  the client portal without the organizer sending anything manually.
- The organizer sees the order, edits the draft projects, then confirms them.
  Confirmed drafts become real projects (the current portal page).

## Vocabulary

- **Order** — checkout + payment document. One order belongs to one organizer.
- **Item** — one organizer package line: package, qty, unit price, date.
- **Draft project** — a proposed project inside the order. Editable: merge,
  split, rename, change date. Not visible to the client.
- **Project** — `wedding_profiles` created when the organizer confirms a draft.
- **Profile packages** — the packages attached to one project (`profile_packages`).

One order -> many drafts. One draft -> one project. One project -> many packages.

## Vertical rules

| Vertical | Draft generation | Event details |
|---|---|---|
| Wedding Organizer, Event Organizer | One package = one draft, even on the same date | Per draft/package |
| Salon, Bridal, Photography, Videography, Decor, Catering, Venue, Kids, Corporate, Other | One date = one draft, containing all packages on that date | Per draft/date |

`usesGuests` in `src/lib/verticals.ts` controls the guest-count field. Salon and
similar verticals must not be asked for venue/guest count.

## Checkout (client portal and organizer website)

1. Package catalogue with a qty stepper; floating button “Order · N paket · Rp…”.
2. Order sheet:
   - items, qty, subtotal;
   - **same date** or **different dates**;
   - same date: one date + one event form;
   - different dates: a date + qty per line + one event form per date;
   - contact: name, WhatsApp (no email), notes.
3. Submit creates one order, items and the initial draft projects.
4. Payment is manual; one order total with optional DP.

Website mode also creates/finds the client user and a claim token, then redirects
to the claim page. Portal mode is already authenticated and skips the claim.

## Claim flow (website)

- No WhatsApp/OTP service and no email. Security copy under the form:
  “Pastikan nomor WhatsApp aktif dan milik Anda. Nomor ini akan menjadi akun portal.”
- New phone: the user sets a 6-digit PIN.
- Existing phone: the user enters the existing PIN; a new PIN must not be created.
- Forgotten PIN: button **Hubungi organizer** -> WhatsApp link.
- On success: user-scoped session, order `claimed` + `pending`, redirect
  `/portal/{slug}`.
- Logged-in visitor: skip the claim page; the order is `pending` immediately.

### Resilience (long flow)

- `idempotency_key` on submit; duplicate submits reuse the same order.
- If the same phone has an `unclaimed` order in the last 24h, offer “Lanjutkan klaim”.
- `order_claim` cookie (httpOnly, SameSite=Lax, 1 day) stores the token; the website
  shows a “Selesaikan klaim pesanan” banner.
- Claim page resolves the token from the URL or the cookie.
- All order/claim pages and APIs are `force-dynamic` / `no-store`; no ISR cache.
- Claim is idempotent: already claimed + valid session -> portal; claimed with
  another session -> login; wrong PIN -> stay unclaimed.
- `unclaimed` orders are hidden from the organizer and cancelled after 7 days by
  a cron; orphan users with no PIN and no claimed order are cleaned after 30 days.
- If the session fails after the order is claimed, the client can log in normally
  and the order is already there.

## Organizer portal

- New nav **Pesanan** (orders), separate from **Lead** (generic website contact
  messages only).
- Order detail: client, order number, total, payment, status, items.
- Draft projects list with edit:
  - merge with another draft (same date only; if dates differ the organizer picks
    the resulting date),
  - split items into a new draft,
  - rename, date, event fields,
  - delete empty drafts.
- **Konfirmasi proyek**: create `wedding_profiles` for each draft, link items,
  set project price = sum of item subtotals, allocate the order payment, mark the
  order `confirmed`, notify the client.
- Unclaimed orders never appear here; a claimed order appears immediately.

## Client portal

- `/portal/{slug}` becomes the account home: orders and confirmed projects.
- `/portal/{slug}/paket`: catalogue, qty, order sheet.
- `/portal/{slug}/orders/{id}`: order status, items, payment, confirmed projects.
- `/portal/{slug}/{profileId}` stays the current project page.
- Clicking a confirmed order: one project -> project page; several -> project
  cards on the order page.

## Auth

- Couple session becomes user-scoped (`sub = users.id`).
- `canAccessProfile` accepts a profile when `profile.id === sub` (legacy) or
  `profile.user_id === sub`.
- `/api/login` must no longer pick the first profile; redirect to the portal home.
- Existing profile-scoped tokens stay valid during the transition.

## Data model (to add)

`client_orders`
- id, organization_id, user_id (nullable until claim), phone, source (`website`|`portal`),
  status (`unclaimed`|`pending`|`confirmed`|`partially_confirmed`|`cancelled`),
  total, payment_status, dp_amount, payment_note, idempotency_key,
  claim_token_hash, claim_expires_at, claimed_at, created_at, updated_at.
- indexes: `(organization_id, status, claimed_at desc)`, `(user_id, created_at desc)`,
  unique `idempotency_key`, `(phone, status)`.

`client_order_items`
- id, order_id, wo_package_id, package_name, unit_price, qty, subtotal,
  event_date, draft_project_id, wedding_profile_id, status.
- indexes `(order_id)`, `(wedding_profile_id)`.

`client_order_drafts`
- id, order_id, name, event_type, event_date, details jsonb, status
  (`draft`|`confirmed`|`cancelled`), wedding_profile_id, sort_order.

`profile_packages`
- profile_id, wo_package_id, price, qty, is_primary; unique (profile_id, wo_package_id).

`client_order_item_payments`
- order_item_id, amount, paid_at, note. Used to allocate the order DP.

`organization_lead_items` only if generic contact leads later need items; package
orders do not use leads.

## Payment

- Manual, order-level. DP/paid allocation per item, default proportional to the
  item subtotal, editable by the organizer.
- Client -> organizer payment is independent from organizer -> Aksaraa
  (`organizer_orders`, ops-only settlement).

## Mobile / UI direction

- Mobile-first; the client package page and order sheet are bottom sheets like the
  existing install prompt.
- Floating order bar, sticky summary, quantity steppers with 44px targets.
- No desktop-only tables for the client flow.
- Organizer order detail must work on a phone: draft cards, merge/split actions,
  confirmation button.
- Keep the existing brand tokens and terracotta primary actions.

## Implementation phases

1. Migration: orders, items, drafts, profile_packages, item payments, claim columns.
2. `src/lib/orderFlow.ts` — vertical config (draft mode, event fields, guests).
3. Client package page + cart + order sheet + submit API.
4. Website package page reuses the same component + contact + claim + session.
5. Organizer Pesanan list/detail + draft merge/split + confirmation service.
6. Client portal account home + order detail + project links.
7. User-scoped session + legacy token support.
8. Local seed + end-to-end test (claim, miss cache, duplicate submit, partial confirm).
9. Deploy staging -> rehearse -> prod.

## Acceptance checklist per phase

### Phase 1 — schema
- [ ] `client_orders`, `client_order_items`, `client_order_drafts`,
      `profile_packages`, `client_order_item_payments` exist with the listed columns.
- [ ] Unique `idempotency_key`, unique `wedding_profile_id` on drafts, indexes on
      organization/status/claimed_at and user/created_at.
- [ ] `npm run db:reset` (or migration up) succeeds locally; `scripts/check-schema.mjs`
      passes for staging.
- [ ] No existing table is dropped; the change is expand-only.

### Phase 2 — order flow config
- [ ] `src/lib/orderFlow.ts` lists all 12 verticals.
- [ ] WO/Event: one package = one draft; other verticals: one date = one draft.
- [ ] `usesGuests` hides the guest field for verticals without guests.
- [ ] Unit test covers draft mode, lead mode (if kept), and field lists.

### Phase 3 — client package page
- [ ] Catalogue shows qty steppers; total updates with qty.
- [ ] Sticky order bar shows item count and total on a 390px viewport.
- [ ] Same date: one date + one event form.
- [ ] Different dates: date + qty per line and one event form per date.
- [ ] Submit creates one order, items and initial drafts; no duplicate on double submit.
- [ ] Order page shows status `pending`/`unclaimed` correctly.

### Phase 4 — website checkout + claim
- [ ] Website package selection uses the same component as the portal.
- [ ] Form has name + WhatsApp + notes only; no email.
- [ ] Submit creates/finds the user, order `unclaimed`, claim token, `order_claim` cookie.
- [ ] Claim page prefills the phone; new phone sets a PIN; existing phone verifies
      the existing PIN.
- [ ] Forgotten PIN shows the WhatsApp **Hubungi organizer** button.
- [ ] Success sets a user-scoped session and redirects to `/portal/{slug}`.
- [ ] Logged-in visitor skips the claim page and the order is `pending`.
- [ ] Refresh, back button, or a lost redirect resumes from the cookie banner.
- [ ] `unclaimed` orders do not appear in the organizer portal.
- [ ] Claimed order appears immediately in organizer Pesanan.
- [ ] Unclaimed older than 7 days is cancelled by the cron.

### Phase 5 — organizer Pesanan
- [ ] Pesanan list shows only claimed/pending/confirmed orders.
- [ ] Order detail shows client, total, payment, items and drafts.
- [ ] Draft merge works for the same date; split moves items to a new draft.
- [ ] Empty drafts cannot be confirmed.
- [ ] Confirm creates one `wedding_profiles` per draft, links items, sets project
      price, allocates DP, marks the order confirmed.
- [ ] Confirmation is idempotent; a repeated click does not create duplicates.
- [ ] Client and organizer notifications are written.
- [ ] Mobile 390px: drafts are cards, actions reachable, no horizontal scroll.

### Phase 6 — client portal orders
- [ ] Portal home lists orders and confirmed projects.
- [ ] Order detail shows status, items, payment, and project cards when confirmed.
- [ ] Confirmed order with one project opens the existing project page.
- [ ] Confirmed order with several projects shows project cards.
- [ ] Repeat order creates a new order/profile; previous projects stay accessible.
- [ ] User can access only their own orders and profiles.

### Phase 7 — auth
- [ ] Login no longer redirects to the first profile; it opens the portal home.
- [ ] Couple session is user-scoped; legacy profile-scoped tokens still work.
- [ ] `canAccessProfile` accepts `profile.user_id === sub`.
- [ ] Cross-profile access from another user returns 401/redirect.

### Phase 8 — local end-to-end
- [ ] Local Supabase seeded with one organizer, 3 packages, and a test client.
- [ ] Walkthrough: website cart -> order -> claim -> portal -> organizer confirm ->
      project page.
- [ ] Walkthrough: different dates -> two drafts/projects.
- [ ] Walkthrough: repeat order.
- [ ] Walkthrough: duplicate submit, refresh on claim, lost redirect via cookie.
- [ ] Walkthrough: unclaimed hidden from organizer; claimed visible.
- [ ] `tsc`, unit tests and `check-material-icons` pass.
- [ ] No route uses ISR/cache for order, claim or organizer Pesanan.

### Phase 9 — deploy
- [ ] Staging build passes and the smoke test is green.
- [ ] Prod-branch rehearsal on staging is recorded in `releases/ledger.jsonl`.
- [ ] Prod deploy after local walkthrough and rehearsal; no deploy on a dirty tree.

## Definition of done

The feature is done only when the Phase 8 walkthrough passes on a phone viewport
and the same flow also passes on staging. Do not deploy a partial phase.

## Local review

- Start local Supabase and `npm run dev`; seed one organizer with 3 packages and
  one test client.
- Review: website cart -> claim -> portal; repeat order; different dates; organizer
  draft edit/merge/split -> confirm; client project page.
- Do not deploy before this local walkthrough passes.

## Open decisions

1. Generic website contact messages stay leads; package orders are orders.
2. Confirm all drafts at once first; per-draft confirmation later.
3. Merge only drafts with the same date.
4. No WhatsApp/OTP; PIN-only claim with the warning copy.
5. No email field anywhere in the new flow.

## Already done (before this spec)

- Website **Masuk** button, WhatsApp help for a lost PIN.
- Organizer install prompt matches the client portal design.
- 30-day sessions; portal login redirects an active session to the project.
- PWA icon from the organizer logo; editable app name.
- Standalone product rules, Ganti produk, gallery add-on, review workflow.
- Payment nominal input, dashboard card cleanup, review text.
