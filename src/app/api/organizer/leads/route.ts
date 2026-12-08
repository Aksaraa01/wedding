import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { requireWoMember } from "@/lib/woAuth"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const guard = await requireWoMember(req)
  if (!guard.ok) return guard.res

  const { data, error } = await supabaseAdmin
    .from("organization_leads")
    .select("id, name, bride_name, groom_name, email, phone, wedding_date, guest_count, package_interest, message, source, status, created_at")
    .eq("organization_id", guard.member.organization_id)
    .order("created_at", { ascending: false })
    .limit(200)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ leads: data || [] })
}

export async function PATCH(req: Request) {
  const guard = await requireWoMember(req)
  if (!guard.ok) return guard.res
  if (guard.member.role === "viewer") {
    return NextResponse.json({ error: "Peran Anda hanya dapat melihat." }, { status: 403 })
  }

  let body: { id?: string; status?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }

  const status = String(body.status || "")
  if (!["new", "contacted", "converted", "closed"].includes(status)) {
    return NextResponse.json({ error: "Status lead tidak valid." }, { status: 400 })
  }

  const { data, error } = await supabaseAdmin
    .from("organization_leads")
    .update({ status })
    .eq("id", String(body.id || ""))
    .eq("organization_id", guard.member.organization_id)
    .select("*")
    .single()

  if (error || !data) return NextResponse.json({ error: "Gagal memperbarui lead." }, { status: 500 })
  return NextResponse.json({ lead: data })
}
