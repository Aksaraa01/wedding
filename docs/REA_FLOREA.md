# REA — Tibra “Florea” → Aksaraa in-house template

Code `florea`. Component `src/components/templates/florea/` (`index.tsx`,
`florea.css`, `Wishes.tsx`, `assets.ts`). Reference:
`https://tibrainvitation.id/florea/` (WordPress + Elementor; post id `6273`).
Assets live in `public/templates/florea/`.

## 1. Verdict

A forest-garden invitation: a fixed couple photograph on the left at desktop
and a 450 px scroll column on the right, cream paper and moss-green panels, a
full-screen opening film, a wreath monogram over a quotation, pearl-framed
portraits, a garden event scene (arch, pines, rabbit, stream), a “Save the
Date” countdown, a garden carousel, two hanging branches over the gift, the
wishes form, a waterfall closing and the Aksaraa footer. Palette: cream
`#EDE5CA`, moss `#BAC395`, oxblood `#911616`, ink `#212121`. Type: Cambo
(prose/display), Dancing Script (names), Merriweather (uppercase labels).

## 2. Section order (shipped)

```
sampul (opening film) → pembuka (welcome + kutipan) → mempelai → story →
countdown → acara → rundown → dresscode → inviting → video/livestream →
galeri → gift → wishes → closing
```

Mapping to the §0.5 contract:

| # | Contract section | In `florea` |
|---|---|---|
| 1 | Cover | fixed photo panel, names, guest, open button |
| 2 | Opening video | the reference’s forest film (`opening.mp4`) |
| 3 | Welcome | wreath + monogram + “With Love” |
| 4 | Kalimat pembuka | **removed on owner instruction**; the quotation remains in the welcome surface (§9.1) |
| 5 | Mempelai | two pearl-framed portraits, parents, Instagram, framed couple photo |
| 6 | Love story | three cream cards with photographs |
| 7 | Event | two garden event scenes with maps buttons |
| 8 | Countdown | “Save the Date” + four boxes + calendar link |
| 9 | Turut mengundang | garden section with branch, title and list |
| 10 | Rundown | “The Day” timeline |
| 11 | Gallery | cliff header + carousel + thumbnails + lightbox |
| 12 | Video | couple’s film + live-stream block |
| 13 | Wedding gift | two hanging branches + collapsible accounts/address |
| 14 | Dress code | icon, description, colour swatches |
| 15 | Wishes | wishes form + approved feed, replacing the reference RSVP |
| 16 | Closing | trees, message, names, animated waterfall, flowers, footer |

The reference groups countdown before the event and puts the love story late;
the contract order keeps the reference’s countdown→event pairing and moves the
story before the countdown.

## 3. Asset audit — all vendored, none hotlinked

`public/templates/florea/` is **8.7 MB** including the film. The reference’s
raster PNG/JPG files were re-encoded to WebP (quality 90, alpha preserved,
longest side capped at 900 px). The animated waterfall GIF was re-encoded to
animated WebP (594×935, 10 frames). The opening film was re-encoded from the
reference’s 16 MB / 1080×1920 master to **3.5 MB / 608×1080 H.264** (~20.5 s,
1.45 Mbps) so it streams on this origin.

Key assets: `ASSET-FOREST-NEW-1-REVISI` (paper grid), `NEW-3` (moss fabric),
`NEW-11-REV` (red divider), `NEW-2` (pearl frame), `NEW-8` (forest path),
`FALLBACK-FOREST-REV-1` (film poster), `36-REV` (wreath), `3/7/18/19/21`
(mempelai trees/bush/blossom/flowers), `12/11/30/31` (bridges/stream/pond),
`23/24/25/26/2-REV/4/5/9/10` (event garden), `28` (falling leaf), `33-REV-4`
(waterfall), `14/6/NEW-4/NEW-5` (countdown), `29/34` (gallery cliff/clouds),
`NEW-6-REV/NEW-7` (daisies), `ASET-BG-2` (footer).

Not vendored: the reference couple’s photographs (`BG-TP-*`,
`0126-TOMMY-PHEPHE-*`), bank logo PNGs, the reference’s licensed music track,
and the Tibra branding/footer. Demo photographs use Aksaraa’s
`/images/dark-elegance` set.

## 4. Fonts

All OFL Google fonts, vendored under `public/fonts/`: Cambo 400,
Merriweather 400 (variable), Dancing Script 500/600/700. They were added to
`scripts/fetch-fonts.js`.

## 5. Design system

| Token | Value |
|---|---|
| Paper | `#EDE5CA` + `ASSET-FOREST-NEW-1-REVISI` (tiled, 10 % overlay) |
| Moss | `#BAC395` + `ASSET-FOREST-NEW-3` (tiled, 10 % overlay) |
| Oxblood | `#911616` |
| Ink | `#212121` |
| Section label | Merriweather 600, 25–30 px, uppercase |
| Script | Dancing Script 42–52 px |
| Body | Cambo 15 px / 1.9 |
| Desktop sheet | 450 px right column; fixed photograph fills the rest; hidden ≤ 450 px |
| Buttons | Cambo 13–14 px, uppercase, pill, oxblood gradient |

## 6. Data mapping

| Surface | Source |
|---|---|
| Cover / stage | `cover_photos[0]` (cover) and `[1]` (desktop side/framed photo), fallback `couple_illustration_url` |
| Opening film | vendored reference film |
| Wreath monogram | `couple_initials` |
| Quotation | `quote_text` / `quote_source` |
| Mempelai | `groom_full_name`/`bride_full_name` (fallback `*_name`), `*_parents`, `*_instagram`, `groom_photo_url`/`bride_photo_url` |
| Story | `stories[]` (`title`, `description`, `image_url`) gated by `feature_gates.story` **and** `story_visible` |
| Event | `sessions[]` (`name`, `date`, `time`, `venue`, `address`, `maps_url`) |
| Countdown | `countdownTarget(sessions, estimated_wedding_date)`; `gcalLink(events[0])` |
| Inviting | `inviting_families[]` gated by `feature_gates.inviting_families` **and** `inviting_families_visible` |
| Rundown | `rundown[]` gated by `rundown_visible` |
| Dress code | `dresscode {title, description, colors[]}` gated by `dresscode_visible` |
| Film | `video_url` (file or YouTube/Vimeo) gated by `feature_gates.video` **and** `video_section_visible` |
| Livestream | `livestream {url, title, description}` gated by `livestream_visible` |
| Gallery | `gallery_photos[]` |
| Gift | `gift_accounts[]` + `gift_address`/`gift_address_name`; address also `feature_gates.gift_address` |
| Wishes | `Wishes.tsx` + `/api/wishes` |
| Closing | `template_content.closing_message`, names, date |
| Footer | Aksaraa brand badge (fixed) + couple label |

## 7. Per-section contract table

| # | Section | Renders from | Gate + toggle | Count / variant branch | Copy source |
|---|---|---|---|---|---|
| 1 | Cover | `cover_photos[0]`, names, guest | always | no photo ⇒ fallback; guest empty ⇒ `Tamu Undangan` | `cover_kicker`, `cover_guest_label`, `open_button` |
| 2 | Film hero | vendored film | always | missing file ⇒ poster only | fixed film |
| 3 | Welcome | `couple_initials`, `quote_*` | always | no initials ⇒ empty wreath; no quote ⇒ wreath + “With Love” | `t(withLove)`; quote is couple data |
| 4 | Mempelai | names, parents, IG, photos | portraits when a photo exists | 1/2 people; ornaments mirror for the second | `mempelai_kicker`, `profiles_intro`, `parents_label` |
| 5 | Story | `stories[]` | `story_visible` **and** `feature_gates.story` | 0 ⇒ section gone; 1/3 cards | `love_story_title` |
| 6 | Countdown | `countdownTarget` | date present | date passed ⇒ `00` | `countdown_title`, `countdown_intro`, `save_date_label`, units |
| 7 | Event | `sessions[]` | always | 1/2/3 blocks; garden repeats | `events_title`, `events_kicker`, `events_note`, `maps_label` |
| 8 | Rundown | `rundown[]` | `rundown_visible !== false` | 0 ⇒ gone | `rundown_title`, `rundown_kicker`, `rundown_intro` |
| 9 | Dress code | `dresscode` | `dresscode_visible !== false` + data | colours only ⇒ swatches only | `dresscode_title`, `dresscode_intro` |
| 10 | Inviting | `inviting_families[]` | `inviting_families_visible` **and** `feature_gates.inviting_families` | 0 ⇒ gone | `inviting_title`, `inviting_intro` |
| 11 | Film/live | `video_url`, `livestream` | gates + toggles | file/YouTube; live only with URL | `video_title`, `video_intro`, `livestream_title`, `livestream_cta` |
| 12 | Gallery | `gallery_photos[]` | needs data | 1 ⇒ arrows hidden? (still operable), lightbox | `gallery_title`, `gallery_intro` |
| 13 | Gift | accounts, address | `gift_section_visible`; address + `gift_address` gate | accounts only / address only / none | `gift_intro_title`, `gift_intro_description`, copy labels |
| 14 | Wishes | `Wishes` + `/api/wishes` | always | empty feed; pager | `wishes_*` |
| 15 | Closing | message, names, date | always | no message ⇒ names/date only | `closing_message` |

Motion: one IntersectionObserver adds `.is-in` once (`fade`/up/zoom,
0.9 s ease, 0.06 s stagger); falling leaves (6, 8–12 s fixed), tree sway
(7 s alternate), countdown ticker, gallery carousel/lightbox, reduced-motion
and no-script fallbacks leave all copy visible.

## 8. Bilingual

`normalizeLanguage(profile.language)`; all guest-facing chrome uses
`t()`/`tf()`. The 40 `template_content` fields registered for `florea` carry
Indonesian placeholders in `placeholders` and English placeholders in
`placeholdersEn`, so the editor hint follows the couple’s language. Couple
data and typed extras are never translated. `npm run audit:copy -- florea`,
`npm run audit:extras -- florea` and `node scripts/check-i18n.mjs` pass.

## 9. Deliberate deviations (recorded, none silent)

1. **Kalimat pembuka removed.** The owner asked for the welcome surface to
   carry only the quotation. `opening_description: false` in the content spec
   and `florea` is in `TEMPLATES_WITHOUT_OPENING`; the editor/ops hide the
   opening accordion and completeness does not require it. The quote
   (`quote_text`/`quote_source`) remains.
2. **RSVP form → wishes.** The reference’s attendance form is a second source
   of truth for attendance and would break QR check-in. Its green surface and
   field styling are reused for the wishes form; RSVP/QR lives in the shared
   `InvitationOverlay` dock.
3. **“Sharing Memories” upload block and QR check-in section omitted.** There
   is no template-level guest-photo surface in the app (guest photos belong to
   scanner/photobooth flows), and QR check-in is the dock. Both are reported
   here rather than silently copied.
4. **The opening film is the design’s film, not `video_url`.** The couple’s
   film ships in the video section (#12) so the cover film cannot fight it.
5. **Gift is inline, not a popup.** The reference opens a gift modal; an
   in-house section cannot use the WP popup. Accounts and the address live in
   a collapsible panel on the same green surface.
6. **Desktop is a split sheet.** The reference’s left photograph is fixed and
   the right column scrolls at 450 px; this is reproduced with a fixed
   `.fl-stage` and `.fl-sheet`. Under 451 px the stage is hidden.
7. **The demo is English.** The reference is an English theme; the component
   and extras are bilingual, and the editor placeholders are bilingual.
8. **Reference music and bank logos are not vendored.** Music comes from
   `track_url` / `ASSETS.demoAudio`; account cards render the provider name.

## 10. State matrix (verified)

| State | Result |
|---|---|
| gate idle | cover photo, guest, open button; body scroll locked |
| open | cover fades out, film starts, music starts |
| no date | no countdown/save-date/calendar |
| `stories = []` / story hidden | no story section |
| 1 event / 3 events | 1 or 3 garden blocks; no stretched card |
| 1 gallery photo | arrows still render but do not cross; lightbox works |
| gift accounts only / address only / none | address/account panels adjust; section hides when empty |
| video hidden but `video_url` set | no player; live block independent |
| `prefers-reduced-motion` | all copy visible; leaves/sway/video motion stopped |
| scripting: none | all reveal targets visible |
| 390×844 / 1440×900 | `scrollWidth === innerWidth` (verified 390) |

## 11. Registration

Migration `supabase/migrations/20261204000002_florea.sql`: code `florea`,
name `Florea`, category `Floral`, `sort_order 47`, `source_type 'inhouse'`,
tier `Baru`, active, all packages eligible, thumbnail
`/templates/florea/thumbnail.webp`, demo `/templates/florea/preview`.

Also registered in `src/components/templates/index.ts` (`TEMPLATE_MAP`,
`TEMPLATE_CONFIGS` — 2 cover slots, portraits/story photos/initials on,
livestream/rundown/inviting on, opening off), `demoProps.ts`, the preview route
(`keepDemoIds`, background `#f2ecd6`), `templateExtras.ts` (40 `florea` fields),
`templateSections.ts`, and the copy allowlist (2 structural literals).

**Staging status:** applied. The `web_templates` row is on staging
(`jclolnjkjhyjilvymagr`, id `5017112d-1fdb-4e47-a3d1-fd4438d54717`,
`sort_order 47`, `tier Baru`, `category Floral`) through the service-role REST
API, and migration version `20261205000000` is recorded in
`supabase_migrations.schema_migrations` with `migration repair --status
applied`, so a later `db push` does not replay the (idempotent) insert and
reset the uploaded thumbnail/order. The file was renamed from
`20261204000002` because origin/main already used that version for `romano`.
Staging serves `https://wedding-stg.aksaraa.com/templates/florea/preview`
(200) and the build `092c161` (BUILD_ID `kUVzfW-WI14VvbFJuVefA`).

The staging gallery thumbnail URL is `/templates/florea/thumbnail.webp?v=2`
because Cloudflare cached the first deploy's 404 for the bare path; the
versioned query bypasses that stale edge object. The file itself is present on
the origin (`/var/www/aksara-wedding-staging/.next/standalone/public/templates/florea/thumbnail.webp`,
46 KB).

Production has not been touched.

## 12. Verification log

- `npx tsc --noEmit` clean.
- `npm run audit:copy -- florea` clean (2 allowlisted brand literals).
- `npm run audit:extras -- florea` clean.
- `node scripts/check-i18n.mjs` clean (99 used / 104 defined).
- `/templates/florea/preview` 200 in the dev server; DOM sections in order:
  `sampul, pembuka, mempelai, story, countdown, acara, rundown, dresscode,
  inviting, video, galeri, gift, wishes, closing`.
- Mobile QA at 390×844: no horizontal overflow (`scrollWidth 390`), cover,
  welcome/wreath/bridge, mempelai (ornaments behind the portraits), story,
  countdown, two event garden blocks, dress code, inviting, video/live,
  gallery/lightbox, gift branches, wishes, closing/footer screenshotted.
- Desktop QA at 1440×900: 450 px sheet on the right, fixed stage on the left,
  header/footer, cover panel, event and gift sections.
- Thumbnail captured from the running preview at 390×844 (2×), exported
  720×1280 WebP (46 KB).
- Staging: build tagged `staging @ 092c161`, all preview routes including
  `florea` 200 (doc + RSC), critical APIs healthy, deployed with
  `npm run deploy -- --target staging`.
- Production: not touched.

## 13. Centring, rundown leader, framed-photo flowers (2026-12-05)

Three review findings, fixed in `72b2663` and live on staging
(`BUILD_ID W8n3es3r8jwzfD5d7D1q5`):

1. **Every body paragraph sat left of the page axis.** The root reset
   `.florea-root h1, …, .florea-root p { margin: 0 }` has specificity (0,1,1),
   so it outranked every single-class rule (0,1,0) — including the
   `margin: … auto` in `.fl-couple__intro`, `.fl-rundown__intro`,
   `.fl-dress__body`, `.fl-closing__message` and ~25 others. A block with
   `width: auto` resolves its auto inline margins to 0, so the max-width box sat
   flush at the section padding while only the text inside it was centred
   (measured 10–30 px left). The reset now zeroes **block** margins only
   (`margin-block: 0`); the class rules' `margin-inline: auto` wins again and
   every intro measures exactly on the axis at 390 and 1440.
2. **Rundown** is back to the reference sketch — `08.30 ●──── Guests arrive`,
   one horizontal leader per row, activity column fixed at 190 px so the
   leader length is uniform, whole list centred.
3. **Framed couple photo** rebuilt from the reference screenshot: 2:3 frame
   (the photo master is 1008×1504) at 68 % of the sheet, and the reference's
   six ornaments per side — cosmos stem 27 %, leaf sprig 43 %, daisy plant
   58 %, second cosmos 68 %, daisy cluster 73 %, geranium bed 93 % overhanging
   the bottom corners — mirrored with `scaleX(-1)`. Verified by overlaying our
   capture on the reference at the same frame size.

- `npx tsc --noEmit`, `audit:copy`, `audit:extras`, `check-i18n` clean.
- Staging: `npm run deploy -- --target staging` green, `florea` doc + RSC 200.
- Production: not touched.

## 14. Production release (2026-12-06)

Florea is live on production.

- Migration `20261205000000_florea` applied to prod
  (`ylmfgorryxzpdckkebnr`); the row lands at `sort_order 47`,
  `category Floral`, `tier Baru`, `source_type inhouse`, active.
- The cherry-picked prod branch was rehearsed on staging first
  (`b7a6d0e`, BUILD_ID `neM7fV2MtnjE5mJENARsC`, 54/54 previews + APIs green),
  verified into the ledger on `main` — which is where the prod deploy gate
  reads the verified staging tip, so a prod-branch tip one ledger commit ahead
  of the rehearsal cannot pass the gate on its own.
- Prod deploy: `b7a6d0e`, BUILD_ID `Tmk_pHPvy80qS5_upgNTV`, tag
  `release/prod/2026-12-06.b7a6d0e`. All 39 Florea assets return 200 from the
  prod origin, centring probe matches staging (element centre == page centre at
  390), mempelai + rundown captured and compared.
- `preview_image_url` is `https://cdn.aksaraa.com/templates/florea/thumbnail.webp?v=2`.
  The bare path had already been cached as a 404 by the edge's 30-day
  `/templates/*` rule before the file shipped, so the versioned query is the
  URL that resolves (the file itself has been on the origin since the build).
- Gotcha: the row was found `is_active = false` between the migration push and
  the prod build (nothing in the repo toggles it), so the build-time
  prerendered `/templates` page does not list Florea; the page is ISR
  (`revalidate = 3600`) and re-renders with the tile within the hour. Anything
  that deactivates a freshly registered template must be checked before the
  build if the catalogue tile has to be live on day one.
