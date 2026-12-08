import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { canManageTeam, requireWoMember } from "@/lib/woAuth"
import { createInviteToken, hashInviteToken } from "@/lib/woPassword"

export const dynamic = "force-dynamic"

const ROLES = ["owner", "admin", "planner", "finance", "viewer"]

export async function GET(req: Request) {
  const guard = await requireWoMember(req)
  if (!guard.ok) return guard.res

  const { data, error } = await supabaseAdmin
    .from("organization_members")
    .select("id, name, email, role, status, last_login_at, created_at")
    .eq("organization_id", guard.member.organization_id)
    .order("created_at", { ascending: true })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ members: data || [] })
}

export async function POST(req: Request) {
  const guard = await requireWoMember(req)
  if (!guard.ok) return guard.res
  if (!canManageTeam(guard.member.role)) {
    return NextResponse.json({ error: "Hanya owner atau admin yang dapat mengundang tim." }, { status: 403 })
  }

  let body: { name?: string; email?: string; role?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }

  const email = String(body.email || "").trim().toLowerCase()
  const name = String(body.name || "").trim().slice(0, 120)
  const role = ROLES.includes(String(body.role)) ? String(body.role) : "planner"
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Email tidak valid." }, { status: 400 })
  }

  const { data: existing } = await supabaseAdmin
    .from("organization_members")
    .select("id")
    .eq("email", email)
    .maybeSingle()
  if (existing) {
    return NextResponse.json({ error: "Email ini sudah terdaftar sebagai anggota organizer." }, { status: 409 })
  }

  const { data: member, error: memberError } = await supabaseAdmin
    .from("organization_members")
    .insert({
      organization_id: guard.member.organization_id,
      email,
      name: name || null,
      role,
      status: "invited",
    })
    .select("id, name, email, role, status")
    .single()

  if (memberError || !member) {
    return NextResponse.json({ error: memberError?.message || "Gagal membuat anggota." }, { status: 500 })
  }

  const token = createInviteToken()
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
  const { error: inviteError } = await supabaseAdmin.from("organization_invites").insert({
    organization_id: guard.member.organization_id,
    member_id: member.id,
    email,
    role,
    token_hash: hashInviteToken(token),
    expires_at: expiresAt,
  })

  if (inviteError) return NextResponse.json({ error: "Gagal membuat link undangan." }, { status: 500 })

  return NextResponse.json({
    member,
    invite: { token, path: `/organizer/accept/${token}`, expires_at: expiresAt },
  })
}
