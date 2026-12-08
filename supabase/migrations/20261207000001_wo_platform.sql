-- Aksaraa Organizer (B2B wedding organizer platform)
--
-- Additive only: existing couples keep organization_id = NULL and continue to
-- behave exactly as before. A tenant (organization) owns its website, members,
-- packages, leads, and client projects (wedding_profiles.organization_id).

CREATE TABLE IF NOT EXISTS public.organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug varchar(63) NOT NULL UNIQUE,
  name varchar NOT NULL,
  legal_name varchar,
  tagline text,
  description text,
  logo_url text,
  favicon_url text,
  primary_color varchar(9) NOT NULL DEFAULT '#8D4D39',
  accent_color varchar(9) NOT NULL DEFAULT '#B89058',
  font_pair varchar(32) NOT NULL DEFAULT 'editorial',
  city varchar,
  service_area varchar,
  whatsapp varchar,
  phone varchar,
  email varchar,
  instagram varchar,
  website_url text,
  plan_code varchar NOT NULL DEFAULT 'starter',
  billing_status varchar NOT NULL DEFAULT 'trial',
  max_active_projects integer NOT NULL DEFAULT 5,
  status varchar NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'invited', 'active', 'suspended')),
  is_active boolean NOT NULL DEFAULT true,
  created_by uuid REFERENCES public.employees(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS organizations_status_idx ON public.organizations(status);
CREATE INDEX IF NOT EXISTS organizations_created_at_idx ON public.organizations(created_at DESC);

CREATE TABLE IF NOT EXISTS public.organization_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  email varchar NOT NULL,
  name varchar,
  phone varchar,
  password_hash text,
  role varchar NOT NULL DEFAULT 'owner'
    CHECK (role IN ('owner', 'admin', 'planner', 'finance', 'viewer')),
  status varchar NOT NULL DEFAULT 'invited'
    CHECK (status IN ('invited', 'active', 'disabled')),
  last_login_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS organization_members_email_key
  ON public.organization_members (lower(email));
CREATE INDEX IF NOT EXISTS organization_members_org_idx
  ON public.organization_members (organization_id);

CREATE TABLE IF NOT EXISTS public.organization_invites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  member_id uuid NOT NULL REFERENCES public.organization_members(id) ON DELETE CASCADE,
  email varchar NOT NULL,
  role varchar NOT NULL DEFAULT 'owner',
  token_hash varchar(64) NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  accepted_at timestamptz,
  created_by uuid REFERENCES public.employees(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS organization_invites_member_idx
  ON public.organization_invites (member_id);

CREATE TABLE IF NOT EXISTS public.organization_sites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL UNIQUE REFERENCES public.organizations(id) ON DELETE CASCADE,
  theme_id varchar(32) NOT NULL DEFAULT 'editorial'
    CHECK (theme_id IN ('editorial', 'garden', 'studio')),
  status varchar(16) NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'published')),
  content jsonb NOT NULL DEFAULT '{}'::jsonb,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.wo_packages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  name varchar NOT NULL,
  description text,
  price numeric NOT NULL DEFAULT 0,
  inclusions jsonb NOT NULL DEFAULT '[]'::jsonb,
  entitlement_package_code varchar REFERENCES public.packages(code) ON DELETE SET NULL,
  is_featured boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS wo_packages_org_idx
  ON public.wo_packages (organization_id, sort_order);

CREATE TABLE IF NOT EXISTS public.organization_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  name varchar NOT NULL,
  email varchar,
  phone varchar,
  wedding_date date,
  guest_count integer,
  message text,
  source varchar NOT NULL DEFAULT 'website',
  status varchar NOT NULL DEFAULT 'new'
    CHECK (status IN ('new', 'contacted', 'converted', 'closed')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS organization_leads_org_idx
  ON public.organization_leads (organization_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.project_updates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  wedding_profile_id uuid NOT NULL REFERENCES public.wedding_profiles(id) ON DELETE CASCADE,
  stage_code varchar(32),
  title varchar NOT NULL,
  body text,
  progress integer,
  visibility varchar(16) NOT NULL DEFAULT 'client'
    CHECK (visibility IN ('client', 'internal')),
  attachments jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_by uuid REFERENCES public.organization_members(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS project_updates_profile_idx
  ON public.project_updates (wedding_profile_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.project_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  wedding_profile_id uuid NOT NULL REFERENCES public.wedding_profiles(id) ON DELETE CASCADE,
  title varchar NOT NULL,
  notes text,
  due_date date,
  assignee_member_id uuid REFERENCES public.organization_members(id) ON DELETE SET NULL,
  status varchar(16) NOT NULL DEFAULT 'todo'
    CHECK (status IN ('todo', 'doing', 'done')),
  client_visible boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS project_tasks_profile_idx
  ON public.project_tasks (wedding_profile_id, status, sort_order);

-- A WO project is a normal wedding_profile with an organization attached, so
-- every existing invitation/guest/RSVP/QR feature keeps working unchanged.
ALTER TABLE public.wedding_profiles
  ADD COLUMN IF NOT EXISTS organization_id uuid REFERENCES public.organizations(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS wo_package_id uuid REFERENCES public.wo_packages(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS wo_stage varchar(32) NOT NULL DEFAULT 'new',
  ADD COLUMN IF NOT EXISTS wo_progress integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS wo_project_price numeric,
  ADD COLUMN IF NOT EXISTS wo_started_at date,
  ADD COLUMN IF NOT EXISTS wo_archived boolean NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS wedding_profiles_organization_idx
  ON public.wedding_profiles (organization_id, created_at DESC)
  WHERE organization_id IS NOT NULL;

COMMENT ON COLUMN public.wedding_profiles.organization_id IS
  'NULL = direct Aksaraa customer. Non-null = client project owned by a wedding organizer.';
COMMENT ON COLUMN public.wedding_profiles.package_type IS
  'Aksaraa invitation entitlement. WO commercial package lives in wo_package_id.';
