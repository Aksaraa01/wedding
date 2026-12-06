-- Register the in-house "Florea" template: the forest-garden invitation
-- ported from the Tibra "FLOREA THEME" reference. A fixed photograph on the
-- left and a 450 px scroll column on the right (desktop), cream paper and moss
-- green panels, Cambo prose, Dancing Script names, Merriweather uppercase
-- labels, oxblood #911616, vendored forest/flower/waterfall artwork and the
-- reference's opening film (re-encoded to 608x1080, ~3.5 MB).
--
-- Content spec in TEMPLATE_CONFIGS: two cover slots (portrait cover + desktop
-- side photo), portraits on, story photos on, initials on, livestream on (the
-- reference has a live section and `wedding_profiles.livestream` feeds it),
-- contacts off. The reference's RSVP form is not a section (§0.5 rule 4):
-- wishes take its surface and attendance lives in InvitationOverlay. The
-- reference's "Sharing Memories" upload block and QR check-in section are
-- omitted (no template-level guest-photo surface; QR lives in the dock) —
-- recorded in docs/REA_FLOREA.md.
--
-- preview_image_url is the absolute CDN URL, like every other in-house row:
-- the bare origin path `/templates/florea/thumbnail.webp` had already been
-- cached as a 404 at the edge (30-day /templates/* rule), so the versioned
-- query is what browsers actually receive.
INSERT INTO web_templates
  (code, name, description, preview_image_url, demo_url, sort_order, category, source_type, package_eligibility, tier, is_active, no_photo)
VALUES
  ('florea', 'Florea',
   'Undangan taman hutan: film pembuka, sampul berfoto, kertas krem bertekstur dan lumut hijau, ornamen bunga serta air terjun, potret mempelai berbingkai mutiara, hitung mundur, galeri, dan ucapan.',
   'https://cdn.aksaraa.com/templates/florea/thumbnail.webp?v=2',
   '/templates/florea/preview', 47, 'Floral', 'inhouse',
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
