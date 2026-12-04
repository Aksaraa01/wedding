-- Register the in-house "Romano" template: the split-screen Roman invitation
-- ported from the Tibra "romano" theme.
--
-- Layout: the couple's photograph fills the left pane (fixed, desktop) while a
-- 450px column on the right carries the scroll — the reference's own
-- `.aside` / `.side-col` / `.main-col` contract, vendored with its compiled
-- Elementor CSS (scoped under .romano-root). Palette: deep maroon #4A080F,
-- gold #BF8C45, cream #DDBF94. Faces: Newsreader (text), Luxurious Script
-- (names / script headings), Lora (event names); all three are OFL and
-- vendored under public/fonts.
--
-- The full 16-section contract ships. Additions in the reference's own
-- language: Turut Mengundang and Susunan Acara reuse the gilded event frame.
-- Deviations (see docs/REA_ROMANO.md): the reference's bespoke RSVP form and
-- QR popup are dropped in favour of the shared InvitationOverlay dock; the
-- "Sharing Memories" (guest-photo upload) block has no schema/route in this
-- app and is not shipped; the Tibra studio footer is replaced by the Aksaraa
-- badge. The opening clip is vendored at public/templates/romano/opening.mp4
-- and the demo profile points `video_url` at it.
INSERT INTO web_templates
  (code, name, description, preview_image_url, demo_url, sort_order, category, source_type, package_eligibility, tier, is_active, no_photo)
VALUES
  ('romano', 'Romano',
   'Undangan dua panel bergaya Roma: foto pasangan memenuhi layar kiri, kolom 450px di kanan dengan tirai beludru, lampu gantung, bingkai emas, Colosseum, hitung mundur bertahta, dan galeri berbingkai emas — lengkap dengan film pembuka.',
   '/templates/romano/thumbnail.webp',
   '/templates/romano/preview', 47, 'Elegant', 'inhouse',
   '["essential","signature","prestige","elite","cetak_undangan_bonus","bonus_full_custom","dgb_sistem","dgb_pro","dgb_premium","dgb_prestige","gt"]',
   'Baru', true, false)
ON CONFLICT (code) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  preview_image_url = EXCLUDED.preview_image_url,
  demo_url = EXCLUDED.demo_url,
  sort_order = EXCLUDED.sort_order,
  category = EXCLUDED.category,
  source_type = EXCLUDED.source_type,
  package_eligibility = EXCLUDED.package_eligibility,
  tier = EXCLUDED.tier,
  is_active = EXCLUDED.is_active,
  no_photo = EXCLUDED.no_photo;
