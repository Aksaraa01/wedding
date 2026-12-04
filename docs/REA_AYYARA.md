# REA — Ayyara (`exclusive-ayyara`, Katsudoto)

Reference: <https://jhonnyjanny.katsudoto.id/> (Katsudoto theme
`exclusive-ayyara`, body class `ayyara original`).

Ayyara is the two-pane "Netflix poster" invitation: a fixed black-and-white
cover pane on the left (61% desktop) and a narrow black scroll column on the
right (39%). The right column opens on a **four-band cover** (green / red /
yellow / blue) multiplied over the couple's photo, then poster-size condensed
type, red-on-black countdown cards, a split-red gallery, black-framed photos,
white account cards inside a red gift panel, and a record-player music button.
On mobile the panes collapse into one full-screen gate → cover → long scroll.

---

## 1. What was ported

### Structure (rendered order)

| # | Section | Reference class | Notes |
|---|---|---|---|
| 1 | Cover | `top-cover` (mobile gate) + `cover cover-wrapper` (right pane cover) | The reference has both; the gate is hidden on desktop. |
| 2 | Opening film | — | The reference opens on a still cover, so the couple's film lives in section 12 only (same deviation as Noir). |
| 3 | Welcome | new `.welcome-wrap` | Built in the reference's language: red condensed heading, white names, four-band rule, date, guest card. |
| 4 | Opening words | same `.welcome-wrap` | `opening_title` + `opening_description` share the welcome surface (§0.5 allows 3+4 on one surface). |
| 5 | Mempelai | `couple-wrap` | Two portraits, names, parents, Instagram; the `&` separator is the reference's huge ghost glyph. |
| 6 | Love story | `love-story-wrap` | Numbered chapters with photo + title + caption, stacked (no carousel in the reference). |
| 7 | Event | `agenda-wrap` | Date card + activity icons + venue/address/maps. Sessions on the same day share one date card; a different venue gets its own detail block. |
| 8 | Countdown | `save-date-wrap` | 2×2 red cards with alternating shades + Add to Calendar. |
| 9 | Turut mengundang | new `.inviting-wrap` | Same rules as the reference's quote/rundown blocks: red heading, four-band rule, outlined name cards. |
| 10 | Rundown | `rundown-container` | Dashed line + red dots, exactly the reference's timeline. |
| 11 | Gallery | `photo-wrap` | Split red band (60/40 gradient) and black-framed photos; tap opens an in-template lightbox. |
| 12 | Video | `video-gallery photo-wrap` | "Our Footage" — YouTube poster + in-place player. |
| — | Live streaming | `live-streaming` | Reference-only section, kept because `wedding_profiles.livestream` already feeds it and the reference pairs it with the footage band. See §5. |
| 13 | Wedding gift | `wedding-gift-wrap` | Red panel, white account card (dropdown for multiple accounts), address card, copy buttons. The reference's transfer-upload form is not ported (no API/schema). |
| 14 | Dress code | new `.dresscode-wrap` | Reference palette: red heading, four-band rule, circular colour swatches. |
| 15 | Wishes | `wedding-wish-wrap` + shared dock | White inputs, red Send, bare name/date/message feed, Show More Comments. |
| 16 | Closing | `quote-wrap` + `notes-container` + `footnote-wrap` + `footer` | Quote, Thank You note, invitation line + names + date + hashtag, then the Aksaraa brand band. |

The reference order is cover → couple → love story → save the date → event →
rundown → gallery → video → live → gift → wishes → quote → notes → footnote.
The contract requires Turut Mengundang and Dress Code, so they are inserted
after the countdown and after the gift respectively. The countdown → event
pairing is kept from the reference (contract lists Event then Countdown; the
reference's pair is deliberate and preserved).

### Palette and type

- `--background-primary` `#141414`
- `--background-secondary` `#971113` (countdown cards, gift panel, footer)
- `--background-tertiary` `#b50005` (alternate countdown shade, gallery split)
- `--text-primary` `#ec1d23` (display headings, activity icons)
- `--text-secondary` `#ffffff`, `--text-tertiary` `#ededed`
- display: **PT Sans Narrow 700**, uppercase; body: **Red Hat Display 500**
- heading size: `calc(12vw + 1.152px)` under 560px, 56px at 560–960px and
  desktop; body: `calc(4vw + .384px)`, 20px / 18px.

Both faces are vendored Google Fonts (SIL OFL) in `public/fonts` and declared
in `src/app/fonts.css`. The reference's unused `Impact` @font-face was not
copied.

### The four-band cover

The reference ships `coverNetflix.png` — four opaque colour bars blended with
`mix-blend-mode: multiply`. Per the brief, the bands are **part of the
template**, not an image: `.cover-bars` renders four equal `flex: 1` bands
(green `#38914f`, red `#ae3118`, yellow `#d79f0d`, blue `#5082a4`) at 90%
opacity over the photo, with the cover copy above them. The same four colours
are reused as a small divider rule (`.ayyara-bars`) in welcome / inviting /
dress code.

### Assets vendored

| Asset | Use |
|---|---|
| `public/templates/ayyara/event-rings.svg` | Akad/ceremony icon (reference path data, recoloured `#ec1d23`) |
| `public/templates/ayyara/event-wine.svg` | Reception icon (reference path data, recoloured) |
| `public/templates/ayyara/music.png` | Record-player music button (decorative, not licensed media) |
| `public/templates/ayyara/aksaraa-logo.jpg` | Aksaraa brand badge (same local copy used by other templates) |

No reference couple photo, bank logo, platform logo or track is shipped. Demo
content is the Sandhya/`DE` sample couple; the cover uses `cover-3.webp`
(couple centred under the spotlight) so the 39% crop keeps both faces in the
middle.

---

## 2. Section contract

| # | Section | Renders from | Gate + toggle | Count / variant branch | Copy source | Motion |
|---|---|---|---|---|---|---|
| 1 | Cover | `cover_photos[0]` | always | 0 → shared default; 1 → cover | `tc.cover_kicker`, `tc.cover_guest_label`, `tc.open_button` | AOS fade/zoom on gate + cover; bars are static |
| 3 | Welcome | names, date, guest | always | opening title/description optional | `tc.mempelai_title`, `tc.welcome_note` | fade-up, 0-120ms |
| 4 | Opening | `opening_title`, `opening_description` | always | either can be empty | profile fields | fade-up |
| 5 | Mempelai | names, parents, Instagram, portraits | `person_photos !== false` (spec true) | 1 portrait → default image for the other | `tc.mempelai_title`, `tc.mempelai_intro`, `sonOf`/`daughterOf` | zoom-in portraits, fade-up copy |
| 6 | Love story | `stories[]` | `gates.story` **and** `story_visible !== false` | 1 story → single chapter, no nav | `tc.love_story_title`; story fields | fade-right number, fade-up card |
| 7 | Event | `sessions[]` | always | 0 → hidden; 1 → one activity; many same-day → one date card, many activities; different venue → extra detail block | `tc.agenda_title`, `tc.events_intro`, `tc.maps_label` | zoom-out date card, fade-up rows |
| 8 | Countdown | `estimated_wedding_date` / first session | always when a date exists | always 4 cells, 2×2 | `tc.countdown_title`, `tc.countdown_*`, `tc.calendar_button` | fade-up |
| 9 | Inviting | `inviting_families[]` | `gates.inviting_families` **and** `inviting_families_visible !== false` | 0 → hidden | `tc.inviting_title`, `tc.inviting_intro` | zoom-in heading, fade-up list |
| 10 | Rundown | `rundown[]` | `rundown_visible !== false` | 0 → hidden; n rows | `tc.rundown_title`, row fields | none (reference has none) |
| 11 | Gallery | `gallery_photos[]` | data only | 0 → hidden; 1 → one frame; n → stacked frames + lightbox | `tc.gallery_title`, `tc.gallery_intro` | zoom-in frames |
| 12 | Video | `video_url` | `gates.video` **and** `video_section_visible !== false` | direct file → `<video>`; YouTube → `AutoplayYouTube`; no URL → hidden | `tc.video_title`, `tc.video_caption` | zoom-in poster |
| — | Live | `livestream.url` | `livestream_visible !== false` | no URL → hidden; YouTube → thumbnail; otherwise button only | `livestream.title/description/buttonLabel` | zoom-in heading |
| 13 | Gift | `gift_accounts[]`, `gift_address*` | `gift_section_visible !== false`; address also `gates.gift_address` | accounts only → account card; address only → address card; none → hidden; >1 account → select | `tc.gift_section_title`, `tc.gift_intro_*`, copy labels/toasts | zoom-in heading |
| 14 | Dress code | `dresscode` | `dresscode_visible !== false` | colours and/or text; empty → hidden | `tc.dresscode_title`, `tc.dresscode_intro` | zoom-in heading, fade-up intro |
| 15 | Wishes | wishes API | always | 0 → empty message; 10/page | `tc.wishes_*`, `t()` dictionary | fade-up heading |
| 16 | Closing | `tc.closing_title/message/brand`, quote | always | quote hides when empty | `tc.closing_*`, `quote_text/source` | fade-up |
| — | Brand footer | fixed | always | — | `t("weddingInvitationByAksaraa")` + brand badge | none |

### Bilingual (`id` / `en`)

Every guest-facing heading and label resolves through
`tc.<key> || t(<key>, lang)`; couple-typed content is never translated. The
four copy keys the reference names itself (`welcome_note`, `mempelai_intro`,
`countdown_title`, `closing_brand`) are registered for `ayyara`, and
`src/lib/extraHints/group10.ts` carries **both** Indonesian and English editor
hints for all 46 fields, so the EKSTRA accordion never shows an English hint in
the Indonesian editor (or the reverse). `accountNumber` / `accountName` were
added to the shared dictionary for the gift card labels.

### Copy audit

`npm run audit:copy -- ayyara` → clean (2 allowlisted literals: the brand
badge alt text and CTA, fixed by the platform).

`npm run audit:extras -- ayyara` → clean.

---

## 3. Motion

The reference drives AOS (`data-aos="fade-up|fade-down|fade-left|fade-right|zoom-in|zoom-out"`).
The port keeps the same attribute names, durations and delays, but replaces AOS
with **one IntersectionObserver** that adds `.aos-animate` once. It animates
`opacity`, `translate` and `scale` (never `transform`) so no design tilt is
overwritten. `prefers-reduced-motion: reduce` and `@media (scripting: none)`
leave every target at `opacity: 1; translate: none; scale: 1`.

The record button rotates with the ported `play-music` keyframes and stops when
paused. Music is `preload="metadata"` + `data-warm-audio` (the root
`AudioWarmup` upgrades it on first interaction), and starts on the Open click
(mobile) or the first pointer/key event (desktop, where there is no gate).

---

## 4. Deviations from the reference

1. **Four-bar overlay is CSS.** The reference's `coverNetflix.png` is replaced
   by `.cover-bars` (same colours, same multiply blend, same 4×25% geometry).
2. **Gift transfer-upload form removed.** The reference collects sender name,
   bank, amount and a transfer screenshot. Aksaraa has no API for that, so the
   port keeps the account card + copy buttons and adds the address card. No
   data is silently dropped: `gift_accounts` and `gift_address` are both
   rendered.
3. **Instagram filter section removed.** It is outside the minimum-section
   contract and no `wedding_profiles` column feeds it.
4. **Live streaming kept** (reference-only section) because
   `wedding_profiles.livestream` already exists, the editor/ops already manage
   it, and the reference pairs it with the footage band. It is optional
   (`livestream_visible` + URL) and does not affect couples who leave it empty.
5. **No opening film.** The reference opens on a still cover; the couple's film
   is section 12. This is the same documented deviation as Noir.
6. **Same-day events share one date card.** The reference puts both activities
   under one date card + one venue; the port groups by date, and adds a second
   detail block only when the venue/address actually differs (so an akad at a
   church and a reception at a hall both keep their address).
7. **Demo cover is `cover-3.webp`.** The brief asked for a demo image with the
   couple centred; `cover.webp` put one partner at each edge and cropped badly
   in the 39% pane. `cover-3.webp` is the same Aksaraa sample couple under a
   centred spotlight.

---

## 5. State matrix (verified on `/templates/ayyara/preview`)

| State | Result |
|---|---|
| Desktop 1440×900 | `scrollWidth === innerWidth` (1440); fixed left pane, 39% right column; no console errors |
| Mobile 390×844 | gate visible, `html`/`body` locked; tap Open → gate leaves, inner scroller scrolls (`scrollHeight 11254`, client 844); `scrollWidth === innerWidth` (390) |
| All gates on (demo) | all 16 sections + live + footer render |
| `stories = []` / `story_visible = false` | story block unmounted, no heading left behind |
| `gallery_photos.length === 1` | one black frame, no marquee/NaN |
| `sessions.length === 1` | one activity row, one date card |
| 2 sessions, same day/venue | one date card, two activities, one detail block |
| 2 sessions, different venues | one date card, two activities, one detail block per venue |
| gift: accounts only | account card, no address card |
| gift: address only | address card, no select |
| no gifts | gift section unmounted |
| `video_section_visible = false` / no URL | video section unmounted |
| `livestream.url` empty | live section unmounted |
| `prefers-reduced-motion: reduce` | all reveal targets visible, no transitions |
| no JS | `@media (scripting: none)` + `<noscript>` keep reveal targets visible |
| lightbox | tap photo opens, Esc closes, arrows navigate |

---

## 6. Files

- `src/components/templates/ayyara/index.tsx`
- `src/components/templates/ayyara/ayyara.css`
- `src/components/templates/ayyara/Wishes.tsx`
- `src/components/templates/index.ts` (map + config)
- `src/components/templates/demoProps.ts` (`DEMO_PROPS_BY_CODE.ayyara`)
- `src/lib/templateExtras.ts` (noir-shared copy keys + 4 ayyara keys)
- `src/app/templates/[code]/preview/page.tsx` (`keepDemoIds`, black preview bg)
- `src/lib/i18n.ts` (`accountNumber`, `accountName`)
- `supabase/migrations/20261204000000_ayyara.sql`
- `public/templates/ayyara/*`
- `public/fonts/ptsansnarrow-*.woff2`, `public/fonts/redhatdisplay-*.woff2`
- `scripts/fetch-fonts.js`, `scripts/gen-font-css.js` (font families)
