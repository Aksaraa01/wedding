-- Per-organizer commission overrides. The global package_commissions row stays
-- as the default for organizers without an override.

CREATE TABLE IF NOT EXISTS public.organization_commissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  package_code varchar(60) NOT NULL REFERENCES public.packages(code) ON DELETE CASCADE,
  percent numeric(5,2) NOT NULL DEFAULT 20,
  max_amount numeric(12,0) NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (organization_id, package_code)
);

CREATE INDEX IF NOT EXISTS organization_commissions_org_idx
  ON public.organization_commissions (organization_id);

COMMENT ON TABLE public.organization_commissions IS
  'Ops-owned commission override per organizer. Missing rows fall back to package_commissions.';
