-- Organizer notifications + installable-app notification preferences.

CREATE TABLE IF NOT EXISTS public.organization_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  member_id uuid REFERENCES public.organization_members(id) ON DELETE CASCADE,
  type varchar(40) NOT NULL DEFAULT 'system',
  title varchar NOT NULL,
  body text,
  href text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS organization_notifications_org_idx
  ON public.organization_notifications (organization_id, created_at DESC);
CREATE INDEX IF NOT EXISTS organization_notifications_member_idx
  ON public.organization_notifications (member_id, read_at);

ALTER TABLE public.organization_members
  ADD COLUMN IF NOT EXISTS notification_prefs jsonb NOT NULL DEFAULT '{"in_app":true,"browser":false}'::jsonb;

CREATE TABLE IF NOT EXISTS public.organization_push_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  member_id uuid NOT NULL REFERENCES public.organization_members(id) ON DELETE CASCADE,
  endpoint text NOT NULL UNIQUE,
  p256dh text,
  auth text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS organization_push_subscriptions_member_idx
  ON public.organization_push_subscriptions (member_id);

COMMENT ON TABLE public.organization_notifications IS
  'In-app notifications scoped to one organizer. member_id = recipient; all queries filter by the signed WO session.';
