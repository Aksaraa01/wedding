# REA — UndangYuk "Mandailing" → Aksaraa **Mandailing Memories** (`adat-mandailing`)

Reference: `https://undangyuk.id/template/mandailing` (the preview it embeds).
The owner confirmed the reference artwork may be vendored as-is ("Semua Aset
boleh, Vendor all") and that the design must stay 100% faithful — no redraw.
The port keeps the reference layout, inline styles, artwork and animation
mechanism; it only replaces the data layer with `TemplateProps`, adds the
Aksaraa gates/wishes/dock/footer, and reorders the bands to the brief's
mandatory section order.

- Component: `src/components/templates/adat-mandailing/` (`index.tsx`,
  `Wishes.tsx`, `styles.ts`, `assets.ts`, `adat-mandailing.css`)
- Artwork: `public/templates/adat-mandailing/` (24 files, **1.22 MB**
  including `thumbnail.webp`); every ornament is served locally
- Fonts (all OFL, vendored through `scripts/fetch-fonts.js`):
  - `Baloo 2` 600 — display/script (`--f-script` in the reference)
  - `Nunito Sans` 400/500/600/700/800 — body/UI (`--f-body`)
  - `Roboto Mono` 400/500/700 — account numbers (`--f-mono`)
- Row: `web_templates.code = 'adat-mandailing'`, name `Mandailing Memories`,
  tier `Baru`, category `Adat/Tradisional`, `sort_order` **1**, eligibility
  copied from `olan` (all packages incl. `gt`), `is_active = true`
  (staging needs the row selectable for the `fikri-diana` test; production
  publication remains an owner decision).
- Migration: `supabase/migrations/20261230000000_adat_mandailing.sql`
- Demo: `DEMO_PROPS_BY_CODE["adat-mandailing"]` — Aksaraa's own sample copy
  with the owner-supplied Mandailing couple photos (Fikri & Diana, 8 photos in
  `/templates/adat-mandailing/photos/*`, review 2 Jan 2027); never the reference
  couple's names, photos, quotes, stories, venues or bank data.

---

## 1. What the reference is

A single-column mobile invitation (390×870 reference frame, `.inv-body`
max-width 620 px) on a textured ivory/blush paper (`paper.webp` tiled 450px)
with:

- **Palette** — `ivory #F3E7D1`, `blush #F2DDCE`, `card #FFF9EF`,
  `red #A3211C`, `redDeep #7D1511`, `gold #C8962F`, `goldSoft #E9C877`,
  `ink #2E1A14`, `inkSoft #5A3B31`, `redInk #951C17`, `creamInk #FBEFD9`.
- **Ornament vocabulary** — `cover-top` / `cover-foot` red-gold ulos-style
  borders, `paper`, `plaque` (cartouche for the cover kicker), `frame-strip`
  (songket strip under framed photos), `songket-tab` (washi-like tape),
  `betel-divider` (sirih divider), `betel-spray` (corner spray),
  `umbrella` (hanging payung), `bulang` (gading headdress), `ampu` (gold
  shoulder ornament), `bagas` (Mandailing house vignette), `gordang` (drum),
  `calendar` (frame for the countdown date), `corner-flower`, `flower`,
  `gift`, `thanks` (house footer), `tortor` (dancing figure), plus the
  `bride` / `groom` / `couple` illustration fallbacks.
- **Motion mechanism (ported 1:1, scoped under `.adat-mandailing-root`)** —
  `inv-settle` entrance + `.inv-enter[data-delay]` on the cover; reveal system
  with IntersectionObserver (`data-seen`, staggered `--reveal-delay` every
  200 ms for up to 10 elements) and CSS scroll-timeline animations
  (`@supports (animation-timeline: view())` → `md-in`, `md-ink`, `md-edge`,
  `md-scene-in`, `md-scroll-*`, `md-turn`); ornament loops `md-sway`,
  `md-bob`/`md-float`, `md-hang`, `md-beat` (drum), `md-step` (dancer),
  `md-twinkle`; tape/draw/write effects (`md-tape`, `md-write`, `md-draw`);
  splash opening choreography (`md-open-drop/rise/pop/write`, steps
  `md-o1..o7`/`md-n1..n3`) triggered when the gate opens; story dots use
  `[data-story-dot][data-story-passed]` styling.
- **Cover gate** — static full-height gate (no opening film), whole-surface
  tap opens; body scroll locked until open; music starts on that tap.

## 2. Section order — brief order (authoritative)

The brief's order overrides the playbook §0.5 order. The reference's band
pairings/tones stay identical; only the order and the alternating band tone
of a few bands changed (both documented below).

| # | Section | data-band | Reference equivalent | Tone in our flow |
|---|---|---|---|---|
| 1 | Cover (gate) | — (`md-gate`) | `md-gate` | ivory art |
| 2 | Opening video | — | reference has no opening film → **not rendered** | — |
| 3 | Welcome | `splash` | splash band (bulang, plaque, names, date/venue card) | ivory |
| 4 | Kalimat pembuka (+ kutipan) | `quote` | quote band (framed photo + quote card) | blush |
| 5 | Mempelai | `couple` | couple band (two framed portraits + amp) | ivory |
| 6 | Event | `events` | events band (bagas + red-framed event cards) | **blush** (ref ivory) |
| 7 | Countdown | `countdown` | red band: calendar, live timer, drum, calendar button | red (ref) |
| 8 | Love story | `story` | story band: zig-zag route + alternating slap cards | ivory (ref) |
| 9 | Rundown | `rundown` | **ADDED** in the reference card language | **blush** |
| 10 | Gallery | `gallery` | gallery band: rows of 3 with arch/round tiles, lightbox; landscape photos keep natural ratio (fit contain) | **ivory** (ref blush) |
| 10b | Kutipan (moved below Galeri) | `kutipan` | reference quote band (framed photo + quote card) — moved out of Kalimat Pembuka on review | blush |
| 11 | Video | `video` | **ADDED** in the reference print-frame language; inline autoplay on view | **blush** |
| 12 | Wedding gift | `gift` | gift band: gift art, bank cards + copy, address slap card, note | ivory (ref) |
| 13 | Dress code | `dressCode` | dress band: bulang + ampu, colour swatches | blush (ref) |
| 14 | Wishes | `rsvp` | RSVP & Ucapan band → wishes card + tortor + paginated feed | **ivory** (ref blush) |
| 15 | Turut mengundang | `family` | "Keluarga Kami" band → family slap card | blush (ref) |
| 16 | Closing | `closing` | closing band: framed photo, thanks, names, hashtag, `thanks` footer | ivory (ref) |
| — | Footer | — | Aksaraa badge via `BrandFooterMark` (required) | ivory |

Tone note: the reference tones assumed its own order
(`splash ivory → quote blush → couple ivory → countdown red → events ivory →
dressCode blush → liveStream ivory → gallery blush → story ivory → family
blush → gift ivory → rsvp blush → closing ivory`). Moving bands into the
brief order puts three blush bands in a row (dressCode → wishes → family) and
two ivory bands together (couple → events). The tone is a parameter of the same
band component (same paper, card, ornaments); we alternated it
(events/gallery/wishes/rundown/video) to keep the reference's ivory↔blush
rhythm. No artwork, card or ornament was redrawn.

## 3. Per-section contract

| # | Section | Renders from | Gate + toggle | Count / variant branch | Copy source | Motion |
|---|---|---|---|---|---|---|
| 1 | Cover | `cover_photos[0]`, bride/groom nicknames, `estimated_wedding_date`/first session date, `guest_name` | always | photo absent ⇒ `couple.webp` illustration; 0 dates ⇒ date row hides | `tc.cover_kicker`, `tc.cover_guest_label`, `tc.open_button`; guest fallback `t("honoredGuest")` | `inv-settle` + `.inv-enter[data-delay 1..6]` (0.25–1.55 s); content block raised 40px (padding 44px top / 118px bottom) per review |
| 2 | Opening video | — | **omitted** (reference not opened by film) | — | — | — |
| 3 | Welcome | names, event date, `sessions[0].venue`, city derived from `sessions[0].address` | always (part of the opened invitation) | missing venue/city each hide cleanly | `tc.cover_kicker`; plaque + date/venue from profile | splash `md-float` + `md-open-drop/rise/write/pop` choreography on open + `md-sway` spray |
| 4 | Kalimat pembuka | `opening_title`, `opening_description` | `hasOpening` = any copy | empty ⇒ section hidden | profile columns | `md-card` reveal + corner flowers (`md-flower`) |
| 5 | Mempelai | `bride_*` / `groom_*` names, parents, Instagram, photos | always when any name/photo exists | photo absent ⇒ `bride.webp`/`groom.webp` illustration figure; 1 portrait still shows the `&` row; IG hides when empty | profile columns; `tc.mempelai_title`, `tc.mempelai_intro` | `md-print` left/right + `md-amp`; figure `md-figure` sway |
| 6 | Event | `sessions[]` (name, date, time, venue, address, maps_url) | always; hides when no sessions | 1 event ⇒ one centred card, no stretched pair; missing time/maps hides row/button | profile `sessions`; `tc.events_title`, `tc.maps_label` | `md-head` write/draw + alternating `md-card` left/right; floating corner flowers |
| 7 | Countdown | `estimated_wedding_date` or first session date; `calendar.webp` | hides when no date | date passed ⇒ `overText` replaces the 4 cells; live timer ticks 1 s, SSR shows `–` | profile date; `tc.countdown_kicker/title/days/hours/minutes/seconds/save_date_note/save_date_label` | red band `md-print` corners + `md-ink` calendar + `md-cell` 3D turn + `md-drum` beat + hanging umbrella |
| 8 | Love story | `stories[]` (title, description, image_url, optional year) | `feature_gates.story !== false` **and** `story_visible !== false`; empty ⇒ hidden | row 1 photo left / row 2 right; text-only row keeps full width; pill = `year` (YYYY-MM formatted to month-year, else as typed) else `01…` | profile stories; `tc.love_story_title` | reference route: dotted gold step path (`stroke-dasharray: 2 6`), red ink drawn progressively from viewport centre while scrolling, flower tip rides the ink via `getPointAtLength`, diamonds get `data-story-passed` once ink passes; `.md-print`/`.md-slap` reveals |
| 9 | Rundown | `rundown[]` (time, description) | `rundown_visible !== false`; empty ⇒ hidden | any number of rows, dashed separators between | profile rundown; `tc.rundown_title` | `md-card` + tape + per-row reveal stagger |
| 10 | Gallery | `gallery_photos[]` | empty ⇒ hidden | rows of 3: 1 remaining ⇒ centred 56% tile; 2 remaining ⇒ 48% pair; last row of 1 ⇒ one full print; **landscape photo (naturalWidth > naturalHeight) ⇒ natural aspect ratio + `object-fit: contain` on its print/tile (rounded tile instead of arch) so it is never cropped**; lightbox handles 1 photo (no arrows) | profile gallery; `tc.gallery_title`, `tc.gallery_intro`; hashtag from `display_name` | `md-print`/`md-tile` reveals (perspective turn), flower corner sway; lightbox Esc/←/→ |
| 10b | Kutipan | `quote_text`, `quote_source`, `cover_photos[1]` (fallback gallery[0]) | `hasKutipan` = quote text or source | no quote copy ⇒ hidden; photo absent ⇒ tighter card padding | profile columns | `md-print`/`md-card` reveal + corner flowers (`md-flower`) |
| 11 | Video | `video_url` (YouTube/Vimeo embed or direct file) | `feature_gates.video !== false` **and** `video_section_visible !== false` **and** URL non-empty | YouTube ⇒ shared `AutoplayYouTube` (poster until mounted); direct file ⇒ `<video controls muted loop playsInline>` with quote/cover poster; other embed ⇒ lazy iframe after in view | profile `video_url`; `tc.video_title`, `tc.video_intro` | inline autoplay muted when the frame enters the viewport, pause when it leaves (`playOnView` for YouTube, IntersectionObserver 0.35 for file/embed); no click-to-open modal |
| 12 | Wedding gift | `gift_accounts[]`, `gift_address`, `gift_address_name` | `gift_section_visible !== false`; address additionally needs `feature_gates.gift_address !== false`; empty ⇒ hidden | accounts only ⇒ no address card; address only ⇒ no account cards; any count of accounts | profile columns; `tc.gift_intro_title`, `tc.gift_intro_description`, `tc.gift_address_title`, `tc.copy_account_button`, `tc.copy_address_button`, `tc.gift_note` | `md-ink` gift art + alternating `md-card` reveals; account number button and Kirim Hadiah address button both copy via `copyPlainText`, label flips to `t("copied")` 2.2 s |
| 13 | Dress code | `dresscode.title/description/colors[]` | `dresscode_visible !== false` and (title/description/colors non-empty) | 0 colors ⇒ no swatch card; colours accept `{hex}` objects or string hex | profile dresscode (falls back to `tc.dresscode_title`, `tc.dresscode_intro`) | `md-pair` bulang + ampu floats; `md-swatches` slide-in |
| 14 | Wishes | `/api/wishes` approved feed; name + message form | `wish_section_visible !== false` (always when data absent) | demo id ⇒ 12 sample wishes, no POST; 0 wishes ⇒ empty copy; 10/page with prev/next; 409 ⇒ already-sent feedback | `tc.wishes_title/intro/name_label/name_placeholder/message_label/message_placeholder/submit/empty/prev/next/loading`; `wishNameState` name prefill/lock | `Wishes.tsx`: `md-card` tape, `md-dance` tortor, `md-slap` feed cards, reveal observer |
| 15 | Turut mengundang | `inviting_families[]` | `feature_gates.inviting_families !== false` **and** `inviting_families_visible !== false`; empty ⇒ hidden | any number of families, gold diamond separator between | profile `inviting_families`; `tc.inviting_title` | `md-slap` card + tape + reveal |
| 16 | Closing | `cover_photos[2]` (fallback gallery last, else `couple.webp`), names, hashtag, event date, `tc.closing_message`, `thanks.webp` | always (default message when empty) | no photo ⇒ `couple.webp` figure; no hashtag/date ⇒ lines hide | profile columns; `tc.closing_title`, `tc.closing_message`; `footerCredit` (organizer brand aware), `t("allRightsReserved")` | `md-print` reveal, `md-draw` divider, `md-foot` circle-reveal thanks, hanging umbrella |
| — | Dock | `InvitationOverlay` | `!preview_mode && !template_demo && opened && lightbox===null && !videoOpen && (guest_id || flexible guest_slug) && wedding_profile_id` | anchor `center` (music button is bottom-right); QR only by `qr_code_book` gate | overlay component | overlay transition |
| — | Viewer | gallery photos (lightbox only) | only while lightbox open | 1 photo ⇒ no arrows; closed on Esc/backdrop | aria `t("photoViewer"|"close"|"previousPhoto"|"nextPhoto")` | fixed overlay |

## 4. Deliberate deviations (approved in plan)

1. **Livestream omitted** — the reference has a `liveStream` band, which is
   outside the brief's 16-section list. The owner chose "Omit, 16 section
   saja"; `TEMPLATE_CONFIGS.content.sections.livestream = false` so the editor
   and ops console hide the live-stream accordion. The stored `livestream`
   column is untouched.
2. **Opening video omitted** — the reference does not open with a film, and
   the brief allows the opening video only when the design opens with one. The
   single `video_url` is rendered once, in section 11 (Video).
3. **Section order** — follows the brief, not the reference/playbook order;
   band pairings kept (see §2).
4. **Band tone alternation** — four existing bands swap ivory↔blush to keep
   the reference's paper rhythm after reordering (see §2 note).
5. **Kutipan is its own band below Galeri** — review on 31 Dec 2026 asked to
   move the quote below the gallery. `quote_text`/`quote_source` + the Kutipan
   cover photo now render in a `kutipan` band immediately after Gallery (before
   Video); Kalimat Pembuka (#4) keeps only `opening_title`/`opening_description`.
6. **Cover slots are semantic** — 4 slots: `Sampul` (`cover_photos[0]`),
   `Kutipan` (`cover_photos[1]`, transparent frame following the uploaded
   natural aspect ratio), `Closing` (`cover_photos[2]`), `Simpan Tanggal`
   (`cover_photos[3]`, added on review 2 Jan 2027 for the countdown print).
   Fallbacks: quote → `gallery[0]`, countdown → `Simpan Tanggal` →
   quote/cover/gallery[0], closing → `gallery[last]` → `couple.webp`.
   Quote and countdown photos render whole (`object-fit: contain`) at their
   uploaded ratio instead of being cropped to 1:1 / 4:5.
7. **RSVP is the shared dock only** — the reference's inline RSVP form
   (attendance, phone, pax) is replaced by the shared `InvitationOverlay`
   (rendered by the template, suppressed in `preview_mode`/`template_demo`).
   The wishes half is `Wishes.tsx` with pagination (10/page).
8. **Music — same track + player as the reference** — the reference track
   (`Dua Sejoli Sipaingot Pernikahan`, 409 s, 192 kbps, 9.8 MB, with 7.25 s of
   leading silence that the reference's `startAt: 7` skips) is vendored
   locally as `/templates/adat-mandailing/music.m4a` (leading silence trimmed,
   27 kbps AAC mono, 402 s, 1.41 MB — gateway/repo size budget). The template
   default uses that track whenever the profile has no own track (or passes
   the platform fallback `ASSETS.defaultMusic`); a couple's own `track_url`
   still wins. Player matches the reference: sticky top-right 40px dark circle
   (`rgba(0,0,0,.45)`), 3 animated equalizer bars while playing, music-note SVG
   when paused, aria Putar/Jeda musik, `loop`, starts on the open tap with
   `preload="metadata" data-warm-audio` (Aksaraa performance invariant).
   The RSVP dock uses `anchor="bottom"` since the music button is top-right.
9. **Reference data never shipped** — names, parents, venues, addresses,
   stories, gallery photos, bank accounts, phone numbers and quotes in the
   reference payload are replaced by `profile` fields; demo uses Aksaraa's
   owner-supplied Mandailing couple content (Fikri & Diana) and photos.
10. **Reference chrome removed** — no UndangYuk footer/theme switcher/preview
    shell; footer is the Aksaraa badge (`BrandFooterMark`). A tiny baked-in
    "© UndangYuk.id" watermark exists in the supplied artwork
    (`plaque.webp`, `bride/groom/couple.webp`, `thanks.webp`) — the assets were
    vendored byte-for-byte per the owner's "vendor apa adanya" decision; see §6.
11. **Fonts self-hosted** — Baloo 2 / Nunito Sans / Roboto Mono are OFL Google
    Fonts; no request to the reference host.
12. **`is_active = true` in the migration** — staging needs the row selectable
    so the couple test can use it; `olan` shipped `false` until the owner
    opened it. Publishing to production is the owner's release decision.
13. **Cover block raised 40px** — review asked for the gate content to sit
    ~40px higher/centred; the inner padding is now `44px 24px 118px` (was
    `84px 24px 78px`). Total height is unchanged (no clipping at 390×844).
14. **Video autoplays inline on view** — review asked for the film to start by
    itself once its frame is visible; the click-to-open modal was removed.
    YouTube uses the shared `AutoplayYouTube` with `controls autoplay
    playOnView` (muted, starts on enter, pauses on leave); direct uploads play
    and pause on the same intersection; other embeds mount when visible.
15. **Love story route matches the reference** — dotted gold base line
    (`stroke-dasharray: 2 6`), red ink progressively drawn from the viewport
    centre while scrolling, flower tip on `getPointAtLength`, and
    `data-story-passed` diamonds (solid red + gold border + scale 1.2); the
    milestone pill also formats `YYYY-MM` to month-year (e.g. `FEBRUARY 2024`)
    like the reference's `storyWhen`.

## 5. Files touched

- `src/components/templates/adat-mandailing/{index.tsx, Wishes.tsx, styles.ts, assets.ts, adat-mandailing.css}`
- `public/templates/adat-mandailing/*` (23 reference ornaments + `music.m4a` + `photos/*` 8 preview photos + `thumbnail.webp`)
- `public/fonts/{manifest.json,baloo2-600.woff2,nunitosans-400/500/600/700/800.woff2,robotomono-400/500/700.woff2}`
- `src/app/fonts.css` (regenerated), `scripts/fetch-fonts.js`, `scripts/gen-font-css.js`
- `src/components/templates/index.ts` (import + `TEMPLATE_MAP` + `TEMPLATE_CONFIGS`)
- `src/components/templates/demoProps.ts` (`DEMO_PROPS_BY_CODE["adat-mandailing"]`)
- `src/lib/templateExtras.ts` (43 `adat-mandailing` extras, bilingual, own block)
- `src/lib/templateExtraDefaults.ts` (regenerated)
- `src/app/templates/[code]/preview/page.tsx` (`keepDemoIds` + `#F3E7D1` host)
- `supabase/migrations/20261230000000_adat_mandailing.sql`
- `docs/REA_ADAT_MANDAILING.md`

## 6. Asset audit & licensing

| Asset | Bytes | Role |
|---|---:|---|
| `cover-top.webp` | 46 560 | cover/welcome top ulos border |
| `cover-foot.webp` | 116 570 | cover bottom band |
| `paper.webp` | 12 810 | tiled paper texture |
| `red-band.webp` | 110 248 | countdown border-image |
| `frame-strip.webp` | 23 334 | strip under framed photos |
| `bulang.webp` | 100 008 | welcome / dresscode headdress |
| `ampu.webp` | 39 644 | dresscode shoulder ornament |
| `bagas.webp` | 96 512 | events house vignette |
| `betel-spray.webp` | 40 246 | corner spray |
| `gordang.webp` | 56 838 | countdown drum |
| `plaque.webp` | 12 330 | cover kicker cartouche |
| `calendar.webp` | 102 504 | countdown date frame |
| `corner-flower.webp` | 12 232 | card corner flower |
| `flower.webp` | 7 464 | story route tip |
| `gift.webp` | 63 244 | gift illustration |
| `songket-tab.webp` | 18 942 | tape |
| `betel-divider.webp` | 18 066 | sirih divider |
| `thanks.webp` | 60 594 | closing house footer |
| `umbrella.webp` | 27 766 | hanging payung |
| `tortor.webp` | 52 912 | dancing figure |
| `bride.webp` | 38 522 | bride illustration fallback |
| `groom.webp` | 34 362 | groom illustration fallback |
| `couple.webp` | 85 646 | couple illustration fallback |
| `thumbnail.webp` | 46 486 | 390×824 gallery card (rendered from our own demo gate) |

Total art: 1 177 354 B + thumbnail 46 486 B ≈ **1.22 MB** (webp only; no
video, no MP3). All 23 reference ornaments were vendored byte-for-byte from
`https://undangyuk.id/templates/mandailing/*.webp`; the owner confirmed the
asset permission for this port. Tiny provider watermarks baked into the
artwork are noted above; they are intentionally not retouched (no redraw).
No reference couple data, gallery photos, MP3 or platform branding is shipped.

## 7. Verification evidence (staging — wedding-stg.aksaraa.com)

Migration `20261230000000_adat_mandailing` was applied to staging (`jclolnjkjhyjilvymagr`)
via the Supabase Management API (owner-authorised token; row `web_templates.code='adat-mandailing'`
present, `schema_migrations` version recorded, `public /api/web-templates` lists it —
58 templates). Staging deploy run `52705690861` (commit `f3cba36`, PR #24 code +
PR #25 artwork/fonts) succeeded; follow-up no-JS/SSR fix PR #27 deployed in run
`52708903047` (commit `097788d`).

Staging test couple created for this session: `fikri-diana`
(profile `8d71725b-2197-4336-803d-7d4308decd2a`, Fikri & Diana, language `id`,
package `dgb_pro` so all gates + QR are on, sample Aksaraa photos/copy, guest
`Budi & Ani` via `?to=`). Existing staging profiles had no fikri/diana, so the
couple was seeded from Aksaraa's own sample data (never reference data).

### Automated render QA (Chrome headless via CDP, 390×844 and 1440×900)

| Check | Result |
|---|---|
| Preview `/templates/adat-mandailing/preview` | 200; cover, open gate, body renders |
| Real couple `/w/fikri-diana?to=Budi%20%26%20Ani` | 200; guest name "Budi & Ani"; dock RSVP appears (`Konfirmasi Kehadiran`); audio plays on open |
| Editor preview `/preview/<id>` | 200 (preview_mode; dock suppressed) |
| Section order (after open) | `welcome → opening → couple → events → countdown → story → rundown → gallery → video → gift → dresscode → wishes → inviting → closing` (+ cover = 15 rendered sections; #2 opening video intentionally omitted, see §4) |
| Horizontal overflow | `scrollWidth === innerWidth` at 390 (390) and 1440 (1440); no overflow on any state tested |
| Gate scroll lock | `body overflow hidden` before open, released (`visible`) after open; `.is-locked` removed |
| Fonts | Baloo 2 600, Nunito Sans 400/700/800 loaded from `/fonts/*.woff2` |
| Images | 95 images on demo, all `naturalWidth > 0` (0 broken); footer logo loaded |
| Reveals | 79 `[data-reveal]` targets, 0 unseen after full scroll; story route drawn (`stroke-dashoffset: 0`) |
| Countdown | live cells populated (e.g. `170 DAYS / 09 HOURS / 05 MINUTES / 00 SECONDS`), date card day/date/month locale-correct |
| Lightbox | opens from gallery (`1 / 7`), photo loaded, 2 nav buttons, closes on `Escape` |
| Video modal | opens YouTube embed (`youtube.com/embed/-ARVwU58l7A?...`), closes via close button/backdrop |
| Gift copy | `copyPlainText` writes plain `7297648165` to clipboard (verified with clipboardReadWrite permission + focus); label flips to `Copied` |
| Wishes demo | 12 sample wishes, 10 cards page 1, pager `1 / 2`, submit disabled while empty, demo submit shows preview notice (no POST) |
| Wishes real couple | name prefilled `Budi & Ani` editable (flexible link); POST creates pending wish, feedback shown; approved wish renders in GET `/api/wishes?status=approved`; duplicate POST returns 409 handled as already-sent |
| Console / network | 0 exceptions, 0 console errors, 0 failed requests, 0 HTTP 4xx/5xx on demo and real couple (mobile + desktop) |
| No-JS / reduced-motion | SSR HTML contains the full body (`Warmest Greetings`, all headings) because the body is not gated behind client state. Real no-JS run (`Emulation.setScriptExecutionDisabled`): `(scripting: none)` matches, body/html overflow `visible` (scrollable past the cover), **79/79** reveal targets at opacity 1, body copy readable. `prefers-reduced-motion: reduce`: all 79 reveals visible immediately, ornament animations `none`. With JS enabled the cover still locks scroll (`body overflow hidden`), gate unmounts on open and releases lock (`visible`) |

### State matrix (staging couple `fikri-diana`, 390×844, CDP)

| State | Observed |
|---|---|
| All gates on (dgb_pro, all toggles on, id) | 14 DOM sections + cover, all copy Indonesian; 2 event cards, 2 gift accounts + 1 address card, 6 gallery buttons; 0 console errors |
| Language `en` | Cover `THE WEDDING OF / DEAR, / Open Invitation`; headings `Our Beloved Couple`, `The Celebration`, `Until the Big Day`, `Our Story`, `Order of Events`, `Gallery of Memories`, `Our Footage`, `Wedding Gift`, `Wishes & Prayers`, `Our Family`, `Thank You`; couple-typed `Salam Hangat` / `Busana Acara` / verse stay as typed (never translated) |
| All gates off (`package_type=essential`: story/video/gift_address/inviting) | `story`, `video`, `inviting` sections absent; gift shows 2 account cards and **0** address card; no empty shells; no overflow |
| All toggles off (`story/inviting/gift/video/rundown/dresscode/wishes`) | Sections collapse to `welcome, opening, couple, events, countdown, gallery, closing`; no empty headings |
| 1 event, 0 stories, 1 gallery photo, address-only gift | `events` renders 1 centred card; `story` absent; gallery renders 1 full print (1 button); gift renders address card only (0 account cards); no overflow |
| Restored full data | 14 DOM sections + cover again; accounts 2 / address 1 / events 2 / gallery 6; 0 errors |

### Not run (team-device limits)

`node scripts/scan-template-language.mjs --strict` needs the staging Supabase
**service-role** key (to temporarily switch `selected_template_id` for every
template), which this team device does not hold. Bilingual output for this
template was instead verified in the browser at both languages by switching
`wedding_profiles.language` for the staging test profile and reading the
rendered invitation (see state matrix above): every chrome/heading string is
in the active language, and only couple-typed content keeps its typed
language. Production was not touched, deployed, or data-changed in this
session.

## 8. Review revision — 31 Dec 2026

PR #40 (`fix(adat-mandailing): cover center, story route, autoplay video`,
merged `28419a70`) addressed three review notes; staging deploy run
`52914395807` (commit `28419a7`) succeeded and was re-tested with Chrome
headless (390×844) on the demo preview and the `fikri-diana` couple link:

- **Cover centred:** inner padding 84/78 → **44/118**; content moved up 40px
  (inner box 38..806 in an 844 viewport, button 638..688, no scroll/clipping,
  `overflowX` false).
- **Love story:** base route computed `stroke: rgb(200,150,47)` with dotted
  `stroke-dasharray: 2 6`; red ink offset progressed with scroll
  `1538.99 → 655.18 → 0`; flower tip transform followed the ink
  (`translate(335 65) → translate(23 650) → translate(335 1007)`); passed
  diamonds `1 → 2 → 3`; EN pills render `FEBRUARY 2024 / SEPTEMBER 2025 /
  AUGUST 2026` (ID couple data updated to `2024-02 / 2025-09 / 2026-08` so the
  couple link shows `FEBRUARI 2024` etc.).
- **Video:** frame mounts inline when scrolled into view; YouTube iframe
  `315×200`, `opacity: 1`, src `youtube.com/embed/-ARVwU58l7A?...autoplay=0&
  mute=1&loop=1&controls=1...` (IFrame API playOnView); screenshot shows the
  player playing (pause icon + red progress bar). Real couple `/w/fikri-diana`
  also mounts the iframe. No console errors, no failed requests, section
  order and all other sections unchanged, no horizontal overflow.

## 9. Review revision 2 — 31 Dec 2026

PRs #42 (`quote below gallery, landscape fit, single-line titles`), #43
(`reference music player and track default`) and #44 (`vendor reference music
track`) merged; staging deploy run `52920549619` (commit `ceb576e`) succeeded
and was re-tested with Chrome headless at 390×844 on the demo preview and the
`fikri-diana` couple link:

- **Kutipan below Galeri:** section order is now
  `welcome → opening → couple → events → countdown → story → rundown → gallery
  → quote → video → gift → dresscode → wishes → inviting → closing` (+ cover);
  opening band no longer contains the verse (`openingHasVerse: false`), quote
  band contains `quote_text` + `QS. Ar-Rum: 21` (`quoteHasVerse: true`) and
  sits immediately after gallery (verified on demo and real couple).
- **Landscape gallery uncropped:** gallery photos are 1536×1024 (3:2). After
  natural-size probe, every gallery photo renders with
  `object-fit: contain`, box ratio **1.47** vs natural **1.50** (photo print
  268 wide + rounded tiles; no arch clip on landscape); portrait/square keep
  the original reference treatment (4:5 / 1:1 cover). Screenshot QA confirms
  the whole 3:2 photo is visible inside the red frame and rounded tiles.
- **Single-line headings:** new `FitLine` auto-fits the font size to keep one
  line. Verified all section `h2` have `lines: 1` on demo EN and real couple
  ID: `Mempelai Berbahagia` (38→35px), `Menuju Hari Bahagia` (38→34px), all
  others unchanged 36–38px; mempelai short/full names also 1 line. Long intro
  paragraph and parent lines remain normal wrapping copy.
- **Music reference match:** vendored `public/templates/adat-mandailing/music.m4a`
  (`audio/mp4`, 1,414,034 B, 402 s, 27 kbps AAC mono, leading 7.25 s silence
  trimmed = reference `startAt: 7`). Demo and real couple both load
  `/templates/adat-mandailing/music.m4a`, `loop: true`, `preload: metadata`,
  autoplay on the open tap (`paused: false`, `currentTime` advances,
  duration 402 s). Button is a sticky top-right 40×40 dark circle
  (`rgba(0,0,0,.45)`, radius 999px) at `[338,12]`, with 3 `.am-eq` bars while
  playing; clicking pauses (`paused: true`, equalizer removed, music-note SVG,
  aria `Play music`), clicking again resumes (`paused: false`, 3 bars, aria
  `Pause music`). After full scroll the button stays pinned at `y: 12`.
  RSVP dock now sits at the bottom (`y: 772` of 844). No console errors, no
  failed requests, no horizontal overflow.

## 10. Review revision 3 — 2 Jan 2027

PRs #49 (`preview photos and thumbnail`), #50 (`countdown photo slot, quote
framing, gift copy`) merged; staging deploy run `53249447350` (commit
`df6e6ac`) succeeded and was re-tested with Chrome headless at 390×844 on the
demo preview and the `fikri-diana` couple link:

- **Simpan Tanggal photo slot:** `content.cover_slots = 4` with labels
  `Sampul · Kutipan · Closing · Simpan Tanggal`; the countdown print reads
  `cover_photos[3]` (fallback quote → cover → `gallery[0]`). Demo and real
  couple render `photo-portrait-02.webp` in the countdown print at its uploaded
  ratio (natural 0.80, box 0.81, `object-fit: contain`).
- **Opening title single line + padding:** opening title (`Warmest Greetings` /
  `Salam Hangat`) uses `FitLine` (`white-space: nowrap`, measured 1 line at
  28px) inside a wrapper with horizontal padding (now 5px, see §11).
- **Kutipan photo follows the uploaded size:** the quote print now uses the
  natural aspect ratio of the uploaded photo instead of a 1:1 crop. Demo and
  real couple show the 16:9 landscape photo (`1280×720`, natural 1.78, box
  1.71, `object-fit: contain`) whole inside the red print frame.
- **Gift address copy button:** the Kirim Hadiah address card has a
  `Salin Alamat` / `Copy Address` pill (new bilingual extra
  `copy_address_button`; defaults regenerated) that copies plain text via
  `copyPlainText`. Verified click: label flips to `Copied` and clipboard reads
  `Jl. Gatot Subroto No. 59A, Kuningan Timur, Setiabudi, Jakarta Selatan 12950`
  (real couple: Salin Alamat on the Mandailing address card).
- **New template preview photos:** the 8 attached Mandailing photos are
  converted to webp (`public/templates/adat-mandailing/photos/photo-*.webp`,
  1.34 MB total) and wired into the demo: 4 cover slots, groom/bride, 3 story
  photos, 8 gallery photos; `thumbnail.webp` regenerated from the new cover.
  Demo and real couple show all 8 new photos (0 broken images, 0 console errors,
  0 failed requests, no horizontal overflow); thumbnail and photo URLs answer
  200 `image/webp`.

## 11. Opening title follow-up — 2 Jan 2027

PRs #52 (`wrap long opening titles`), #53 (`shrink long opening titles to a
readable floor`) and #54 (`opening title padding 5px`) merged; staging deploy
run `53252665427` (commit `0827c6c`) succeeded and was verified on the
`fikri-diana` couple link:

- The opening title now shrinks automatically to stay one line, with a readable
  floor of half the base size (14px for the 28px opening title; min 12px), and
  wraps with `overflow-wrap: anywhere` + `text-wrap: balance` only when even
  that floor cannot fit on one line — never overflowing left.
- Horizontal padding of the title wrapper is 5px left/right (was 10px).
- Verified at 390×844: `Salam Hangat` renders 28px, 1 line; medium
  `Salam Sejahtera untuk Kita Semua` shrinks to 18px, 1 line; long
  `Salam Sejahtera dan Selamat Datang di Hari Pernikahan Fikri dan Diana`
  shrinks to the 14px floor and wraps to 2 centred lines. Padding computes
  `5px / 5px`, title box stays inside its wrapper (63–327 of a 336px card),
  0 console errors, no horizontal overflow. Test title restored afterwards.

## 12. Production release — 2 Jan 2027

Owner requested prod deployment after staging review. Staging review verified
main `0827c6c` (build `TUPmKKbqTiHG_ZGwQrJuj`) with Chrome headless at 390×844
and 1440×900 on the demo preview and the `fikri-diana` couple link; the stale
staging thumbnail edge cache was purged so the regenerated 53,852 B cover is
served. Product commits (17 adat-mandailing commits) plus the
`src/lib/brandContact.ts` dependency (file-only from main `0c462260`/`a4f554c2`)
were cherry-picked onto `prod` (`a419187c` → `a5becd36`); no Moonlight Sapphire
or other main-only work was included. Prod-branch rehearsal on staging run
`53261193826` succeeded (build `_FITcBNjBkeLqMVPoohjZ`, smoke 56 templates OK)
and was verified on main (`7b1c7cab`). Migration
`20261230000000_adat_mandailing` was applied to prod DB via the Supabase
Management API and verified (template row active + `schema_migrations` row).
Prod deploy run `53264970692` owner-approved + success (build
`9CLuMV-qIiYksLd_jMXXs`, health/env prod @ `a5becd3`, smoke 56 templates OK,
ledger `deployed` `3fae4243`). Because the prod GitHub environment
`PROD_DB_PASSWORD` secret was unset at dispatch time, a temporary
owner-approved schema-gate bypass commit (`a3f301c1`) was used for this
dispatch and reverted immediately after (`e2c95ab2`). Follow-up the same day:
owner supplied a Supabase token with `database_config_write`, prod DB password
was rotated via Management API and verified through the pooler (all 204 prod
migrations applied), `PROD_DB_PASSWORD` was set on the `prod` GitHub
environment, and prod dry-run run `53267342146` confirmed the real
`schema check (prod)` now runs and passes. Live prod preview verified at 390×844 and 1440×900: 15 bands in brief
order, 97/97 images loaded, opening title 28px 1 line padding 5px,
countdown/quote photos `object-fit: contain`, 8 gallery photos, thumbnail
53,852 B, 0 console errors; `/templates` lists Mandailing Memories and not
Moonlight Sapphire.
