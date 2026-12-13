-- Kunci Perangkat ("anti-forward") for Terbatas invitation links.
--
-- A guest link may only be opened on N devices. The first N browsers that open
-- the link claim a slot; later browsers get the locked screen. The feature is
-- intentionally limited to mode Terbatas: Fleksibel links are one-link-many-
-- guests by design, so a device cap there would lock the whole guest list out.
--
-- `device_limit = 0` keeps every existing couple exactly as it is today.
-- `device_access_closed_at` is the couple's reversible emergency stop: every
-- guest invitation is blocked until they press "Buka akses" again.

ALTER TABLE public.wedding_profiles
  ADD COLUMN IF NOT EXISTS device_limit smallint NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS device_access_closed_at timestamp with time zone;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'wedding_profiles_device_limit_check'
  ) THEN
    ALTER TABLE public.wedding_profiles
      ADD CONSTRAINT wedding_profiles_device_limit_check
      CHECK (device_limit >= 0 AND device_limit <= 3);
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.guest_devices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wedding_profile_id uuid NOT NULL REFERENCES public.wedding_profiles(id) ON DELETE CASCADE,
  -- Resolved guest (Terbatas links always have one). CASCADE keeps a deleted
  -- guest from leaving a phantom slot behind.
  guest_id uuid REFERENCES public.guests(id) ON DELETE CASCADE,
  -- Stable binding key: "guest:<uuid>" (never the display name, so editing a
  -- guest's name does not hand out fresh slots).
  guest_key text NOT NULL,
  -- sha256(cookie token); the raw value never reaches the database.
  device_hash text NOT NULL,
  user_agent text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  last_seen_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT guest_devices_unique UNIQUE (wedding_profile_id, guest_key, device_hash)
);

CREATE INDEX IF NOT EXISTS idx_guest_devices_profile_key
  ON public.guest_devices (wedding_profile_id, guest_key);

CREATE INDEX IF NOT EXISTS idx_guest_devices_guest
  ON public.guest_devices (guest_id);

-- Device rows are server-only. The anon key must never be able to read device
-- hashes or burn another guest's slots through PostgREST.
ALTER TABLE public.guest_devices ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.guest_devices FROM anon, authenticated;

-- Atomic claim: the same device re-uses its row; a new device is inserted only
-- while the guest is under the current limit. The advisory lock serialises two
-- simultaneous first-opens so a limit of 1 can never admit two devices.
CREATE OR REPLACE FUNCTION public.claim_guest_device(
  p_profile_id uuid,
  p_guest_key text,
  p_guest_id uuid,
  p_device_hash text,
  p_user_agent text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_limit smallint;
  v_closed timestamptz;
  v_count integer;
  v_existing uuid;
  v_id uuid;
BEGIN
  SELECT device_limit, device_access_closed_at
    INTO v_limit, v_closed
    FROM public.wedding_profiles
   WHERE id = p_profile_id;

  IF NOT FOUND OR v_limit IS NULL OR v_limit <= 0 THEN
    RETURN jsonb_build_object('status', 'disabled');
  END IF;

  -- Couple pressed "Tutup semua akses": no slot may be handed out until they
  -- reopen. Checked inside the same statement as the claim so a close cannot
  -- be overtaken by an in-flight open.
  IF v_closed IS NOT NULL THEN
    RETURN jsonb_build_object('status', 'closed');
  END IF;

  PERFORM pg_advisory_xact_lock(
    hashtextextended(p_profile_id::text || ':' || p_guest_key, 0)
  );

  SELECT id
    INTO v_existing
    FROM public.guest_devices
   WHERE wedding_profile_id = p_profile_id
     AND guest_key = p_guest_key
     AND device_hash = p_device_hash
   LIMIT 1;

  IF v_existing IS NOT NULL THEN
    UPDATE public.guest_devices
       SET last_seen_at = now(),
           guest_id = COALESCE(p_guest_id, guest_id),
           user_agent = COALESCE(p_user_agent, user_agent)
     WHERE id = v_existing;
    RETURN jsonb_build_object('status', 'ok', 'device_id', v_existing);
  END IF;

  SELECT count(*)
    INTO v_count
    FROM public.guest_devices
   WHERE wedding_profile_id = p_profile_id
     AND guest_key = p_guest_key;

  IF v_count >= v_limit THEN
    RETURN jsonb_build_object('status', 'blocked', 'limit', v_limit, 'count', v_count);
  END IF;

  INSERT INTO public.guest_devices
    (wedding_profile_id, guest_id, guest_key, device_hash, user_agent)
  VALUES
    (p_profile_id, p_guest_id, p_guest_key, p_device_hash, p_user_agent)
  RETURNING id INTO v_id;

  RETURN jsonb_build_object(
    'status', 'ok',
    'device_id', v_id,
    'count', v_count + 1,
    'limit', v_limit
  );
END;
$$;

REVOKE ALL ON FUNCTION public.claim_guest_device(uuid, text, uuid, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.claim_guest_device(uuid, text, uuid, text, text) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_guest_device(uuid, text, uuid, text, text) TO service_role;

-- Package availability is data, not code: Signature is the minimum tier, and
-- every higher wedding / Buku Tamu Digital package carries it. Essential and
-- the print/gallery bonuses intentionally do not (upsell path).
-- Base packages live in seed data, so only attach the feature to packages that
-- already exist. Fresh `db reset` seeds them after migrations; seed.sql carries
-- the same device_lock rows.
INSERT INTO public.package_features (package_code, feature_code, is_included)
SELECT p.code, 'device_lock', true
FROM public.packages p
WHERE p.code IN (
  'signature', 'prestige', 'elite', 'bonus_full_custom',
  'dgb_sistem', 'dgb_pro', 'dgb_premium', 'dgb_prestige'
)
ON CONFLICT (package_code, feature_code) DO NOTHING;
