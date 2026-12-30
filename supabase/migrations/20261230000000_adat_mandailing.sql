-- Register the in-house "Mandailing Memories" template (adat-mandailing):
-- Mandailing adat invitation in merah bulang & gading. All artwork is vendored
-- under public/templates/adat-mandailing/ (asset permission: reference allows
-- redistribution) and the CSS/animations are scoped under .adat-mandailing-root.
--
-- Content spec lives in TEMPLATE_CONFIGS: 3 semantic cover slots (Sampul,
-- Kutipan, Closing), portraits on, story photos on, initials off (no monogram),
-- livestream off (omitted by brief; 16 mandatory sections only), contacts off.
-- Tier Baru, category Adat/Tradisional, sort_order 1, package eligibility copied
-- from "olan". See docs/REA_ADAT_MANDAILING.md for the section contract.
INSERT INTO web_templates
  (code, name, description, preview_image_url, demo_url, sort_order, category, source_type, package_eligibility, tier, is_active, no_photo)
VALUES
  ('adat-mandailing', 'Mandailing Memories',
   'Undangan adat Mandailing bernuansa merah bulang dan gading — ornamen sirih, payung dan bulang, bingkai merah-emas, hitung mundur bertata kalender, cerita cinta, galeri berbingkai, dan ucapan.',
   '/templates/adat-mandailing/thumbnail.webp',
   '/templates/adat-mandailing/preview', 1, 'Adat/Tradisional', 'inhouse',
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
