-- Organizer projects with a settled Aksaraa order belong in "sudah_bayar" even
-- when the client's own payment to the organizer is still DP or unpaid. The
-- queue is the Aksaraa side and must not read wedding_profiles.payment_status.
UPDATE public.ops_queue q
SET status = 'sudah_bayar'
WHERE q.status IN ('belum_bayar', 'dibatalkan')
  AND EXISTS (
    SELECT 1 FROM public.organizer_orders o
    WHERE o.wedding_profile_id = q.wedding_profile_id
      AND o.status = 'paid'
  )
  AND NOT EXISTS (
    SELECT 1 FROM public.organizer_orders o
    WHERE o.wedding_profile_id = q.wedding_profile_id
      AND o.status = 'pending_payment'
  );

-- A paid invitation order should also restore package_type if a prior package
-- change had cleared it.
UPDATE public.wedding_profiles p
SET package_type = o.package_code
FROM public.organizer_orders o
WHERE o.wedding_profile_id = p.id
  AND o.status = 'paid'
  AND o.package_code IN ('essential', 'signature', 'prestige', 'elite')
  AND p.package_type IS NULL;
