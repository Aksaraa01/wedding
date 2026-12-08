-- Aksaraa catalogue inside the organizer portal: reseller commission per product,
-- the products bundled into a WO package, and client upgrade requests.

CREATE TABLE IF NOT EXISTS public.package_commissions (
  package_code varchar(60) PRIMARY KEY REFERENCES public.packages(code) ON DELETE CASCADE,
  percent numeric(5,2) NOT NULL DEFAULT 20,
  max_amount numeric(12,0) NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.package_commissions IS
  'Reseller margin for an organizer selling an Aksaraa product at the official price: min(percent, max_amount). Ops-owned.';

INSERT INTO public.package_commissions (package_code, percent, max_amount)
SELECT v.code, 20, v.cap
FROM (
  VALUES
    ('essential', 50000),
    ('signature', 60000),
    ('prestige', 100000),
    ('elite', 120000),
    ('dgb_sistem', 140000),
    ('dgb_pro', 300000),
    ('dgb_premium', 350000),
    ('dgb_prestige', 400000),
    ('gt', 150000)
) AS v(code, cap)
JOIN public.packages p ON p.code = v.code
ON CONFLICT (package_code) DO NOTHING;

ALTER TABLE public.wo_packages
  ADD COLUMN IF NOT EXISTS included_package_codes jsonb NOT NULL DEFAULT '[]'::jsonb;

COMMENT ON COLUMN public.wo_packages.included_package_codes IS
  'Aksaraa product codes bundled into this organizer package (invitation tier, DGB tier, galeri).';

CREATE TABLE IF NOT EXISTS public.client_catalogue_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  wedding_profile_id uuid NOT NULL REFERENCES public.wedding_profiles(id) ON DELETE CASCADE,
  package_code varchar(60) NOT NULL REFERENCES public.packages(code),
  note text,
  status varchar(20) NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now(),
  resolved_at timestamptz
);

CREATE INDEX IF NOT EXISTS client_catalogue_requests_project_idx
  ON public.client_catalogue_requests (wedding_profile_id, created_at DESC);

COMMENT ON TABLE public.client_catalogue_requests IS
  'Couple asks the organizer for an Aksaraa product from the portal; the organizer applies it in the project.';
