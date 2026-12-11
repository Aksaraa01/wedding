-- Organizer projects keep their queue when an unpaid product is cancelled, so
-- the queue needs a terminal-but-reusable state. Reactivation flips it back to
-- belum_bayar on the same row.
ALTER TABLE public.ops_queue
  DROP CONSTRAINT IF EXISTS ops_queue_status_check;

ALTER TABLE public.ops_queue
  ADD CONSTRAINT ops_queue_status_check
  CHECK (status IN ('belum_bayar','sudah_bayar','feedback_baru','feedback_progress','feedback_selesai','project_selesai','dibatalkan'));

-- Products activated after the first backfill (e.g. a manual Essential order
-- marked paid) still have no feature rows. Seed every queue that is missing
-- the features of its current package.
WITH actionable AS (
  SELECT feature_key
  FROM (VALUES
    ('premium_web'),('wish_wall'),('reservation_automation'),
    ('kolom_direct_transfer'),('qr_code_book'),('unique_link_generator'),('wa_blast')
  ) AS f(feature_key)
),
planned AS (
  SELECT q.id AS queue_id, p.id AS profile_id, a.feature_key
  FROM public.ops_queue q
  JOIN public.wedding_profiles p ON p.id = q.wedding_profile_id
  JOIN actionable a ON true
  WHERE p.package_type IS NOT NULL
    AND EXISTS (
      SELECT 1 FROM public.package_features pf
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
       SELECT 1 FROM public.package_features pf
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
  SELECT 1 FROM public.feature_actions fa
  WHERE fa.ops_queue_id = pl.queue_id AND fa.feature_key = pl.feature_key
);
