-- Organizer client claiming: one-time link, project-scoped PIN, payment details.

ALTER TABLE public.wedding_profiles
  ADD COLUMN IF NOT EXISTS access_pin text,
  ADD COLUMN IF NOT EXISTS claimed_at timestamptz,
  ADD COLUMN IF NOT EXISTS claim_token_hash text,
  ADD COLUMN IF NOT EXISTS claim_expires_at timestamptz,
  ADD COLUMN IF NOT EXISTS claim_sent_at timestamptz,
  ADD COLUMN IF NOT EXISTS payment_method text,
  ADD COLUMN IF NOT EXISTS payment_note text,
  ADD COLUMN IF NOT EXISTS dp_amount numeric(12,0) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS paid_at timestamptz;

COMMENT ON COLUMN public.wedding_profiles.access_pin IS
  'Project-scoped 6-digit PIN set by the couple at claim. Never the global users.pin.';
COMMENT ON COLUMN public.wedding_profiles.claim_token_hash IS
  'SHA-256 hash of the one-time claim token. Cleared after claiming.';

CREATE INDEX IF NOT EXISTS wedding_profiles_claim_token_idx
  ON public.wedding_profiles (claim_token_hash)
  WHERE claim_token_hash IS NOT NULL;

-- Existing projects keep working: their project PIN mirrors the global PIN they
-- already use, and they count as claimed.
UPDATE public.wedding_profiles wp
SET access_pin = u.pin,
    claimed_at = COALESCE(wp.claimed_at, wp.created_at, now())
FROM public.users u
WHERE wp.user_id = u.id
  AND wp.access_pin IS NULL;
