-- The ops workspace shows one card per feature_actions row. Direct
-- registrations seed those rows in /api/submit-registration, but organizer
-- projects were created without them, so a paid package rendered
-- "Tidak ada fitur untuk paket ini". Seed every queue that is missing rows for
-- the features its current package includes, using the same feature set as
-- getSelections() (content features + galeri add-on + undangan fisik).
WITH actionable AS (
  SELECT feature_key
  FROM (VALUES
    ('premium_web'),
    ('wish_wall'),
    ('reservation_automation'),
    ('kolom_direct_transfer'),
    ('qr_code_book'),
    ('unique_link_generator'),
    ('wa_blast')
  ) AS f(feature_key)
),
planned AS (
  SELECT q.id AS queue_id, p.id AS profile_id, a.feature_key
  FROM public.ops_queue q
  JOIN public.wedding_profiles p ON p.id = q.wedding_profile_id
  JOIN actionable a ON true
  WHERE p.package_type IS NOT NULL
    AND EXISTS (
      SELECT 1
      FROM public.package_features pf
      WHERE pf.package_code = p.package_type
        AND pf.feature_code = a.feature_key
        AND pf.is_included = true
    )
  UNION
  SELECT q.id, p.id, 'galeri_foto_tamu'
  FROM public.ops_queue q
  JOIN public.wedding_profiles p ON p.id = q.wedding_profile_id
  WHERE p.galeri_addon = true
     OR EXISTS (
       SELECT 1
       FROM public.package_features pf
       WHERE pf.package_code = p.package_type
         AND pf.feature_code = 'galeri_foto_tamu'
         AND pf.is_included = true
     )
  UNION
  SELECT q.id, p.id, 'undangan_fisik'
  FROM public.ops_queue q
  JOIN public.wedding_profiles p ON p.id = q.wedding_profile_id
  WHERE p.undangan_fisik = true
)
INSERT INTO public.feature_actions (ops_queue_id, wedding_profile_id, feature_key, status)
SELECT pl.queue_id, pl.profile_id, pl.feature_key, 'butuh_tindakan'
FROM planned pl
WHERE NOT EXISTS (
  SELECT 1
  FROM public.feature_actions fa
  WHERE fa.ops_queue_id = pl.queue_id
    AND fa.feature_key = pl.feature_key
);
