# REA — Katsudoto "exclusive cassie" → Aksaraa in-house "British Garden"

Reference: `https://arthaandsandra.katsudoto.id/952317` (body class
`cassie original`, theme asset key `src/template/exclusive-cassie`). The owner
confirmed the reference and its artwork are ours to use ("Semua Aset bole,
Vendor all"), so every ornament is vendored locally and the layout follows the
reference 1:1 instead of being re-skinned.

- Component: `src/components/templates/british-garden/`
  (`index.tsx`, `Wishes.tsx`, `OrnTree.tsx`, `ornaments.ts`, `assets.ts`,
  `british-garden.css` = scoped reference CSS, `british-garden-extra.css` =
  authored layer)
- Assets: `public/templates/british-garden/` — 80 files, **4.0 MB** (the
  reference ships 6.4 MB of PNG). All ornaments converted to webp (quality
  78–89, alpha kept); the two opaque background plates are jpg.
- Row: `web_templates.code = 'british-garden'`, tier `Baru`, category
  `Elegant, Floral`, `sort_order` 1, all packages (copied from `olan`),
  `is_active = false` for the staging review (same policy as Olan; flip the
  column when the release is approved).
- Demo: `DEMO_PROPS_BY_CODE["british-garden"]` — Aksaraa's sample couple + `DE`
  photos, English copy. The staging couple (`fikri-dinda`) is Indonesian.

---

## 1. What the reference is

A **split-screen** invitation, not a single column:

| Breakpoint | Behaviour |
|---|---|
| ≥ 961 px | `.kat-page__side-to-side` = fixed 61 % cover pane (`primary-pane`, couple photo under a frosted oval card with names + guest greeting) + 39 % scrolling pane (`secondary-pane`). No splash; the left pane *is* the cover. |
| ≤ 960 px | one column; the fixed `section.top-cover` splash shows the manor artwork, the flower frame, the oval card (names, greeting, "Open Invitation"), then slides up. |

Defining visual traits, all reproduced:

- **Paper**: `texture-1` (600×1802) tiled at 0.4 opacity over `#fffbed`.
- **Palette**: paper `#fffbed`, card `#fff9f1`, sage `#4e685c` (body/headings),
  brown `#623c2a` (names, accents, wish cards), sage primary buttons.
- **Type**: `Playwrite US Trad` (headings/names) + `Ibarra Real Nova` (body) —
  both OFL, now vendored (`public/fonts/playwriteustrad-400.woff2`,
  `ibarrarealnova-400/600*.woff2`). No Adobe Fonts in this theme.
- **Ornament vocabulary**: baroque mirror frames (`frame-cover`,
  `frame-couple`), a framed countdown (`frame-sd`), a watercolour garden arch
  per event (`frame-event`), wisteria/rose borders, swans/birds, fountain
  courtyard, manor house. Ornament positioning and AOS timings are ported as a
  tree (`ornaments.ts`) so the layering is the reference's, not an eyeballed one.
- **Motion**: AOS (`fade-up`, `zoom-in`, `zoom-out-up`, … with per-element
  durations 1–3.45 s) + `goyang` sway on the flowers. Re-implemented with one
  `IntersectionObserver` (`aos-animate`, `--aos-dur/--aos-delay`) and the
  `translate`/`scale` properties (never `transform`, so the design's own
  rotations survive).

## 2. Section order (reference → ours)

The 16-section contract is binding; the reference's pairings are kept and only
the contract-required sections are moved/inserted (playbook §0.5).

| # | Section | Reference block | Ours |
|---|---|---|---|
| 1 | Cover | `top-cover` (mobile splash) + `primary-pane` | same, two cover slots |
| 2 | Opening video | — (reference has no band) | **removed at the owner's request** — the invitation opens straight onto Welcome; the couple's film stays in The Footage (#11) |
| 3 | Welcome | `section.cover` (monogram, "The Wedding of", names, date, framed portrait) | same |
| 4 | Kalimat pembuka | `opening_title` / `opening_description` | **the copy block sits between Event and Countdown (owner request); the verse (`quote_text`) stays directly after Welcome, inside the reference `quote-wrap` garden frame** |
| 5 | Mempelai | `couple-wrap` (two mirror-framed portraits, parents, IG) | same |
| 6 | Event | `agenda-wrap` (day/date + garden-arch activity cards) | `sessions[]`, grouped by date |
| 7 | Countdown | `save-date-wrap` (framed dial + calendar) | same |
| 8 | Love story | `love-story` (photo + caption slider) | `stories[]`, photo optional |
| 9 | Rundown | `rundown-container` (thread timeline) | `rundown[]` |
| 10 | Gallery | `photo-wrap` (main plate + thumb rail) | `gallery_photos[]`, lightbox |
| 11 | Video | `video-gallery` (`The Footage`) | `video_url`, inline player |
| 12 | Gift | `wedding-gift-wrap` (bank accordion) + `kado-wrapper` (address) | `gift_accounts[]` + `gift_address` |
| 13 | Dress code | `dress-wrapper` (nested in the event in the reference) | own section after Gift (brief order) |
| 14 | Wishes | `wedding-wish-wrap` (+ WP comments) | `Wishes.tsx` + moderation copy |
| 15 | Turut mengundang | — (reference has none) | **added** `bg-inviting` (sprigs + script heading + list) |
| 16 | Closing | `notes-container` + `footnote-wrap` | same, `closing_message`, monogram, hashtag |
| — | Footer | "Powered by KATSUDOTO" | Aksaraa badge + "Wedding by Aksaraa" |

## 3. Per-section contract

| # | Section | Renders from | Gate + toggle | Count / variant branch | Copy source | Motion |
|---|---|---|---|---|---|---|
| 1 | Cover | names, date, `guest_name`, `cover_photos[0/1]`, `couple_illustration_url` | always | 0 photos ⇒ paintings; 1 photo ⇒ same photo in frame + pane | `tc.cover_guest_label`, `tc.cover_kicker`, `tc.open_button` | AOS `zoom-in`, `fade-up`, 1.0–3.4 s |
| 2 | Opening film | `video_url` | `feature_gates.video` **and** `video_section_visible` | file ⇒ muted autoplay loop; YouTube/Vimeo ⇒ poster + sound modal; empty ⇒ hidden | — | poster cross-fades on `playing` |
| 3 | Welcome | monogram/initials, names, date, `cover_photos[0]` | always | no monogram ⇒ script initials; no photo ⇒ cream mask | `tc.cover_kicker`, `t("theWeddingOf")` | `zoom-in` frame, `fade-down` head |
| 4 | Kalimat pembuka | `opening_title`, `opening_description`, `quote_text`, `quote_source` | rendered when any of them exists | verse only / description only / both | profile columns + `tc` | `fade-up` heading, `fade-down` frame |
| 5 | Mempelai | full names, parents, Instagram, portraits | `person_photos !== false` | 1 portrait ⇒ fallback frame; IG empty ⇒ hidden; parents empty ⇒ hidden | `tc.mempelai_title/intro`, `t("sonOf")` | `zoom-out` portraits, `fade-up` names |
| 6 | Event | `sessions[]` | needs a session | 1 session ⇒ one card; different dates ⇒ one block each; maps empty ⇒ no link | `tc.agenda_title`, `tc.events_intro`, `tc.maps_label` | `zoom-in` frame, `fade-up` content |
| 7 | Countdown | `countdownTarget()` | a date exists | always 2×2 dial | `tc.countdown_*`, `tc.calendar_button` | `fade-*-right/left`, 0.1–0.7 s |
| 8 | Love story | `stories[]` | `gates.story` **and** `story_visible !== false` | 1 story ⇒ no dots; no `image_url` ⇒ text-only card | `tc.love_story_title` | photo `zoom-in`, card `fade-up` |
| 9 | Rundown | `rundown[]` | `rundown_visible !== false` | empty ⇒ hidden; alternating rows | `tc.rundown_title` | none (reference) |
| 10 | Gallery | `gallery_photos[]` | needs data | 1 photo ⇒ no rails/arrows; N ⇒ thumb rail + arrows + lightbox | `tc.gallery_title`, `tc.gallery_intro` | `fade-up` head/rails |
| 11 | Video | `video_url` | `gates.video` **and** `video_section_visible` | file ⇒ `<video controls>`; YouTube ⇒ player; empty ⇒ hidden | `tc.video_title`, `tc.video_caption` | none |
| 12 | Gift | `gift_accounts[]`, `gift_address*` | `gift_section_visible !== false`; address also `gates.gift_address` | accounts only / address only / both; first account open | `tc.gift_*`, `tc.copy_*` | accordion height animation |
| 13 | Dress code | `dresscode.{title,description,colors[]}` | `dresscode_visible !== false` | no colours ⇒ text only; empty ⇒ hidden; icons use the title | `tc.dresscode_title/intro` | swatches `zoom-in` |
| 14 | Wishes | `/api/wishes`, guest name | always | 0 ⇒ empty line; 10/page; 409 = already sent | `tc.wishes_*` | `fade-up` |
| 15 | Turut mengundang | `inviting_families[]` | `gates.inviting_families` **and** `inviting_families_visible` | empty ⇒ hidden | `tc.inviting_title/intro` | `fade-up` |
| 16 | Closing | `closing_message`, monogram, names, hashtag | always | empty message ⇒ shipped blessing + names | `tc.closing_title/message` | `zoom-in` note |

## 4. Deviations (and why)

1. **Live Streaming is omitted.** It is outside the 16-section contract and the
   reference only links a YouTube channel. Reported to the owner (brief note
   "section di luar daftar wajib lapor"); default is omit.
2. **The Instagram "Wedding Filter" block is omitted.** It needs an IG filter
   URL that `wedding_profiles` does not have (same decision as Olan).
3. **The reference RSVP card is not ported.** RSVP/QR is the shared
   `InvitationOverlay` dock only (playbook §0.5 rule 4).
4. **The gift transfer-confirmation form is not ported** — no schema/ops review
   surface; the section ships accounts + address + copy, like the rest of the
   family.
5. **The reference cover background film (`cv-bg-2.mp4`) is not vendored** — it
   is the reference's own loop, not the couple's. The opening film uses
   `profile.video_url` instead, per the brief ("satu video_url").
6. **Countdown is placed after the event.** The brief's order is binding; the
   reference puts it before, the visual language is unchanged.
7. **Dress code is its own section after Gift** (the reference nests it inside
   the event) — again the brief order.
8. **Two cover slots**: `Sampul` (framed portrait) and `Panel Kiri` (the desktop
   pane photo, falling back to the cover / gallery). The closing stays the
   reference's manor painting with the monogram.

## 5. Assets & licensing

Owner approval: "Semua Aset bole, Vendor all" (2026-12-08). The set is the
reference's commissioned watercolour art, vendored byte-for-byte (re-encoded to
webp) and served from our origin. No reference couple photo, name, venue, story,
music or Katsudoto branding (footer/monogram comments/theme switcher) is used.
The only third-party marks left in the reference (Katsudoto footer, WhatsApp
widget, IG filter) are not ported. The Aksaraa badge asset is our own
(`public/templates/olan/aksaraa-logo.jpg`, copied).

## 6. Build log

- CSS: the three reference bundles that feed these sections (`exclusive-cassie`
  theme + rundown + note + bank) were scope-ported under
  `.british-garden-root`, keyframes prefixed `bg-`, asset URLs rewritten to
  `/templates/british-garden/`. One malformed reference prelude
  (`@media … and(max-width…)`) is normalised or Next's CSS parser rejects it.
  The universal bundle's form controls / `.hide` utility are re-authored (the
  reference's `.hide` intentionally only fades the rundown placeholder, so no
  global `display:none` is defined).
- The gallery/slider replaces slick with a single active index + thumb rail and
  a shared lightbox (`Escape`/arrows). The story slider is a one-at-a-time card
  with dots. Both were verified at 0/1/N items.
- Frame images carry explicit `width`/`height` (600×907 cover, 600×606 arch,
  600×823 countdown, 1002×1489 portrait) because `loading="lazy"` otherwise
  collapses the arch/frame before it loads (playbook §11.10).
- Ornaments are vendored as a data tree per section; the activity cards render
  the reference's two wrappers *before* and *after* the frame, which is also what
  keeps `.activity-frame:nth-child(odd)` from mirroring the first arch.
- The mobile music control sits bottom-left; the RSVP dock is anchored centre
  right (and is hidden while the film modal or lightbox is open).

### Fidelity pass — gift / wishes / thank you / closing (2026-12-09)

Measured against the reference at 390 px (its invitation column is ~390 on a
handset and ours is the ~562 px right pane on desktop, so the same percentage
rules hold). All values are the reference's computed styles, not eyeballed:

- Gift: accordion pill 306×48, radius 999, green closed / brown open; the open
  detail repeats the bank name (bold brown), then `Account Number:` (sage) over
  a bold brown value, the 24 px outlined copy button, then `Account Name:`.
  Labels are content from `tc.gift_account_label` with the colon added in CSS so
  the field stays editable. The address is its own 24 px-heading band
  (the reference's "Send us a gift" slide), not a card inside the gift body.
- Wishes: card 16 px padding, radius 24, 8 px gap, brown #623c2a, name 16/400,
  date 12/1.5, message 16/1.5; input 42 px capsule (weight 500) with the 30 px
  send button. The name row is hidden for an identified guest, matching the
  reference's single-row form; the locked name is still submitted.
- Thank You: `.note` uses the reference's `padding:54.1% 15.4%` + `gap:24px`
  (no min-height hack, no readability veil) so the block lands at the same
  offset inside the ceremony art.
- Closing: the monogram is always `closingInitials` (from the names, never an
  upload) rendered in Playwrite at 64 px with a CSS swash; the uploaded
  `couple_illustration_url` no longer appears there.

### Welcome scene: per-ornament entrance (2026-12-10)

`scripts/build-british-garden-scene.mjs` keys the plants out of `cover-bg.webp`
(saturation/value), inpaints the paper behind them and splits the still into its
plant ornaments by colour/zone class: left/right pine (dark foliage), willow
(pale green), top branches (pale flowers/stems), lilies (white petals) and the
foreground grass strip. Each is a transparent webp placed as a percentage of a
`1000:1910` cover-fit box, so it returns to its exact original spot.

- Each ornament is its own AOS `zoom-in` target with the reference cover-ornament
  values (1700-2100 ms, delays 1300/1500/1900, plain `ease`, scale `.6`) and
  enters in sequence: lilies/grass → willows/branches → pines.
- On phones the garden is complete behind the splash gate (as if the reference
  film were playing); `openInvitation()` replays only `.bg-scene__orn`, so the
  text and the photo frame keep their own entrance untouched.
- The art was a single flat still, so a split can briefly show paper where an
  ornament moves away from a neighbour — accepted by the client on 2026-12-10
  in exchange for true per-ornament entrance. `cover-bg.webp` stays as the
  source; `cover-scene.json` records the generated geometry.

### Spacing between footage and gift (2026-12-10)

`.wedding-gift-wrap` carries a `clamp(28px,5vw,56px)` top margin so the wedding
gift band breathes after The Footage instead of butting against its ornaments.

### Hero frame/photo/text entrance (2026-12-10)

Restored the reference cover sequence for the frame group only, on top of the
per-ornament garden:
- text (initials, "The Wedding of", names): `fade-down` 3200 ms @ 2500 ms;
  date `fade-up` 3200 ms @ 2500 ms — 100 px travel, plain `ease`;
- frame + photo: `zoom-in` 1200 ms @ 500 ms, scale `.6`;
- frame florals: the reference's 1700/1800/2100 ms @ 1300/1500/1900 ms.
`openInvitation()` replays these targets together with `.bg-scene__orn`, using
the reference's double-delay pattern; the background ornament timings and the
whole garden split are untouched.

### Love story: reference autoplay (2026-12-10)

The reference initialises the story preview/caption sliders with
`speed:500, autoplay:true, autoplaySpeed:10000, fade:true, infinite`,
`pauseOnHover/Focus:false`. Ours keeps the same cadence without slick:
- all story slides are stacked (grid) and crossfade over 500 ms `ease-in-out`
  (jQuery swing’s midpoint ≈ CSS ease-in-out); the caption text fades out first
  and in at the 250 ms mark so the two paragraphs never overlap;
- the active index advances every 10 s while the section is at least 25 % in
  view (IntersectionObserver starts/stops the interval), loops back to the
  first panel, and a manual dot click restarts the 10 s window;
- every story image is preloaded once the section becomes visible; the caption
  card is grid-stacked so its height is the tallest panel and never jumps.

### Editor spacing reaches the invitation (2026-12-10)

HTML collapses runs of spaces and newlines, so values typed in the editor
(`Bapak   Imron &\nIbu fikri`) used to render with a single space. The template
root now carries `white-space:pre-wrap`, which preserves exactly what was
entered (double/triple spaces and line breaks) everywhere dynamic copy is
rendered; `.primary-pane-title` keeps its `normal` override and the gift
address texts use `pre-wrap` as well.

### Gift-address Copy button (2026-12-10)

`.secondary-pane:before` (the paper texture) is painted above the pane's
*static* sections and used to intercept every click there, so the Copy Address
button never fired. It is now `pointer-events:none`; the button copies through
`copyPlainText()` (the only allowed clipboard path) and shows the toast.

### Footage autoplay (2026-12-11)

The film no longer waits for a click: `AutoplayYouTube` gained `playOnView`
(start only while its frame is at least 35% visible, pause when it leaves) and
`loop` (defaults to `autoplay`, so background films keep looping). British
Garden passes `autoplay playOnView loop={false} clean`, which starts the film
muted (browser autoplay policy) the moment the section appears, keeps the
controls, and unloads the captions module (`clean` + `cc_load_policy:0`).
Direct-file videos use the local `SectionVideo` wrapper with the same
IntersectionObserver behaviour.

### Music control follows Sandhya (2026-12-11)

The music button now uses the Sandhya vinyl artwork: a translucent blurred
circle holding a spinning record (grooves + white label) and a tonearm that
drops onto the disc while the track plays (`is-playing`) and lifts when paused.
Bottom-left placement is unchanged; reduced motion disables only the spin.

### Couple + event polish (2026-12-16)

- Removed the static "Son of" / "Daughter of" i18n labels from the couple
  parent blocks; only `groom_parents` / `bride_parents` render (the keys stay
  in `i18n.ts` for other templates).
- Every event card now shows its own date line (`sessions[].date`, formatted
  like the section heading) under the event title; the date-group heading is
  unchanged, so events on different days each get the right date.
- `.couple-preview` bottom margin tightened from 30% to 24% so the parents'
  names sit just below the hanging willow ornament (no overlap).

### Wishes name field, send icon, gift arrow (2026-12-17)

- Wishes now always renders the guest-name field (read-only while the guest is
  identified, editable otherwise) like the other in-house templates; it is no
  longer hidden for a resolved `guest_id` (the demo preview kept a demo guest
  id, so the name field vanished there).
- The send button uses a clean 14 px filled paper-plane glyph; the previous
  hand-copied outline path rendered inconsistently at 14 px. The button also
  exposes `copy.submit` as its accessible label.
- The gift accordion chevron starts pointing down and rotates 180° on open
  (standard expand/collapse direction), instead of the previous inverted
  border-triangle pair.
