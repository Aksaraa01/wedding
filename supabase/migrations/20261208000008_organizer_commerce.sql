-- Organizer reseller orders, project entitlements, commissions, and payouts.

CREATE TABLE IF NOT EXISTS public.organizer_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  wedding_profile_id uuid NOT NULL REFERENCES public.wedding_profiles(id) ON DELETE CASCADE,
  package_code varchar(60) NOT NULL REFERENCES public.packages(code),
  price numeric(12,0) NOT NULL DEFAULT 0,
  commission_amount numeric(12,0) NOT NULL DEFAULT 0,
  net_amount numeric(12,0) NOT NULL DEFAULT 0,
  status varchar(20) NOT NULL DEFAULT 'pending_payment',
  source varchar(20) NOT NULL DEFAULT 'organizer',
  note text,
  created_by uuid REFERENCES public.organization_members(id) ON DELETE SET NULL,
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS organizer_orders_org_idx
  ON public.organizer_orders (organization_id, created_at DESC);
CREATE INDEX IF NOT EXISTS organizer_orders_project_idx
  ON public.organizer_orders (wedding_profile_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.organizer_commissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  order_id uuid NOT NULL UNIQUE REFERENCES public.organizer_orders(id) ON DELETE CASCADE,
  amount numeric(12,0) NOT NULL DEFAULT 0,
  status varchar(20) NOT NULL DEFAULT 'accrued',
  accrued_at timestamptz NOT NULL DEFAULT now(),
  paid_at timestamptz,
  payout_id uuid
);

CREATE INDEX IF NOT EXISTS organizer_commissions_org_idx
  ON public.organizer_commissions (organization_id, status);

CREATE TABLE IF NOT EXISTS public.organizer_payouts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  amount numeric(12,0) NOT NULL DEFAULT 0,
  period_start date,
  period_end date,
  status varchar(20) NOT NULL DEFAULT 'pending',
  reference text,
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.project_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  wedding_profile_id uuid NOT NULL REFERENCES public.wedding_profiles(id) ON DELETE CASCADE,
  package_code varchar(60) NOT NULL REFERENCES public.packages(code),
  order_id uuid REFERENCES public.organizer_orders(id) ON DELETE SET NULL,
  status varchar(20) NOT NULL DEFAULT 'active',
  activated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (wedding_profile_id, package_code)
);

CREATE INDEX IF NOT EXISTS project_products_profile_idx
  ON public.project_products (wedding_profile_id, status);

COMMENT ON TABLE public.organizer_orders IS
  'Organizer resells an Aksaraa product at the official price; commission is snapshotted at creation.';
COMMENT ON TABLE public.project_products IS
  'Aksaraa entitlement attached to a project after an order is paid.';
