-- Register the in-house "Ayyara" template: the two-pane black/red poster
-- invitation ported from the Katsudoto "exclusive-ayyara" theme. A fixed
-- black-and-white cover pane on the left (61%, desktop) and a black scroll
-- column on the right (39%): PT Sans Narrow condensed display, Red Hat
-- Display body text, crimson #EC1D23 on #141414, and the theme's four cover
-- bands (green / red / yellow / blue) rebuilt in CSS — the reference ships
-- them as a multiply-blended PNG, not an image the template needs.
--
-- Both faces are vendored Google fonts (SIL OFL) under public/fonts. The
-- content spec lives in TEMPLATE_CONFIGS: one cover slot, portraits on,
-- story photos on, initials off (the design prints no monogram), livestream
-- on (the reference has a live section and `wedding_profiles.livestream`
-- feeds it), contacts off. The reference's Instagram filter is dropped: it
-- is outside the minimum-section contract and no profile column feeds it.
-- The reference's gift transfer-upload form is dropped (no API/schema); the
-- account card and address are rendered instead. See docs/REA_AYYARA.md.
INSERT INTO web_templates
  (code, name, description, preview_image_url, demo_url, sort_order, category, source_type, package_eligibility, tier, is_active, no_photo)
VALUES
  ('ayyara', 'Ayyara',
   'Undangan dua panel bergaya poster: foto hitam-putih di kiri, sampul dengan empat pita warna di kanan, tipografi kondensasi merah di atas hitam, cerita cinta besar, rundown bergaris, galeri berbingkai hitam, dan tampilan mobile layar penuh.',
   '/templates/ayyara/thumbnail.webp',
   '/templates/ayyara/preview', 46, 'Modern', 'inhouse',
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
