-- Client-facing notifications for the couple portal, plus their push subscriptions.

CREATE TABLE IF NOT EXISTS public.client_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  wedding_profile_id uuid NOT NULL REFERENCES public.wedding_profiles(id) ON DELETE CASCADE,
  type varchar(40) NOT NULL DEFAULT 'system',
  title varchar NOT NULL,
  body text,
  href text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS client_notifications_profile_idx
  ON public.client_notifications (wedding_profile_id, created_at DESC);

CREATE INDEX IF NOT EXISTS client_notifications_unread_idx
  ON public.client_notifications (wedding_profile_id, read_at);

COMMENT ON TABLE public.client_notifications IS
  'Notifications shown to the couple at /portal/{slug}/{id}. Every read and write is filtered by the wedding_profile_id of the signed couple session.';

CREATE TABLE IF NOT EXISTS public.client_push_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  wedding_profile_id uuid NOT NULL REFERENCES public.wedding_profiles(id) ON DELETE CASCADE,
  endpoint text NOT NULL UNIQUE,
  p256dh text,
  auth text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS client_push_subscriptions_profile_idx
  ON public.client_push_subscriptions (wedding_profile_id);
