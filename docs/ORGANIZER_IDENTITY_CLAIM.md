# Organizer client identity, claim, and PINs

Status: implemented locally (path-based). Subdomain rollout is still a later phase.

## Why this exists

Before this change, creating an organizer project looked up `users` by phone number
and attached the project to whatever account already used that number. Two problems:

1. An organizer could open a project detail and read `users.pin` for a phone that
   already had an Aksaraa account with other projects or a paid direct purchase.
2. Login without an organizer context picked the earliest profile, so a couple with
   multiple projects could land in the wrong one.

Duplicate purchases and silent cross-tenant access are the real risks.

## Model

- **Identity** (`users`): one row per phone number, global.
- **Project** (`wedding_profiles`): belongs to one organization. `user_id` may be null
  until the couple claims it.
- **Project PIN** (`wedding_profiles.access_pin`): the 6-digit PIN the couple sets when
  claiming. It unlocks only that project. The organizer sees it in project detail,
  which is safe because it is not the global account PIN.
- **Tenant**: the organization. Portal login always carries `org_slug`, so a profile
  is selected inside that organization.

## Flows

### Organizer creates a project

- No `users` row is created.
- `wedding_profiles.user_id` is null and `claimed_at` is null.
- A one-time claim token is generated (`claim_token_hash`, `claim_expires_at` 7 days).
- The organizer sees a claim link and a WhatsApp-ready message, not a PIN.
- Payment fields are captured at creation: status, DP amount, method, date, note.

### Couple claims

- Opens `/claim/{token}` (the token is the proof of possession sent by the organizer).
- Sets a 6-digit PIN (and confirms it).
- Server:
  - validates the token hash + expiry + unclaimed state,
  - finds `users` by phone; creates it if missing (using the chosen PIN),
  - links `user_id`, stores `access_pin`, sets `claimed_at`, clears the token,
  - signs a couple session and redirects to the portal.
- If the couple already has an active invitation, the page says the new project will be
  a **separate project**. It never merges or overwrites.

### Resend

- The organizer can regenerate the token from project detail. The old token dies.
- Expires in 7 days.

### Login

- With an organization context (`/portal/{org}`), `/api/login` selects the profile in
  that organization and verifies `wedding_profiles.access_pin`.
- Without an organization context (main wedding site), `users.pin` is used as before.
- Grandfathered profiles were migrated with `access_pin = users.pin`, so no existing
  login breaks.

## Payment fields

Client-to-organizer only:

- `payment_status` (`UNPAID` / `PARTIAL_DP` / `FULLY_PAID`)
- `dp_amount`
- `payment_method`
- `paid_at`
- `payment_note`

Organizer-to-Aksaraa remittance is a separate ledger and is not mixed into these fields.

## Subdomains (later phase)

- Canonical organizer host: `{org}.aksaraa.com`; paths: `/` website, `/portal`, `/dashboard/{id}`,
  `/app` back office, `/w/{couple}` invitation.
- Caddy maps the host label to an internal header; Next reads that header. Do not branch
  on `nextUrl.hostname` in `src/proxy.ts`.
- Back office and client dashboard share the host, so support access does not need a
  cross-host handoff for the organizer's own projects.
- Invitations stay on the organizer path (`/w/{couple}`). Couple subdomains under an
  organizer would need per-org certificates and are out of scope.

## White-label

- No Aksaraa branding on client-facing surfaces: portal, login, errors, favicon, PWA,
  gate/header, OG images, invitation templates, WhatsApp messages.
- The organizer is the merchant (they collect payment), so receipts and terms are
  organizer-branded.
- Templates receive brand data through `BrandContext`; no hardcoded "Wedding by Aksaraa".

## Edge cases

| Case | Behaviour |
|---|---|
| Phone already has a paid Aksaraa account | Project stays unclaimed; claim warns about an existing active invitation; separate project. |
| Phone is already a client of another organizer | Same identity, but the profile is only visible on that organizer's host. |
| Wrong phone / someone else's number | Claim cannot proceed without the link; the organizer can edit the phone. |
| Never claimed | Project is manageable, dashboard inaccessible; resend the link. |
| Forgot PIN | Reset through the organizer (new claim link). |
| Existing projects | Grandfathered with `access_pin = users.pin`. |

## Phases

1. Local (done): claim token, project PIN, payment fields, project detail claim block.
2. Subdomain `{org}.aksaraa.com` + back office move.
3. Brand removal + `BrandContext` for templates, gate/header/OG.
4. WP templates and per-org legal pages.


## Phase B: organizer hosts (local slice)

- Local host pattern: `{slug}.localhost:3000`, e.g. `ever-after.localhost:3000`.
- Known organizer slugs come from `WO_HOST_SLUGS` (comma separated); the three
  demo tenants are the default.
- `src/proxy.ts` maps the organizer host to clean paths without touching couple
  hosts (`{couple}.wedding.aksaraa.com` / `{couple}.localhost`):
  - `/` -> `/o/{slug}`
  - `/portal` -> `/portal/{slug}`
  - `/portal/{profileId}` -> `/portal/{slug}/{profileId}`
  - `/app` -> `/organizer/app`, `/app/login` -> `/organizer/login`
- Sessions stay host-scoped, so the client and WO cookies are set on the
  organizer host. Tested: client portal and WO back office both work on
  `ever-after.localhost:3000`.
- Production still needs: wildcard DNS, Caddy/edge host mapping, TLS (ACM or
  DNS-only), a domain table instead of the env list, and canonical redirects
  from the old path links.
