import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { COUPLE_COOKIE, OPS_COOKIE, WO_COOKIE, getSessionToken, verifySession } from "@/lib/sessionToken"
import { extractScannerJwt, verifyScannerJwt } from "@/lib/scannerJwt"

type Options = {
  /**
   * Accept a scanner kiosk JWT for this profile in addition to a couple/ops
   * session. Only for read routes the kiosk needs (qr-guestbook), which are
   * otherwise session-gated.
   */
  allowScanner?: boolean
}

export async function canAccessProfile(
  req: Request,
  profileId: string,
  options: Options = {},
): Promise<boolean> {
  const couple = await verifySession(getSessionToken(req, COUPLE_COOKIE), "couple")
  if (couple?.sub) {
    const { data: owner } = await supabaseAdmin
      .from("wedding_profiles")
      .select("user_id, organization_id")
      .eq("id", profileId)
      .maybeSingle()
    // Legacy tokens carry the profile id; newer ones carry users.id.
    const owns = couple.sub === profileId || (owner?.user_id && owner.user_id === couple.sub)
    const sameOrg = !couple.org || !owner?.organization_id || owner.organization_id === couple.org
    if (owns && sameOrg) return true
  }

  const ops = await verifySession(getSessionToken(req, OPS_COOKIE), "ops")
  if (ops) {
    const { data: employee } = await supabaseAdmin
      .from("employees")
      .select("id")
      .eq("id", ops.sub)
      .eq("is_active", true)
      .maybeSingle()
    if (employee) return true
  }

  // Organizer support: full edit on the organizer's own projects. The project
  // is resolved from the database, never from the session or the URL.
  const wo = await verifySession(getSessionToken(req, WO_COOKIE), "wo")
  if (wo?.org) {
    const { data: profile } = await supabaseAdmin
      .from("wedding_profiles")
      .select("organization_id")
      .eq("id", profileId)
      .maybeSingle()
    if (profile?.organization_id === wo.org) return true
  }

  if (options.allowScanner) {
    const token = extractScannerJwt(req)
    if (token) {
      const scanner = await verifyScannerJwt(token)
      if (scanner?.weddingProfileId === profileId) return true
    }
  }

  return false
}

export async function requireProfileAccess(
  req: Request,
  profileId: string,
  options: Options = {},
): Promise<NextResponse | null> {
  if (await canAccessProfile(req, profileId, options)) return null
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
}
