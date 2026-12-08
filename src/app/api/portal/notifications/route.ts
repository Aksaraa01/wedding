import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { requireCoupleProfile } from "@/lib/portalAuth"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const profileId = new URL(req.url).searchParams.get("profileId") || ""
  if (!profileId) return NextResponse.json({ error: "Proyek tidak valid." }, { status: 400 })

  const guard = await requireCoupleProfile(req, profileId)
  if (!guard.ok) return guard.res

  const { data, error } = await supabaseAdmin
    .from("client_notifications")
    .select("id, type, title, body, href, metadata, read_at, created_at")
    .eq("wedding_profile_id", guard.profile.id)
    .order("created_at", { ascending: false })
    .limit(40)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  const notifications = data || []
  return NextResponse.json({
    notifications,
    unread: notifications.filter((n) => !n.read_at).length,
  })
}

export async function PATCH(req: Request) {
  let body: { profileId?: string; id?: string; all?: boolean }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }

  const profileId = String(body.profileId || "")
  if (!profileId) return NextResponse.json({ error: "Proyek tidak valid." }, { status: 400 })

  const guard = await requireCoupleProfile(req, profileId)
  if (!guard.ok) return guard.res

  const query = supabaseAdmin
    .from("client_notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("wedding_profile_id", guard.profile.id)
    .is("read_at", null)

  const { error } = body.all ? await query : await query.eq("id", String(body.id || ""))
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
