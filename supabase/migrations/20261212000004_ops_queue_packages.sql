-- One ops queue item per organizer package that contains an Aksaraa product.
-- Direct (non-organizer) customers keep one profile-level row.

ALTER TABLE public.ops_queue
  ADD COLUMN IF NOT EXISTS profile_package_id uuid
    REFERENCES public.profile_packages(id) ON DELETE SET NULL;

CREATE UNIQUE INDEX IF NOT EXISTS ops_queue_profile_package_key
  ON public.ops_queue (profile_package_id)
  WHERE profile_package_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS ops_queue_profile_idx
  ON public.ops_queue (wedding_profile_id, profile_package_id);

-- Backfill organizer projects: move the existing profile-level row onto the
-- primary package with a product, then create sibling rows for the rest.
WITH product_pkgs AS (
  SELECT pp.id, pp.profile_id, pp.is_primary, pp.created_at
  FROM public.profile_packages pp
  JOIN public.wo_packages wp ON wp.id = pp.wo_package_id
  WHERE wp.entitlement_package_code IS NOT NULL
     OR jsonb_array_length(COALESCE(wp.included_package_codes, '[]'::jsonb)) > 0
),
base_queue AS (
  SELECT DISTINCT ON (q.wedding_profile_id)
    q.wedding_profile_id, q.id, q.status, q.sla_started_at, q.assigned_to
  FROM public.ops_queue q
  JOIN public.wedding_profiles w ON w.id = q.wedding_profile_id
  WHERE w.organization_id IS NOT NULL
  ORDER BY q.wedding_profile_id, q.created_at
)
UPDATE public.ops_queue q
SET profile_package_id = p.id
FROM base_queue b
JOIN LATERAL (
  SELECT p2.id
  FROM product_pkgs p2
  WHERE p2.profile_id = b.wedding_profile_id
  ORDER BY p2.is_primary DESC, p2.created_at
  LIMIT 1
) p ON true
WHERE q.id = b.id
  AND q.profile_package_id IS NULL;

WITH product_pkgs AS (
  SELECT pp.id, pp.profile_id
  FROM public.profile_packages pp
  JOIN public.wo_packages wp ON wp.id = pp.wo_package_id
  WHERE wp.entitlement_package_code IS NOT NULL
     OR jsonb_array_length(COALESCE(wp.included_package_codes, '[]'::jsonb)) > 0
),
base_queue AS (
  SELECT DISTINCT ON (q.wedding_profile_id)
    q.wedding_profile_id, q.status, q.sla_started_at, q.assigned_to
  FROM public.ops_queue q
  JOIN public.wedding_profiles w ON w.id = q.wedding_profile_id
  WHERE w.organization_id IS NOT NULL
  ORDER BY q.wedding_profile_id, q.created_at
)
INSERT INTO public.ops_queue (wedding_profile_id, profile_package_id, status, sla_started_at, assigned_to)
SELECT p.profile_id, p.id, b.status, b.sla_started_at, b.assigned_to
FROM product_pkgs p
JOIN base_queue b ON b.wedding_profile_id = p.profile_id
WHERE NOT EXISTS (
  SELECT 1 FROM public.ops_queue q WHERE q.profile_package_id = p.id
);

COMMENT ON COLUMN public.ops_queue.profile_package_id IS
  'One queue item per organizer package with an Aksaraa product; null for direct customers.';
