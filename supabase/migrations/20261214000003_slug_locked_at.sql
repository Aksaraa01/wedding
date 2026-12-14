-- The public slug is minted when the invitation is first published and then
-- frozen, so editing the couple names never moves a shared link.
ALTER TABLE public.wedding_profiles
  ADD COLUMN IF NOT EXISTS slug_locked_at timestamptz;
