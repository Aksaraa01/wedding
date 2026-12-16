-- Publish the in-house "British Garden" template in production.
--
-- The original registration (20261208000010_british_garden.sql) shipped with
-- `is_active = false` while the design was still being verified, and the
-- production database has the migration version recorded but no matching
-- web_templates row (so the template never appears on /templates or in the
-- dashboard picker). This forward migration re-registers the row with the same
-- metadata as staging and opens it for sale. Kept separate from the original
-- file so a fresh `db reset` still ends with the template active.
INSERT INTO web_templates
  (code, name, description, preview_image_url, demo_url, sort_order, category, source_type, package_eligibility, tier, is_active, no_photo)
VALUES
  ('british-garden', 'British Garden',
   'Undangan taman Inggris: panel foto di kiri, kertas krem bertekstur, bingkai cermin barok, ornamen bunga cat air, hitung mundur berbingkai, dan catatan cinta di kertas cokelat.',
   '/templates/british-garden/thumbnail.webp',
   '/templates/british-garden/preview', 1, 'Elegant, Floral', 'inhouse',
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
