# REA: `romano` (Tibra "ROMANO THEME" → Aksaraa)

Source: `https://tibrainvitation.id/romano/` (Elementor page 149424, Tibra
Invitation). Teardown captured on 2026-12-04 with headless Chrome at
`390×844` and `1440×900`, the compiled `post-149424.css`, every
`ASSET-ROME-*` ornament and the 20 s opening film.

The reference is a **split-screen** invitation, not a single column:

- `#cvr` is a 100 vh gate in flow (`z-index:999`) that the theme hides on
  "open invitation".
- A fixed `<aside>` (`position:fixed`, `z-index:0`) paints the desktop
  backdrop: the couple's photograph in the left pane (`100% − 450px`) and a
  marbled-red texture behind the right column.
- The invitation itself is one long `450px` column that scrolls **over** the
  fixed backdrop (`--widthmcol:450px`; below 451 px the side pane is hidden
  and the column is 100%).

That contract is the reference's own (`.aside` / `.side-col` / `.main-col` /
`.cvr`), kept verbatim so its compiled CSS applies 1:1.

## What is vendored

| Kind | Files | Notes |
|---|---|---|
| Ornament art | 58 `rome-*.webp` | re-encoded from the PNG originals (22.4 MB → 3.3 MB); max 1000 px wide, alpha kept |
| Papers / textures | `rome-13.webp` (marble), `rome-39.webp` (curtain texture), `rome-fallback-revisi-2.webp` (film poster), `pngtree-gradient.webp` (gift-card wash) | |
| Opening film | `opening.mp4` | 20 s, 720×1280, 30 fps, no audio, 2.0 MB (reference: 1080×1920, 7.6 MB). This film is **always** the welcome panel's background — `profile.video_url` (YouTube or upload) is only the "Prewedding Video" section. Music is not vendored — it comes from `profile.track_url` |
| Brand | `aksaraa-logo.jpg`, `chip-atm.webp` | Chip is a generic card ornament; no bank logos are shipped |
| Thumbnail | `thumbnail.webp` | 1080×1920 captured from this template's own demo (not the reference couple) |

Fonts (all OFL, added to `scripts/fetch-fonts.js` + `public/fonts`):

- **Newsreader** — body, dates, event copy (already vendored).
- **Luxurious Script** — couple names, "Endless Love", "Count the Date",
  "Our Love Story", "Prewedding Video", "Best Wishes".
- **Lora** — event names, dress-code/venue labels.

The reference also uses an Elementor **Lottie** (lottie.host, signed URL) for
the gate/intro ornament. The file answers `403` without the live token and is
not vendorable; the two Lottie slots render nothing (documented deviation).

## CSS

`romano-vendor.css` is generated from the reference's compiled stylesheet and
scoped under `.romano-root`:

- `elementor frontend + widget + e-gallery` base (7 widget sheets),
- `post-149424.css` (per-element geometry: backgrounds, absolute offsets,
  type scale, `.e-transform` variables),
- the theme's own custom CSS (`--widthmcol`, `.main-col`, `.side-col`, `.cvr`,
  `.popups`, swing/zoom keyframes),
- `spread.css` (countdown/wishes/copy button geometry),
- animate.css `fadeIn / fadeInUp / fadeInDown / fadeInLeft / fadeInRight /
  zoomIn` (the reference's 248 entrance animations).

`romano.css` adds only what Elementor injected from JS at runtime:

| Addition | Why |
|---|---|
| `.romano-root` palette + base font | the reference sets these on `body` |
| `img { height:auto; max-width:100% }` | Elementor's reset is `.elementor img`; without it every ornament stretched to its width/height attributes |
| `:where(.elementor-element){width:100%}` | Elementor's default widget width lives in a reset the theme supplies |
| video layer (`position:absolute; inset:0; object-fit:cover`) | keeps the opening film a background layer, not a 693 px block |
| `.aside` sticky | `wdp-sticky-section-positon--top` ships in `wdp.css`, which is not part of the template's compiled CSS |
| reveal state hand-off | `data-anim` + `data-delay` → `.animated <name>`; a scroll pass removes `.elementor-invisible` exactly like Elementor's JS |
| reduced-motion / `scripting: none` fallbacks | every reveal target is visible without JS |
| music button, gift sheet, lightbox, gallery rows, swatches, inviting/rundown lists, footer badge | template chrome the reference did with WP plugins |

Two scoping traps fixed here, both recorded because they silently move *every*
ornament:

1. Elementor writes LTR offsets as `body:not(.rtl) .elementor-…{left:…}`. Prefixing
   the selector with the root (instead of dropping `body:not(.rtl)`) makes it
   never match, and 173 `left:` values disappear.
2. The reference's `<img>` tags carry `width`/`height` attributes. Without
   `height:auto` each ornament is distorted to the attribute box.

## Section order (16-section contract)

| # | Section | Component | Notes |
|---|---|---|---|
| 1 | Cover | `Cover` | gate, couple photo, guest, open button |
| 2 | Opening film | `Welcome` | 20 s film, names reveal near its end (16 s, the reference's own delay; capped to 500 ms in preview so the editor is usable) |
| 3 | Welcome | `Welcome` | same panel: "The Wedding of" / names / date |
| 4 | **Kutipan** (replaces Kalimat Pembuka) | `Opening` | `quote_text` + `quote_source` on the reference's "Endless Love" band + gilded hero portrait (seated 6 px up so its bottom aligns with the arch frame). The template is registered in `TEMPLATES_WITHOUT_OPENING`, so the editor/ops hide the "Kalimat Pembuka" accordion and the couple edits the standard "Kutipan" fields; completeness/publish blockers use `no_opening_section`. |
| 5 | Mempelai | `Couple` | two oval portraits, parents, Instagram |
| 6 | Love story | `Story` | one gilded frame; the photo plate is centred at 88% inside the frame (the reference's negative margins made it wider than the frame and it covered the copy); milestones stack below it |
| 7 | Event | `Event` (×N) | one gilded card per session (chandelier, divider, venue, map) |
| 8 | Countdown | `Countdown` | gilded frame, 4 cells, save-the-date |
| 9 | Turut mengundang | `Inviting` | drawn inside the event card's frame |
| 10 | Rundown | `Rundown` | same frame, time + description rows |
| 11 | Gallery | `Gallery` | 1 / 2 alternating rows, every row a uniform 3:2 plate (portrait and landscape photos crop to fill, so rows are never 110 px next to 248 px), centred in the column, lightbox |
| 12 | Video | `VideoGallery` | uploaded file `<video>` or YouTube `<iframe>`; hidden by gate/toggle |
| 13 | Gift | `GiftTeaser` → `GiftModal` | card per account, copy (plain text), address card |
| 14 | Dress code | `Dresscode` | colour dots from `dresscode.colors` |
| 15 | Wishes | `WishesSection` → `Wishes` | reference's wishes wall, `/api/wishes` |
| 16 | Closing | `Closing` | thank-you, names, closing photo |
| — | Divider | `Dividers` (A–F) | the six gold frieze strips, each with its own id because the reference gives each its own margins |
| — | Footer | `Footer` | Aksaraa badge + copyright |

Reference order is preserved (Countdown after the events, Dress code → Gift →
Story → Live → Video/Gallery). Turut Mengundang and Rundown are inserted right
after the event cards — the canonical slot 9/10, and the only place the
reference's rhythm has room for them.

## Per-section contract

| # | Section | Renders from | Gate + toggle | Count / variant branch | Copy source | Motion |
|---|---|---|---|---|---|---|
| 1 | Cover | `cover_photos[0]`, `groom_name`/`bride_name`, `guest_name` | always | 0 photos → `/defaults/couple.png` | `tc.cover_kicker`, `tc.open_button`, `guestGreetingDear` | none (gate) |
| 2 | Opening film | **always** the vendored `/templates/romano/opening.mp4` (theme art) | always (it is the invitation's opening, not the couple video) | film starts paused at t=0 behind the gate and plays on the Open tap | `tc.cover_kicker` | 5 headings `zoomIn`, 16 s delay from the open |
| 3 | Welcome | names + `estimated_wedding_date` | always (inside the film panel) | date missing → empty line | `tc.cover_kicker` | same panel |
| 4 | Kutipan | `quote_text`, `quote_source`, `cover_photos[1]`/gallery | always (quote is the opening block) | no photo → cover fallback; no source → attribution hidden | `tc.quote_title` (default "Endless Love") + profile quote columns | `zoomIn`, `fadeInUp` |
| 5 | Mempelai | `groom_*`, `bride_*`, parents, IG | `person_photos !== false` | 0/1/2 photos; no IG → button hidden | `tc.mempelai_title`, `tc.profiles_intro`, `sonOf`/`daughterOf` | `fadeInUp` per card |
| 6 | Story | `stories[]` | `feature_gates.story` **and** `story_visible !== false` | 1 photo → static; N → 4 s cross-fade; no stories → block hidden | `tc.love_story_title` | `fadeInUp` |
| 7 | Event | `sessions[]` | always (completeness blocks publish) | N cards; no time → time row hidden; no maps → button hidden | `session.*`, `tc.maps_label`, `weddingEventFallback` | `zoomIn`/`fadeInUp` |
| 8 | Countdown | `estimated_wedding_date` / first session | always when a date exists | 0 → 00:00:00:00; missing date → cells at 0 | `tc.countdown_title`, `tc.save_date_label`, `days…seconds` | `zoomIn` |
| 9 | Turut | `inviting_families[]` | `feature_gates.inviting_families` **and** `inviting_families_visible !== false` | 0 → section hidden | `tc.inviting_title`, `tc.inviting_intro` | `zoomIn`/`fadeInUp` |
| 10 | Rundown | `rundown[]` | `rundown_visible !== false` | 0 rows → section hidden | `tc.rundown_title`, `tc.rundown_intro` | same |
| 11 | Gallery | `gallery_photos[]` | needs data | 1 photo → one full row; no `NaN` (row height = Σaspect) | `tc.gallery_title`, `tc.gallery_quote` | reveal |
| 12 | Video | `video_url` | `feature_gates.video` **and** `video_section_visible !== false` | no video → title/intro/CTA hidden, gallery still renders | `tc.video_*` | `fadeInUp` |
| 13 | Gift | `gift_accounts[]`, `gift_address` | `gift_section_visible !== false`; address also `feature_gates.gift_address` | accounts only / address only / none → section hidden | `tc.gift_*`, `tc.gift_popup_intro`, `tc.gift_address_note` | `fadeInUp` |
| 14 | Dress code | `dresscode.colors[]` | `dresscode_visible !== false` **and** colours | 1…8 dots | `tc.dresscode_title`, `tc.dresscode_intro` (fallback `dresscode.title/description`) | `fadeInUp` |
| 15 | Wishes | `/api/wishes` | always | 0 wishes → empty copy; 5 per page; demo uses sample wishes | `tc.wishes_*` | reveal |
| 16 | Closing | `couple_short`, `cover_photos[2]`/gallery | always | no photo → gallery/cover fallback | `tc.closing_title`, `tc.closing_message` | `fadeInUp` |

## Bilingual (id / en)

Every guest-facing string is either:

- **chrome** → `t()` / `tf()` in `src/lib/i18n.ts` (`openInvitation`,
  `viewLocation`, `copy`, `days…`, wish feedback, dates via `formatDate`), or
- **copy** → `tc.<key> || (lang === "en" ? … : …)` in `index.tsx`, registered in
  `src/lib/templateExtras.ts` for `romano` and mirrored into
  `templateExtraDefaults.ts` by `npm run generate:extra-defaults` (37 keys, both
  languages).

Bahasa defaults are written as invitation copy, not literal translations:

- "Pernikahan" / "Buka Undangan" / "Kepada Yth."
- "Cinta yang Abadi" + a natural Indonesian rendering of the reference's
  "two human souls" quote.
- "Kedua Mempelai", "Dengan penuh rasa hormat, kami mengundang Anda untuk
  menghadiri pernikahan…"
- "Menuju Hari Bahagia", "Simpan Tanggal", "Turut Mengundang", "Susunan Acara",
  "Tema Busana", "Tanda Kasih", "Perjalanan Cinta", "Momen Kami", "Doa & Ucapan",
  "Terima Kasih".

Couple-typed values are never translated. The demo (`demoProps.romano`) is
English (`language: "en"`) like the other English demo profiles.

## Deviations from the reference

| Reference block | Decision |
|---|---|
| Bespoke RSVP form (§ "RSVP FORM") | **Dropped.** RSVP is the shared `InvitationOverlay` dock (playbook §6); a second form would fork attendance. |
| QR check-in popup | **Dropped**, same reason — the dock's QR entry covers it (`qr_code_book` gate). |
| "Sharing Memories" (guest photo upload) | **Not shipped.** No `wedding_profiles`/template surface feeds a guest-photo upload; the app exposes it on `/welcome/{token}/galeri` and `/g/{token}/kamera`, outside the template contract. Reported here rather than silently ported. |
| Tibra studio footer (credit + socials) | Replaced by the Aksaraa badge + copyright (playbook rule). |
| Bank logos on the gift card | Not vendored; `provider_name` is printed in the card's gold type instead. |
| Lottie gate ornament | Asset is a signed `lottie.host` URL (`403` without the live token); slot left empty. |
| Theme switcher / platform chrome | Never ported (not present on the live page either). |

## Motion

The reference animates each element with Elementor's scroll trigger. We keep the
**same** animations and delays: the generated wrapper carries
`data-anim="fadeInUp|zoomIn|…"` and `data-delay`, and `index.tsx` adds
`.animated <name>` + removes `.elementor-invisible` when the element enters the
viewport (rAF-coalesced scroll pass, plus a 1.5 s timer for late layout shifts).
Continuous ornaments keep the reference's `swing-slow` / `swing-slow-left`
rotations. `prefers-reduced-motion` and `scripting: none` reveal everything
without motion.

The opening film is paused at `currentTime = 0` while the gate is up (autoplaying it on load made guests open the invitation mid-film) and resets + plays on the Open tap; YouTube embeds mount only after the tap.

The opening film's names use the reference's **16 s** delay (they fade in near
the end of the clip); in `preview_mode`/`template_demo` every delay is capped at
500 ms so the editor is not a 16 s blank panel.

## QA notes

- `390×844` / `1440×900`: `scrollWidth === innerWidth` (0 horizontal overflow),
  no console exceptions.
- Split screen: the `<aside>` is fixed; the 450 px column scrolls over it; the
  gate hides on open and the page returns to the top.
- Gallery: 1-photo case renders one full row; row height is
  `width ÷ Σ(aspect)` computed from the loaded images, capped at 430 px.
- Gift sheet + lightbox lock body scroll and close on Escape.
- Wishes: demo uses sample data and never POSTs; real links use
  `wishNameState()` (terbatas = locked, fleksibel = prefilled/editable).
- The music button is bottom-right (`.romano-audio`), the RSVP/QR dock is
  vertically centred (`anchor="center"`), so they never overlap.
