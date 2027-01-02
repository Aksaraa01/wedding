-- Register the in-house "Moonlight Sapphire" template (moonlight-sapphire):
-- a navy starry-night invitation with gilded crescent moons, porcelain floral
-- ornaments, Prata + Quicksand typography, a moonlit circular cover, crescent
-- countdown dial, staggered circular gallery, moon-phase love story, and RSVP
-- & wishes. All ornament art is vendored under public/templates/moonlight-sapphire/
-- and CSS is scoped under .ms-root.
--
-- Content spec lives in TEMPLATE_CONFIGS: two semantic cover slots (Sampul,
-- Penutup), portraits on, story photos on, initials off, livestream off (not
-- in the 16-section contract), contacts off. Tier Baru, category Elegant,
-- Floral, sort_order 9 (the lowest free slot after the existing catalog),
-- package eligibility copied from "olan". See docs/REA_MOONLIGHT_SAPPHIRE.md
-- for the section contract.
INSERT INTO web_templates
  (code, name, description, preview_image_url, demo_url, sort_order, category, source_type, package_eligibility, tier, is_active, no_photo)
VALUES
  ('moonlight-sapphire', 'Moonlight Sapphire',
   'Undangan biru malam bertabur bintang dengan bulan sabit berlapis emas, bunga porselen, tipografi Prata, hitung mundur bertata oval, galeri lingkaran, cerita cinta bermoon phase, dan RSVP & ucapan.',
   '/templates/moonlight-sapphire/thumbnail.webp',
   '/templates/moonlight-sapphire/preview', 9, 'Elegant, Floral', 'inhouse',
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
