CREATE TABLE IF NOT EXISTS public.package_review_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  wedding_profile_id uuid NOT NULL REFERENCES public.wedding_profiles(id) ON DELETE CASCADE,
  ops_queue_id uuid REFERENCES public.ops_queue(id) ON DELETE SET NULL,
  kind text NOT NULL CHECK (kind IN ('package', 'gallery')),
  current_package_type text,
  requested_package_type text,
  current_gallery jsonb,
  requested_gallery jsonb,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  note text,
  requested_by uuid REFERENCES public.organization_members(id) ON DELETE SET NULL,
  reviewed_by uuid REFERENCES public.employees(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS package_review_requests_profile_idx
  ON public.package_review_requests (wedding_profile_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS package_review_requests_queue_idx
  ON public.package_review_requests (ops_queue_id, status);

ALTER TABLE public.package_review_requests ENABLE ROW LEVEL SECURITY;
