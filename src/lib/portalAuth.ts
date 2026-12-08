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
