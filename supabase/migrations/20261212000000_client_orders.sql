-- Organizer client e-commerce: an order is the checkout/payment document, its
-- items are organizer packages, and its drafts become real projects when the
-- organizer confirms them. Additive only.

CREATE TABLE IF NOT EXISTS public.client_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  -- Null until the visitor claims the order (website) or immediately set when
  -- an authenticated client (portal) places it.
  user_id uuid REFERENCES public.users(id) ON DELETE SET NULL,
  phone text NOT NULL,
  contact_name varchar,
  source varchar(16) NOT NULL DEFAULT 'website'
    CHECK (source IN ('website', 'portal')),
  status varchar(24) NOT NULL DEFAULT 'unclaimed'
    CHECK (status IN ('unclaimed', 'pending', 'confirmed', 'partially_confirmed', 'cancelled')),
  event_mode varchar(20) NOT NULL DEFAULT 'same_date'
    CHECK (event_mode IN ('same_date', 'different_dates')),
  vertical varchar(24) NOT NULL DEFAULT 'wedding',
  total numeric(12,0) NOT NULL DEFAULT 0,
  payment_status varchar(16) NOT NULL DEFAULT 'UNPAID'
    CHECK (payment_status IN ('UNPAID', 'PARTIAL_DP', 'FULLY_PAID')),
  dp_amount numeric(12,0) NOT NULL DEFAULT 0,
  payment_method text,
  payment_note text,
  notes text,
  idempotency_key text,
  claim_token_hash text,
  claim_expires_at timestamptz,
  claimed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS client_orders_idempotency_key
  ON public.client_orders (idempotency_key)
  WHERE idempotency_key IS NOT NULL;
CREATE INDEX IF NOT EXISTS client_orders_org_idx
  ON public.client_orders (organization_id, status, claimed_at DESC);
CREATE INDEX IF NOT EXISTS client_orders_user_idx
  ON public.client_orders (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS client_orders_phone_idx
  ON public.client_orders (phone, status);
CREATE INDEX IF NOT EXISTS client_orders_claim_token_idx
  ON public.client_orders (claim_token_hash)
  WHERE claim_token_hash IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.client_order_drafts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.client_orders(id) ON DELETE CASCADE,
  name varchar NOT NULL,
  event_type varchar(24) NOT NULL DEFAULT 'wedding',
  event_date date,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  status varchar(16) NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'confirmed', 'cancelled')),
  wedding_profile_id uuid REFERENCES public.wedding_profiles(id) ON DELETE SET NULL,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS client_order_drafts_order_idx
  ON public.client_order_drafts (order_id, sort_order);

CREATE TABLE IF NOT EXISTS public.client_order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.client_orders(id) ON DELETE CASCADE,
  wo_package_id uuid REFERENCES public.wo_packages(id) ON DELETE SET NULL,
  package_name varchar NOT NULL,
  unit_price numeric(12,0) NOT NULL DEFAULT 0,
  qty integer NOT NULL DEFAULT 1 CHECK (qty > 0),
  subtotal numeric(12,0) NOT NULL DEFAULT 0,
  event_date date,
  draft_project_id uuid REFERENCES public.client_order_drafts(id) ON DELETE SET NULL,
  wedding_profile_id uuid REFERENCES public.wedding_profiles(id) ON DELETE SET NULL,
  status varchar(16) NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'confirmed', 'cancelled')),
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS client_order_items_order_idx
  ON public.client_order_items (order_id, sort_order);
CREATE INDEX IF NOT EXISTS client_order_items_profile_idx
  ON public.client_order_items (wedding_profile_id);
CREATE INDEX IF NOT EXISTS client_order_items_draft_idx
  ON public.client_order_items (draft_project_id);

-- Packages attached to a confirmed project. A WO project can carry several
-- organizer packages even though the invitation entitlement is a single one.
CREATE TABLE IF NOT EXISTS public.profile_packages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL REFERENCES public.wedding_profiles(id) ON DELETE CASCADE,
  wo_package_id uuid REFERENCES public.wo_packages(id) ON DELETE SET NULL,
  package_name varchar NOT NULL,
  price numeric(12,0) NOT NULL DEFAULT 0,
  qty integer NOT NULL DEFAULT 1 CHECK (qty > 0),
  is_primary boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS profile_packages_profile_package_key
  ON public.profile_packages (profile_id, wo_package_id);
CREATE UNIQUE INDEX IF NOT EXISTS profile_packages_profile_name_key
  ON public.profile_packages (profile_id, package_name)
  WHERE wo_package_id IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS profile_packages_one_primary
  ON public.profile_packages (profile_id)
  WHERE is_primary;

-- DP/paid allocation per order item. The order keeps the total payment status;
-- this table records how much of it belongs to each project item.
CREATE TABLE IF NOT EXISTS public.client_order_item_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_item_id uuid NOT NULL REFERENCES public.client_order_items(id) ON DELETE CASCADE,
  amount numeric(12,0) NOT NULL DEFAULT 0,
  paid_at timestamptz NOT NULL DEFAULT now(),
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS client_order_item_payments_item_idx
  ON public.client_order_item_payments (order_item_id);

COMMENT ON TABLE public.client_orders IS
  'Organizer checkout + payment document. One order -> many draft projects; a draft becomes one wedding_profiles row on confirmation.';
COMMENT ON TABLE public.client_order_items IS
  'Organizer package line on an order. Unit price is snapshotted at submit time.';
COMMENT ON TABLE public.client_order_drafts IS
  'Editable proposed project inside an order. Organizer merges/splits/renames before confirming.';
COMMENT ON TABLE public.profile_packages IS
  'Organizer packages attached to a confirmed project (one project can include several).';
COMMENT ON TABLE public.client_order_item_payments IS
  'Per-item allocation of the order DP/payment, default proportional to the subtotal.';
COMMENT ON COLUMN public.client_orders.claim_token_hash IS
  'SHA-256 hash of the one-time order claim token. Cleared after claiming.';
