import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { requireCoupleProfile } from "@/lib/portalAuth"

export const dynamic = "force-dynamic"

export async function POST(req: Request) {
  let body: {
    profileId?: string
    endpoint?: string
    keys?: { p256dh?: string; auth?: string }
  }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }

  const profileId = String(body.profileId || "")
  if (!profileId) return NextResponse.json({ error: "Proyek tidak valid." }, { status: 400 })

  const guard = await requireCoupleProfile(req, profileId)
  if (!guard.ok) return guard.res
  if (!guard.profile.organization_id) {
    return NextResponse.json({ error: "Proyek tidak terhubung ke organizer." }, { status: 400 })
  }
  if (!body.endpoint) return NextResponse.json({ success: true })

  const { error } = await supabaseAdmin.from("client_push_subscriptions").upsert(
    {
      organization_id: guard.profile.organization_id,
      wedding_profile_id: guard.profile.id,
      endpoint: body.endpoint,
      p256dh: body.keys?.p256dh || null,
      auth: body.keys?.auth || null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "endpoint" },
  )
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ success: true })
}
