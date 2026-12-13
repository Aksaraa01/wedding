-- Client accounts are per organization: the same WhatsApp number may have a
-- different account (and PIN) at each organizer, independent of the direct
-- Aksaraa account (users.pin). The `users` row stays the global identity that
-- profiles/orders point at; the portal credential lives here.

CREATE TABLE IF NOT EXISTS public.client_org_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  phone text NOT NULL,
  pin text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (organization_id, phone)
);

CREATE INDEX IF NOT EXISTS client_org_accounts_user_idx
  ON public.client_org_accounts (user_id);

COMMENT ON TABLE public.client_org_accounts IS
  'Per-organization portal credential. Same phone may exist once per organization with its own PIN.';

ALTER TABLE public.client_org_accounts ENABLE ROW LEVEL SECURITY;
