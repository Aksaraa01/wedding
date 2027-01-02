# REA — Memonika "Blush Blossom" → Aksaraa in-house template "Pink Velvet"

Reference: `https://by.memonika.com/demo-blush-blossom/`
Code: `pink-velvet` · display name **Pink Velvet** · in-house component
`src/components/templates/pink-velvet/` (`index.tsx`, `Wishes.tsx`, `pink-velvet.css`).

The reference is a WordPress/Elementor/WeddingPress invitation: a cover panel of
blush watercolour florals with a wider couple-photo pane on desktop (70/30
split), white cards with rose borders on a cream-peony paper (`#F7EDEA`) and
soft blush (`#FFE3E2`) band rhythm, MonteCarlo script headings and names, Lora
body, Cormorant Infant full names, Caudex cover date and Pinyon Script `&`.

The brief permits vendoring the reference ornaments (`Referensi diizinkan
digunakan: YA`, `Semua Aset bole, Vendor all`). The six decorative art files
are vendored unchanged in shape (only re-encoded to WebP for weight); no
reference couple data, bank logos, Memonika branding, music track or WordPress
chrome is shipped. Demo content uses Aksaraa's own demo couple/photos (DE
sample) with English copy; staging testing uses `fikri-diana`.

## 1. Shipped section order (binding SOP order)

The brief's 16-section order is shipped verbatim (the reference's own order
differs — countdown before event, live stream + prayer before gallery, story
after gallery — the reorder is deliberate). The approved reference extra
(Doa Pengantin) sits between Countdown and Love story, matching the
reference's placement between event and gallery.

| # | Section | `data-section` | Surface |
|---|---|---|---|
| 1 | Cover | `cover` | Full-height blush floral panel (`panel.webp`); kicker, MonteCarlo names, Pinyon `&`, Caudex dot date, guest greeting, rose pill "Buka Undangan". Desktop: fixed 70% photo pane with white script/uppercase-name overlay beside the 30% scrolling column (reference layout). |
| 2 | Opening video | `opening-video` | Only when `video_url` exists, `feature_gates.video !== false` and `video_section_visible !== false`. Blush band with kicker/title and the film streamed (`preload="metadata"`) after Open — never blocks the Open button. Same `video_url` as #11. |
| 3 | Welcome | `welcome` | White floral-overlay card: cover photo (slot 0), watercolour wreath with couple initials, kicker, names, long date, welcome line. Shares the card with #4. |
| 4 | Kalimat pembuka | `opening` | Same card, divider, `opening_kicker`, `opening_title`, `opening_description`, plus optional `quote_text` / `quote_source`. Hidden when all four are empty. |
| 5 | Mempelai | `couple` | Rings icon, script heading + intro; bride then separator (`separator.webp`) then groom; oval portrait with `branch.webp`, script name, Cormorant full name, parents, rose Instagram pill. |
| 6 | Event | `events` | Bismillah calligraphy (`bismillah.webp`), intro; one pill/oval card per session (`panel.webp` + white gradient + 4px white border): heart, script name, date label, long date, time, pin + venue, address, rose Maps pill. |
| 7 | Countdown | `countdown` | Blush band, arch card (`panel.webp` + white gradient, white border, 500px top radius) flanked by `branch.webp` sprigs; 2×2 rose cells; Add to Calendar pill. Needs a date. |
| — | Doa Pengantin (approved extra) | `prayer` | White card with rose border: script title, Amiri Arabic prayer, translated prayer, hadith source — registered as EKSTRA `prayer_*`. |
| 8 | Love story | `story` | Text-only arch-top card (rose border, `rgba(250,250,250,.93)`), script heading, uppercase Cormorant milestone titles + Lora paragraphs. `story_photo: false` (reference has no story photos). |
| 9 | Rundown | `rundown` | Arch-top card in the same language; rose time pills + description. Added (not in the reference). |
| 10 | Gallery | `gallery` | Blush band, script heading, two-column 2:3 tiles with rounded corners; one-photo branch is a single centred 4:5 tile; shared lightbox (Esc/←/→, scrim close). |
| 11 | Video | `video` | White card with script heading, caption, poster + rose play medallion that mounts the same `video_url` on tap (direct file or embed); external CTA pill. Same gate/toggle as #2. |
| 12 | Wedding gift | `gift` | White card + gift icon, script heading, intro, rose toggle "Lihat Rekening" expanding account cards (provider name, number, holder, copy) and the recipient-named address card (copy) — accordion parity with the reference. Address additionally needs `feature_gates.gift_address`. "Terima Kasih" script line below. |
| 13 | Dress code | `dresscode` | White card, script heading, optional couple title, note, colour swatches with names. Hidden when the couple has no dresscode data. Added (not in the reference). |
| 14 | Wishes | `wishes` | Local `Wishes.tsx`: honest placeholder-only inputs (name, wishes, counter), rose Send button, approved feed with square initial avatar, relative time, 10/page pager, demo mode sample feed (12 entries, both languages). `wish_section_visible !== false`. RSVP is **not** a section — shared `InvitationOverlay` dock only. |
| 15 | Turut mengundang | `inviting` | White card, script heading, intro, family list separated by `separator.webp`. `feature_gates.inviting_families` **and** `inviting_families_visible !== false`. Added (not in the reference). |
| 16 | Closing | `closing` | Full-bleed floral panel (`panel.webp`), oval closing portrait (cover slot 2, fallback slot 0), closing message (fixed fallback when empty), "Kami Yang Berbahagia," kicker, script names. Paper footer with Aksaraa badge (`aksaraa-logo.jpg` local) + WhatsApp link + copyright. Always renders. |

RSVP/QR dock: `InvitationOverlay` renders inside the template with
`anchor="center"` (music button occupies the bottom-right corner), and is
suppressed in `preview_mode` and `template_demo`, before Open, while the
lightbox is open, without a guest/flexible slug, or without a profile id.
It accepts `language={profile.language}`.

## 2. Per-section contract

| # | Section | Renders from | Gate + toggle | Count / variant branch | Copy source | Motion |
|---|---|---|---|---|---|---|
| 1 | Cover | `cover_photos[0]` (fallback `coverPhoto`), names, `estimated_wedding_date` / first session date, `guest_name` | always | 0 photos ⇒ `/defaults/couple.png`; names wrap (`overflow-wrap`), font scales with `13.5cqw` | `tc.cover_kicker`, `tc.cover_guest_label`, `tc.open_button`; dates from profile | `pvCoverIn` fade-up on mount; scroll lock via `body` + `:has(.is-locked)` |
| 2 | Opening video | `video_url` | `gates.video !== false` **and** `video_section_visible !== false` | file ⇒ `<video autoPlay muted loop playsInline controls>`; YouTube/Vimeo ⇒ iframe; none ⇒ section absent | `tc.opening_video_kicker`, `tc.opening_video_title` | mounted only after Open; `[data-pv-reveal]` fade-up |
| 3 | Welcome | `cover_photos[0]`, `couple_initials` (fallback initials), names, date | always | missing initials ⇒ derived from names; 1/2 initials both fit | `tc.welcome_invite`, `tc.welcome_message` | wreath `pvFloat` 7s; reveal fade-up |
| 4 | Kalimat pembuka | `opening_title`, `opening_description`, `quote_text`, `quote_source` | render when any is non-empty | one text ⇒ heading/body only; source alone ⇒ source line | profile fields + `tc.opening_kicker` | reveal fade-up |
| 5 | Mempelai | `groom_*` / `bride_*` names, parents, Instagram, portraits | names always; portrait falls back to cover then `/defaults/*` | long names wrap; Instagram hidden when empty; bride-first then separator then groom | profile fields + `tc.mempelai_title`, `tc.mempelai_intro` | reveal fade-up per article |
| 6 | Event | `sessions[]` (name, date, time, venue, address, maps_url) | section only when sessions exist | 1 event ⇒ single centred card, no blank half; many ⇒ stacked with 24px gap | profile sessions, `tc.events_intro`, `tc.event_date_label`, `tc.maps_label` | reveal fade-up per card; Bismillah reveal |
| 7 | Countdown | `estimated_wedding_date` → session date; `countdownTarget()` | needs a date | 4 cells always 2×2; pre-mount `00` (no hydration mismatch); calendar CTA needs a session/date | `tc.countdown_*`, `tc.save_date_label` | branch `pvSwayL/R` 8s on `rotate`; cell values update each second |
| — | Doa Pengantin | `tc.prayer_*` defaults | always (reference extra, approved) | Arabic only / translation only / source only all render | `tc.prayer_title`, `prayer_arabic`, `prayer_translation`, `prayer_source` | reveal fade-up |
| 8 | Love story | `stories[]` title + description | `gates.story !== false` **and** `story_visible !== false`; empty ⇒ absent | text-only; `story_photo: false` so stored photos are not rendered | profile stories + `tc.love_story_title` | reveal on card |
| 9 | Rundown | `rundown[]` time + description | `rundown_visible !== false`; empty ⇒ absent | one row works; long descriptions wrap | profile `rundown` + `tc.rundown_title`, `tc.rundown_intro` | reveal on card |
| 10 | Gallery | `gallery_photos[]` | empty ⇒ absent | 1 photo ⇒ centred single 4:5 tile; many ⇒ 2 columns 2:3 | `tc.gallery_title`; alt empty (decorative) | tile reveal; hover `scale` photo; lightbox Esc/arrows |
| 11 | Video | `video_url` (same source as #2) | same gate/toggle as #2 | poster until tap; file or embed; external CTA hides when URL empty | `tc.video_title`, `tc.video_caption`, `tc.video_cta` | poster overlay + play medallion; mounted on tap |
| 12 | Wedding gift | `gift_accounts[]`, `gift_address`, `gift_address_name` | `gift_section_visible !== false`; address also `gates.gift_address !== false`; none ⇒ absent | accounts only / address only / both; toggle hidden with zero accounts; account list collapses | `tc.gift_intro_title`, `gift_intro_description`, `gift_show_accounts`, `gift_hide_accounts`, `gift_account_label`, `gift_holder_label`, `gift_address_title`, `copy_account_button`, `copy_address_button`, `gift_thanks` | accounts accordion state; copy toast via `copyPlainText()` |
| 13 | Dress code | `dresscode.{title,description,colors[]}` | `dresscode_visible !== false` **and** couple has title/description/colors; none ⇒ absent | no colors ⇒ text only; swatches wrap | profile dresscode + `tc.dresscode_title`, `tc.dresscode_intro` | reveal on card |
| 14 | Wishes | `/api/wishes` approved + guest name | `wish_section_visible !== false` | demo profile id ⇒ 12 sample wishes, never POST; 0 wishes ⇒ empty line; 10/page pager; 409 ⇒ already-sent feedback | `tc.wishes_*`; feedback from `t()` keys; couple name not translated | reveal on heading/intro |
| 15 | Turut mengundang | `inviting_families[]` | `gates.inviting_families !== false` **and** `inviting_families_visible !== false`; empty ⇒ absent | 1 family ⇒ no separator; many ⇒ separator between | profile `inviting_families` + `tc.inviting_title`, `tc.inviting_intro` | reveal on card |
| 16 | Closing | `cover_photos[1]` (fallback slot 0), `closing_message`, names | always | no slot 2 ⇒ slot 0; empty message ⇒ fixed bilingual fallback | `tc.closing_kicker`, `tc.closing_message`, names from profile; brand credit via `BrandFooterMark` (local logo) | reveal fade-up per block |

Copy audit: `npm run audit:copy -- pink-velvet` → clean, **0 allowlisted
literals** (no `legacy`, no `allow` entry). Extras: 57 fields registered for
`pink-velvet`, all bilingual (`EXTRA_DEFAULTS` both `id` + `en`).

## 3. Deviations and reference extras

1. **Live Streaming omitted** (`sections.livestream: false`). The reference's
   link is its own demo Instagram; the section is outside the 16-section SOP
   and the approved plan omits it. Couple-entered `livestream` data, if any, is
   kept untouched in the editor.
2. **Adab Walimah omitted.** The reference ships a static poster image whose
   text is locked in the artwork; no schema/editor copy exists and the approved
   plan omits it.
3. **Doa Pengantin shipped as an approved reference extra** (plan approval),
   placed after Countdown. Copy is fully editable via `prayer_*` EKSTRA fields.
4. **Reference cover background video and Lottie butterflies are not
   vendored.** Opening film (#2) uses the couple's own `video_url`; the cover is
   the vendored floral panel with CSS reveal.
5. **RSVP (WeddingPress form) is dropped.** RSVP/QR is the shared
   `InvitationOverlay` dock only (§0.5 rule 4); Wishes keeps only the
   congratulation/feed half.
6. **Bank logos, Memonika logo/footer, reference couple data, reference music
   and reference Instagram/WhatsApp links are not shipped.** Gift accounts render
   `provider_name`; footer is the Aksaraa badge (local logo file).
7. **Story photos off** (`story_photo: false`): the reference love story is a
   text-only card. Stored story photos remain untouched.
8. **Gallery lightbox added** (the reference has no zoom); shared for the
   gallery list with Escape/arrow key navigation.
9. **Tombol "Buka Undangan"** scrolls to the first content block (opening film
   when present, otherwise the Welcome card) after unlocking scroll, matching
   the reference's anchor-to-content behaviour.
10. **Two cover slots** — "Foto Sampul" feeds the desktop photo pane, the
    Welcome card and the film poster; "Foto Penutup" feeds the closing oval
    (fallback to slot 0 when empty).

## 4. Assets and fonts

Vendored from the reference (re-encoded only; no redraw):

| File | Source | Role |
|---|---|---|
| `panel.webp` | `Blush-Blossom-PANEL-3-Fix.jpg` (1080×1920) | Cover/event/countdown/closing floral frame |
| `paper.webp` | `Latar-Blush-Blossom-fix.jpg` (1080×1920) | Cream peony line-art paper tiled behind the column |
| `wreath.webp` | `Bunga-Blush-Blossom-fix.png` (1000×1000) | Welcome wreath + initials |
| `branch.webp` | `Bunga-Ivory-Kanan.png` (936×1492) | Mempelai / countdown sprigs |
| `separator.webp` | `Pemisah-bride-groom-fix-1024x104.png` | Mempelai divider + inviting separators |
| `bismillah.webp` | `Bismillah-warna-hitam-1024x269.png` | Event intro calligraphy |
| `aksaraa-logo.jpg` | local asset copy (from `public/templates/olan/`) | Footer brand badge fallback |
| `thumbnail.webp` | 390×824 capture of the local demo cover | Gallery/preview thumbnail |

Total ≈ 640 KB (thumbnail included). Fonts (all OFL, served locally):

- Already vendored: **Lora** 400–700 (+ italic), **Cormorant Infant** 300–600,
  **Pinyon Script** 400, **Poppins** 300–700.
- Added for this template: **MonteCarlo** 400 (script headings/names),
  **Caudex** 400/700 + italic (cover date), **Amiri** 400/700 arabic subset
  (prayer card). Wired through `scripts/fetch-fonts.js`,
  `scripts/gen-font-css.js`, `public/fonts/manifest.json` and
  `src/app/fonts.css`.

## 5. Registration and migration

- `src/components/templates/index.ts`: `TEMPLATE_MAP` + `TEMPLATE_CONFIGS`
  entry (`cover_slots: 2`, labels `Foto Sampul` / `Foto Penutup`, single
  portraits, `story_photo: false`, `initials: true`, sections:
  opening_description/quote/countdown/inviting/video/story/gallery/gift/
  dresscode/rundown on; livestream/contacts off; extras on).
- `src/components/templates/demoProps.ts`: `DEMO_PROPS_BY_CODE["pink-velvet"]`
  (English sample, DE photos, all extras, demo profile/guest ids).
- `src/app/templates/[code]/preview/page.tsx`: `keepDemoIds` includes
  `pink-velvet`; preview background `bg-[#F7EDEA]`.
- `src/lib/templateExtras.ts`: 57 `pink-velvet` fields; generated defaults in
  `src/lib/templateExtraDefaults.ts`.
- Migration: `supabase/migrations/20270102000001_pink_velvet.sql` — row
  `code='pink-velvet'`, `source_type='inhouse'`, tier `Baru`, category
  `Elegant, Floral`, `sort_order 1` (brief), `package_eligibility` copied from
  `olan`, `is_active = true`, `no_photo = false`, `ON CONFLICT (code) DO UPDATE`.
  No new columns / editor-ops API changes were needed (all fields already exist).

## 6. Verification (local)

- `npx tsc --noEmit` clean; `npm run test:unit` 9/9.
- `audit:copy -- pink-velvet`: clean, 0 allowlisted literals.
- `audit:extras -- pink-velvet`: clean (57 fields, all read).
- `check-i18n`: 170 used / 178 defined, valid.
- `generate:extra-defaults` / `check:extra-defaults`: up to date, 0 one-sided
  defaults for `pink-velvet`.
- Local preview `GET /templates/pink-velvet/preview` 200 in dev with zero
  console exceptions / hydration warnings after restart (stale hot-reload
  mismatch during iteration only).
- Visual QA 320×568, 390×844, 1440×900: `scrollWidth === innerWidth` at every
  size; 70/30 fixed photo + scrolling column on desktop; cover 320 button fits;
  all images loaded; fonts render (MonteCarlo/Lora/Cormorant Infant/Caudex/
  Pinyon/Amiri).
- State matrix on a temporary variant page (removed before commit):
  - all gates/toggles off ⇒ only cover, welcome, opening (profile copy), couple,
    events, countdown, gallery, closing;
  - empty data ⇒ only cover, welcome, couple, countdown (date exists), wishes,
    closing (no empty shells);
  - one event / one story / one photo / one family ⇒ single-item branches safe;
  - gift accounts-only, address-only, both (accordion opens/closes, copy works);
  - video hidden with `video_url` set ⇒ no opening film/no video section;
  - closing message empty ⇒ fixed fallback sentence still renders;
  - id + en default chrome render the correct language; couple-typed content
    stays as typed;
  - `prefers-reduced-motion: reduce` and scripting disabled ⇒ reveal targets
    `opacity: 1`, no transforms/animations.

## 7. Staging deploy & smoke

_Pending: updated after the PR merges and the staging deploy runs._
