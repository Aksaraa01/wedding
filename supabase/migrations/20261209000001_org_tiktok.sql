-- Organizer identity: TikTok handle, shown on the website contact/footer and
-- available in the ops organizer forms. Instagram already exists.
ALTER TABLE public.organizations
  ADD COLUMN IF NOT EXISTS tiktok varchar(80);
