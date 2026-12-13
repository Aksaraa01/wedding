-- Review gate for organizer orders and package changes.
-- Payment and package changes stay pending until ops approves them.

CREATE TABLE IF NOT EXISTS public.organizer_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  wedding_profile_id uuid NOT NULL REFERENCES public.wedding_profiles(id) ON DELETE CASCADE,
  kind varchar(16) NOT NULL CHECK (kind IN ('payment', 'package')),
  status varchar(16) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'rejected')),
  order_id uuid REFERENCES public.organizer_orders(id) ON DELETE SET NULL,
  profile_package_id uuid REFERENCES public.profile_packages(id) ON DELETE SET NULL,
  from_wo_package_id uuid REFERENCES public.wo_packages(id) ON DELETE SET NULL,
  to_wo_package_id uuid REFERENCES public.wo_packages(id) ON DELETE SET NULL,
  from_product_code varchar(60),
  to_product_code varchar(60),
  amount numeric(12,0) NOT NULL DEFAULT 0,
  note text,
  review_note text,
  reviewed_by uuid REFERENCES public.employees(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  created_by uuid REFERENCES public.organization_members(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS organizer_reviews_status_idx
  ON public.organizer_reviews (status, created_at DESC);
CREATE INDEX IF NOT EXISTS organizer_reviews_org_idx
  ON public.organizer_reviews (organization_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS organizer_reviews_profile_idx
  ON public.organizer_reviews (wedding_profile_id, kind, status);
CREATE INDEX IF NOT EXISTS organizer_reviews_package_idx
  ON public.organizer_reviews (profile_package_id, status);

COMMENT ON TABLE public.organizer_reviews IS
  'Ops review gate: manual payment submissions and package swaps that change the Aksaraa product.';
