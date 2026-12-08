import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { requireWoMember } from "@/lib/woAuth"

export const dynamic = "force-dynamic"

export async function POST(req: Request) {
  const guard = await requireWoMember(req)
  if (!guard.ok) return guard.res

  let body: {
    endpoint?: string
    keys?: { p256dh?: string; auth?: string }
    prefs?: { in_app?: boolean; browser?: boolean }
  }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }

  if (body.prefs) {
    await supabaseAdmin
      .from("organization_members")
      .update({
        notification_prefs: {
          in_app: body.prefs.in_app !== false,
          browser: body.prefs.browser === true,
        },
        updated_at: new Date().toISOString(),
      })
      .eq("id", guard.member.id)
      .eq("organization_id", guard.member.organization_id)
  }

  if (body.endpoint) {
    const { error } = await supabaseAdmin.from("organization_push_subscriptions").upsert(
      {
        organization_id: guard.member.organization_id,
        member_id: guard.member.id,
        endpoint: body.endpoint,
        p256dh: body.keys?.p256dh || null,
        auth: body.keys?.auth || null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "endpoint" },
    )
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
