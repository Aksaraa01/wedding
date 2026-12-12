import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { COUPLE_COOKIE, getSessionToken, verifySession } from "@/lib/sessionToken"

export type PortalProfile = {
  id: string
  organization_id: string | null
  slug: string
}

/** Verify the signed couple session owns this profile before any client write. */
export async function requireCoupleProfile(
  req: Request,
  profileId: string,
): Promise<{ ok: true; profile: PortalProfile } | { ok: false; res: NextResponse }> {
  const session = await verifySession(getSessionToken(req, COUPLE_COOKIE), "couple")
  if (!session || session.sub !== profileId) {
    return { ok: false, res: NextResponse.json({ error: "Sesi klien tidak valid. Silakan login ulang." }, { status: 401 }) }
  }

  const { data: profile } = await supabaseAdmin
    .from("wedding_profiles")
    .select("id, organization_id, slug")
    .eq("id", profileId)
    .maybeSingle()

  if (!profile) return { ok: false, res: NextResponse.json({ error: "Proyek tidak ditemukan." }, { status: 404 }) }
  return { ok: true, profile: profile as PortalProfile }
}

/**
 * Resolve a couple session to the global identity (`users.id`).
 * Tokens issued before the user-scoped switch carry a `wedding_profiles.id`
 * instead, so both shapes must keep working until those tokens expire.
 */
export async function resolveCoupleUser(
  req: Request,
): Promise<{ userId: string; legacyProfileId: string | null } | null> {
  const session = await verifySession(getSessionToken(req, COUPLE_COOKIE), "couple")
  if (!session?.sub) return null

  const { data: user } = await supabaseAdmin.from("users").select("id").eq("id", session.sub).maybeSingle()
  if (user) return { userId: user.id, legacyProfileId: null }
  const { data: profile } = await supabaseAdmin
    .from("wedding_profiles")
    .select("id, user_id")
    .eq("id", session.sub)
    .maybeSingle()
  if (profile?.user_id) return { userId: profile.user_id, legacyProfileId: profile.id }
  return null
}
