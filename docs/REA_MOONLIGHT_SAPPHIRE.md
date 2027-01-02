# Moonlight Sapphire — port & section contract

Reference: `https://undangyuk.id/template/biru-purnama-baru` ("Biru Purnama Baru").
Code: `moonlight-sapphire` · display name **Moonlight Sapphire** · in-house component
`src/components/templates/moonlight-sapphire/`.

The reference is a navy starry-night scroll invitation: porcelain-blue floral
ornaments and gilded crescent moons over a repeating star-dot field, a moonlit
circular cover, large Prata display names, a crescent countdown dial, oval event
cards, staggered circular gallery tiles, waxing/waning moon-phase love story,
glass gift cards, and a glass RSVP & wishes form. All 42 reference ornament
images are vendored under `public/templates/moonlight-sapphire/` (asset
permission: reference allows redistribution). No reference music or couple
photos are vendored; the demo uses Aksaraa's own DE photos.

## Order (mandatory brief)

The brief's order is shipped verbatim (the reference's own order differs —
story before gallery, family before gift, live stream as the film surface — the
reorder is deliberate):

| # | Section | data-section | Component surface |
|---|---|---|---|
| 1 | Cover | `cover` | Full-screen gate/dialog in the cover's starry splash language; names, date, guest name, Open button; music preload on the cover. |
| 2 | Opening video | `opening-video` | Full-width film plate directly after cover; only when `video_url` exists and `feature_gates.video` + `video_section_visible`. Streams (`preload="metadata"`) on open, never blocks Open. |
| 3 | Welcome | `welcome` | Splash greeting with kicker, names, date, moon/photo scene, and the couple's `quote_text` + `quote_source` verse at the bottom (moved here from Kalimat Pembuka; no generic welcome line). |
| 4 | Kalimat pembuka | `opening` | `opening_title` + `opening_description` only (the quote moved to Welcome). Hidden when both are empty. |
| 5 | Mempelai | `couple` | Bride text (left), overlapping circular portraits + crest, groom text (right); names, full names, parents, Instagram. |
| 6 | Event | `events` | Arched event cards with moon waxing per card, gold day numeral, time, venue, address, maps outline button; one card branch is safe. |
| 7 | Countdown | `countdown` | Only when a date exists; oval dial with four date/time-driven cells, calendar CTA, note. |
| 8 | Love story | `story` | Moon-phase milestone list; optional story photo shows a circular portrait instead of the moon. Gated by `feature_gates.story` and `story_visible`. |
| 9 | Rundown | `rundown` | Timeline cards in the same glass language; hidden when no rows or `rundown_visible === false`. |
| 10 | Gallery | `gallery` | Staggered circular tiles inside a `container-type: inline-size` grid (`cqw` rows); single-photo branch centres the tile. Lightbox with Escape/arrow keys. |
| 11 | Video | `video` | Reference live-stream screen surface: fringe, 16:9 gold-bordered screen that **auto-plays** the same `video_url` inline (muted/looping) as soon as the invitation opens, hashtag, gold CTA. Hidden with the same gate as #2. |
| 12 | Wedding gift | `gift` | Account cards with mini crescent tabs and copy-number buttons, address card with copy-address button, note. Hidden when no accounts and no address; address additionally needs `feature_gates.gift_address`. |
| 13 | Dress code | `dresscode` | Swatch tray with dotted arc and alternating float translate; portrait fallback copy. Hidden with no colours or `dresscode_visible === false`. |
| 14 | Wishes | `wishes` | Local `Wishes.tsx`: name, optional WhatsApp, attendance pills, guest stepper, message (1000 chars), approved feed (5/page), pager. Gated by `wish_section_visible`. |
| 15 | Turut mengundang | `inviting` | Family list with gold diamond separators. Gated by `feature_gates.inviting_families` and `inviting_families_visible`. |
| 16 | Closing | `closing` | Reference close: centered seam with medallion bloom + drawing lines, circular portrait with halo + blue floral ring/laurel, closing message, kicker, moon rule, names, hashtag, bottom floral bouquet (`horizon` + `bowl` + `bank`); the Aksaraa footer follows the bouquet outside the band. Always renders. |

RSVP/QR is not a section: the shared `InvitationOverlay` bottom dock renders only
outside preview/demo, after open, with no lightbox open, and with a guest id (or
flexible link with slug) + profile id.

## Copy sources

Every visible string comes from profile data, `src/lib/i18n.ts` (`t`/`tf`), or
`template_content` fields registered for `moonlight-sapphire` in
`src/lib/templateExtras.ts` (58 fields). The copy audit reports **0 literals
needed in the allowlist** — no `legacy` entries and no `allow` exceptions.

`profile.opening_title` / `profile.opening_description` are the Kalimat Pembuka
surface; `quote_text` / `quote_source` are the verse rendered at the bottom of
Welcome (moved out of Kalimat Pembuka on 2027-01-02 at review). The generic
`welcome_message` extra was removed from this template so the old "Dengan penuh
rasa syukur ..." line never renders; `opening_description: true` and `quote:
true` in the ContentSpec keep both groups editable. Dress code title fallback
is now explicitly "Busana Acara" / "Dress Code" (not the i18n `secDresscode`
key "Tema Busana"), so the band matches the reference single heading; staging
`fikri-diana` dresscode data was aligned to the reference palette (Biru Malam,
Biru Porselen, Pasir, Putih Gading) and reference description. Further review
(2027-01-02): cover gained the reference staggered `inv-gate` entrance; #11
video auto-plays inline on open (no click-to-play poster); closing gained the
centered medallion seam + floral ring and moved the Aksaraa footer after the
closing bouquet; staging `fikri-diana` events were aligned to the reference
(Grand Ballroom Hotel Majapahit, Jl. Tunjungan No. 65, Akad 09.00–11.00 WIB,
Resepsi 19.00–22.00 WIB). `video_url` is the single source for #2 and #11.
`display_name` supplies the hashtag when present; otherwise it is derived from
the couple's names.

## Gates, toggles and branches

- Empty arrays/strings hide their section cleanly: events, stories, rundown,
  gallery, inviting, accounts + address, dress colors, opening copy, film. The
  closing section always renders.
- Gate + toggle pairs follow the playbook contract: story (`gates.story` AND
  `story_visible !== false`), inviting (`gates.inviting_families` AND
  `inviting_families_visible !== false`), film (`gates.video` AND
  `video_section_visible !== false`), gift address (`gift_section_visible !==
  false` AND `gates.gift_address !== false`), wishes (`wish_section_visible !==
  false`), dress code (`dresscode_visible !== false`).
- Events: one card renders without a stretched second card; the moon rule only
  appears between cards (not before the first or after the last).
- Gallery: one photo uses the centred single-tile grid; many photos continue
  alternating left/right rows. Story: no image uses the moon phase; an image
  uses a circular photo.
- Gift: accounts only / address only / none all work; tabs are not needed.
- Demo props always carry `preview_mode` + `template_demo`, so the guest dock
  never renders in preview.

## Animation system (reference view-timeline port)

The reference drives motion from CSS `animation-timeline: view()` and a staged
closed-cover intro, not from idle oscillation alone. Both layers are ported:

- **Closed cover (gate)**: matches the reference `inv-cover-box` layout and
  motion — strand-a + lantern swing (10s/12s), halo breathe (14s), photo glow
  breathe (16s), photo scale breathe (22s), bank/sprig sway (14s/12s), petal
  drifts (24/27/29s), twinkling stars. **Entrance** follows the reference
  `inv-gate` settle animation: each element fades in with `translateY(26px)`
  + `scale(.975)` over 1.5s cubic-bezier(.22,.61,.36,1), staggered kicker 0s,
  photo .2s, names .4s, date .6s, guest .8s, button 1s (signature 1.1s). On
  tap the gate fades/scales out (`ms-gate-out`, 2.2s
  cubic-bezier(.33,0,.2,1), 0–22% hold) while the main invitation mounts
  behind it; `data-phase` moves `shut → opening → open`.
- **After open (Welcome splash)**: renders the reference splash band with
  staged timings: moon rises 3s, bank/sprig straighten 2.2s at 0.4s, halo fades
  at 2.2s, eyebrow at 2.6s, name 1 at 3.3s, `&` at 4.1s, name 2 at 4.8s, date
  lines draw at 5.8s, date at 6.2s, quote verse at 6.4s (all
  cubic-bezier(.42,.1,.32,1)).
- **Scroll reveals**: every `[data-ms-reveal]` uses the reference range
  `entry 5% cover 42%` and per-band/per-element transforms (quote `scale(1.1)`,
  countdown `scale(.86)`, events `translateY(34px) rotate(-1.5deg)`, stage
  frame `scale(.9)` / swatches `scale(0)`, gallery tiles `translate(±12px,40px)
  scale(.92)`, screen `scale(.94)`, closing photo `translateY(40px)
  scale(.94)`, couple portraits rise/crest `rotate(-30deg) scale(.4)`, etc.).
  Browsers without `animation-timeline` fall back to the existing
  IntersectionObserver + CSS transitions with the same transforms.
- **Scroll ornaments**: ornaments carry the reference `data-orn` behaviour
  (`lean` +8°/-6°/-8° pivots, `swing`, `travel`, `fall`, `rise`, `lift`,
  `spin`, `open`, `turn`, `rock`, `foot`, `bloom`) on their outer wrapper via
  `view()` timelines, while the inner element keeps the reference continuous
  sway/swing/drift/fan/rock/float/spin/turn animation.
- **Moon phases**: seam moons, event moons and story moons wax on scroll
  (`@property --ms-k`, `ms-wax` view-timeline from `--ms-kf` to `--ms-kt`),
  seam lines draw (`scale .45 → 1`), and story moon marks scale `.7 → 1` with
  glow/ring fade-in. Static fallback keeps the final phase where view timelines
  are unsupported.
- Every keyframe uses individual `rotate` / `translate` / `scale` / `opacity`
  properties (no `transform` keyframes on tilted elements). Reduced motion
  disables all intro/scroll/ornament animations and forces reveals visible.

## Media, motion and accessibility

- Music: `<audio loop preload="metadata" data-warm-audio>`; the root
  `AudioWarmup` upgrades preload on the first interaction, matching the
  performance invariant. Opening the gate calls `audio.play()` inside the click
  gesture; the music toggle uses i18n labels.
- Opening video: no `src`/iframe is mounted until the guest opens; then the
  direct `<video autoPlay muted loop playsInline controls preload="metadata">`
  or the embed iframe streams. The Open button is never disabled or gated on
  media. #11 starts on the cover poster and mounts the same `film` on tap.
- Reveals: one IntersectionObserver adds `.is-in` to `[data-ms-reveal]`
  (rootMargin `0px 0px -8% 0px`, threshold 0.06). `prefers-reduced-motion` and
  `@media (scripting: none)` leave every reveal target visible.
- Motion keyframes only drive individual `rotate`, `translate`, `scale` and
  `opacity`; no `transform` keyframes on tilted ornaments. All ornament
  animations are disabled under `prefers-reduced-motion`.
- Copy uses `copyPlainText()` from `@/lib/clipboard` only; no direct
  `navigator.clipboard` / `execCommand` in the template.
- Classes are scoped under `.ms-root`; ornaments carry empty `alt` and
  `aria-hidden`; every lazy ornament image has explicit ratio metadata.
- CSS is scoped under `.ms-root`, with a `< 360px` guard and dark preview
  background `bg-[#101B3A]`.

## Assets & fonts

- 43 `.webp` ornaments in `public/templates/moonlight-sapphire/` (42 band
  ornaments + `lantern.webp` from the reference closed cover), names unchanged.
- Fonts vendored: **Prata 400** (display/script) and **Quicksand 300–700**
  (body), wired through `scripts/fetch-fonts.js`, `scripts/gen-font-css.js`,
  `public/fonts/manifest.json` and `src/app/fonts.css`.
- Thumbnail: `public/templates/moonlight-sapphire/thumbnail.webp` (9:19, from
  the local demo preview).

## Registration

- `TEMPLATE_MAP` + `TEMPLATE_CONFIGS` in `src/components/templates/index.ts`:
  2 cover slots (Sampul, Penutup), single portraits, story photos, initials
  off, sections opening_description/quote/countdown/inviting/video/story/
  gallery/gift/dresscode/rundown on, livestream/contacts off, extras true.
- `DEMO_PROPS_BY_CODE["moonlight-sapphire"]` in `demoProps.ts` (English sample
  copy, DE photos, all extras).
- Preview route `keepDemoIds` and `bg-[#101B3A]` background.
- Migration `supabase/migrations/20270102000000_moonlight_sapphire.sql`
  (category `Elegant, Floral`, sort_order 9 = next free slot, tier `Baru`,
  eligibility copied from `olan`, active).

## Verification

- [x] `npx tsc --noEmit`
- [x] `npm run audit:copy -- moonlight-sapphire` — clean, 0 allowlisted literals
- [x] `npm run audit:extras -- moonlight-sapphire` — clean
- [x] `npm run check:extra-defaults` — up to date
- [x] `npm run test:unit` — 9/9 pass
- [ ] `npm run tree:doctor` — blocked on this Windows shell (`2>/dev/null || true`
      is not valid cmd.exe syntax; the script's first two checks pass)
- [x] local preview 390×844 + 390×824 + 1440×900: scrollWidth === innerWidth,
      all 16 `data-section` blocks in order, cover Open button visible without
      scrolling, demo wishes feed (5/page), lightbox Escape/Arrow keys, demo
      submit feedback, attendance/stepper toggles, #11 click mounts the film
- [x] local state matrix: all gates/toggles off → cover, welcome, couple,
      wishes, closing only (no empty shells); `id-single` → 1 event, 1 gallery
      tile, 1 story photo, 1 swatch, no runtime errors; `id-default` → Indonesian
      defaults and `Nama` placeholder; `prefers-reduced-motion` → reveals
      opacity 1 / translate none / ornament animation none
- [x] staging migration `20270102000000_moonlight_sapphire.sql` applied and
      recorded on staging `jclolnjkjhyjilvymagr`; template row verified active
- [x] staging dry-run run `53271409107` success
- [x] staging deploy run `53271767233` success at `bcda606`; `/api/health` ok
- [x] animation follow-up PR #63 merged; staging dry-run run `53286222613`
      success and staging deploy run `53286440722` success at `c197b60`;
      staging smoke verified new closed cover (844px gate fit, no broken
      images), 2.2s gate-out opening phase, Welcome intro timings (moon rise,
      delayed eyebrow/names, final visible), scroll reveals/ornaments using
      `animation-timeline: view()`, ornament swing rotation, waxing moon
      animation, zero console errors, 390x844 no overflow; local reduced-motion
      check (`animation: none`, opacity 1) and 1440x900 welcome/gate verified
- [x] staging smoke on `https://wedding-stg.aksaraa.com/templates/
      moonlight-sapphire/preview` + couple `fikri-diana` (selected template
      switched to `moonlight-sapphire`) at 390×844 and 1440×900: all 16
      sections in order, no horizontal overflow, zero console errors, zero
      broken images, opening-video streams on open, wishes feed loaded, guest
      `?to=Budi%20%26%20Ani` resolved and RSVP dock rendered (QR chip hidden
      because `qr_code_book` gate is false on this profile)
- [x] reference alignment round 2 (PR #66, staging deploy run `53295779483`
      success at `11e222a`): cover staggered entrance, auto-playing #11 video
      (two embed iframes with autoplay=1&mute=1), Welcome quote move with
      "Dengan penuh rasa syukur" gone from the staging page, Kalimat Pembuka
      title/description only, dresscode reference palette + single "Busana
      Acara" heading, both events Grand Ballroom Hotel Majapahit / 09.00-11.00
      & 19.00-22.00 WIB, closing centered medallion seam + floral ring + footer
      after the bottom bouquet; zero console errors/broken images/overflow
- [ ] `npm run check:bilingual` on staging couple with staging env/profile
      (not run on team device; local ID default state and staging couple ID
      copy were checked separately)
- [x] `npm run tree:doctor` / Verify CI passed on GitHub Actions for PR #56-#60
