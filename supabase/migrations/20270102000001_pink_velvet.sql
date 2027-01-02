-- Register the in-house Pink Velvet template (pink-velvet): a blush floral
-- invitation — blush peony panel cover, white rose-bordered cards, MonteCarlo
-- script + Lora body + Cormorant Infant names, arch countdown, oval event
-- cards, two-column gallery, love story, rundown, gift accordion, wishes and
-- turut mengundang. All ornament art is vendored under public/templates/pink-velvet/
-- and CSS is scoped under .pv-root.
--
-- Content spec lives in TEMPLATE_CONFIGS: two semantic cover slots (Sampul,
-- Penutup), portraits on, story photos off (text-only card, like the
-- reference), initials on (the wreath monogram), livestream off, rundown on,
-- contacts off. Tier Baru, category Elegant, Floral, sort_order 1 (requested by
-- the brief), package eligibility copied from "olan". See
-- docs/REA_PINK_VELVET.md for the section contract.
INSERT INTO web_templates
  (code, name, description, preview_image_url, demo_url, sort_order, category, source_type, package_eligibility, tier, is_active, no_photo)
VALUES
  ('pink-velvet', 'Pink Velvet',
   'Undangan blush floral dengan panel bunga blush di sampul, kartu putih berbingkai mawar, tipografi MonteCarlo, hitung mundur bertata lengkung, kartu acara oval, galeri dua kolom, cerita cinta, susunan acara, hadiah, ucapan, dan turut mengundang.',
   '/templates/pink-velvet/thumbnail.webp',
   '/templates/pink-velvet/preview', 1, 'Elegant, Floral', 'inhouse',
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
