-- Register the in-house "British Garden" template: the Katsudoto
-- "exclusive cassie" split-screen invitation — a fixed cover pane on the left
-- (couple photo behind a soft oval card) and a scrolling cream paper column on
-- the right, dressed with baroque mirror frames, wisteria/rose watercolour
-- borders, a garden-arch event card, a framed countdown, a brown-paper wish
-- wall and a manor-house closing. Every ornament is vendored under
-- public/templates/british-garden/ and referenced through assets.ts; the
-- reference's Playwrite US Trad / Ibarra Real Nova faces are vendored Google
-- fonts (OFL).
--
-- Content spec lives in TEMPLATE_CONFIGS: two cover slots (the framed portrait
-- and the desktop pane photo), portraits on, story photos on, initials on (the
-- cover/footnote can print the couple monogram), livestream off (not in the
-- 16-section contract), contacts off. See docs/REA_BRITISH_GARDEN.md for the
-- section contract and the documented deviations.
--
-- `is_active` is FALSE on purpose (same policy as Olan): the design is ported
-- and verified on staging, but the owner has not opened it for sale yet. Flip
-- the column (not this file) when the release is approved; keeping the file
-- false means a replay or a fresh `db reset` cannot silently publish it.
INSERT INTO web_templates
  (code, name, description, preview_image_url, demo_url, sort_order, category, source_type, package_eligibility, tier, is_active, no_photo)
VALUES
  ('british-garden', 'British Garden',
   'Undangan taman Inggris: panel foto di kiri, kertas krem bertekstur, bingkai cermin barok, ornamen bunga cat air, hitung mundur berbingkai, dan catatan cinta di kertas cokelat.',
   '/templates/british-garden/thumbnail.webp',
   '/templates/british-garden/preview', 1, 'Elegant, Floral', 'inhouse',
   '["essential","signature","prestige","elite","cetak_undangan_bonus","bonus_full_custom","dgb_sistem","dgb_pro","dgb_premium","dgb_prestige","gt"]',
   'Baru', false, false)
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
