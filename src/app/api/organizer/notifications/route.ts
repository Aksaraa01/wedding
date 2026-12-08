import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { requireWoMember } from "@/lib/woAuth"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const guard = await requireWoMember(req)
  if (!guard.ok) return guard.res

  const { data, error } = await supabaseAdmin
    .from("organization_notifications")
    .select("id, type, title, body, href, metadata, read_at, created_at")
    .eq("organization_id", guard.member.organization_id)
    .or(`member_id.eq.${guard.member.id},member_id.is.null`)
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
  const guard = await requireWoMember(req)
  if (!guard.ok) return guard.res

  let body: { id?: string; all?: boolean }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }

  const query = supabaseAdmin
    .from("organization_notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("organization_id", guard.member.organization_id)
    .or(`member_id.eq.${guard.member.id},member_id.is.null`)
    .is("read_at", null)

  const { error } = body.all ? await query : await query.eq("id", String(body.id || ""))
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
