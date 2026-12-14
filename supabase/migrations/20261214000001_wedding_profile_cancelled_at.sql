-- A project can be cancelled with its order; the row stays for history and for
-- any Aksaraa product that was already paid.
ALTER TABLE public.wedding_profiles
  ADD COLUMN IF NOT EXISTS cancelled_at timestamptz;
