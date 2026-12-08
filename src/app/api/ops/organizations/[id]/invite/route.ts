import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { requireOpsEmployee } from "@/lib/ops-auth"
import { createInviteToken, hashInviteToken } from "@/lib/woPassword"

// POST /api/ops/organizations/[id]/invite — issue a fresh owner invite link.
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const guard = await requireOpsEmployee(req, { allowedRoles: ["admin", "sales"] })
  if (!guard.ok) return guard.res
  const { id } = await params

  let body: { member_id?: string } = {}
  try {
    body = await req.json()
  } catch {}

  const { data: member, error } = await supabaseAdmin
    .from("organization_members")
    .select("id, email, role, status, organization_id")
    .eq("organization_id", id)
    .eq("id", String(body.member_id || ""))
    .maybeSingle()

  if (error || !member) return NextResponse.json({ error: "Anggota tidak ditemukan." }, { status: 404 })
  if (member.status === "active") {
    return NextResponse.json({ error: "Anggota sudah aktif. Gunakan reset password." }, { status: 409 })
  }

  await supabaseAdmin
    .from("organization_invites")
    .delete()
    .eq("member_id", member.id)
    .is("accepted_at", null)

  const token = createInviteToken()
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
  const { error: inviteError } = await supabaseAdmin.from("organization_invites").insert({
    organization_id: id,
    member_id: member.id,
    email: member.email,
    role: member.role,
    token_hash: hashInviteToken(token),
    expires_at: expiresAt,
    created_by: guard.employee.id,
  })

  if (inviteError) return NextResponse.json({ error: "Gagal membuat link undangan." }, { status: 500 })

  return NextResponse.json({
    invite: { token, path: `/organizer/accept/${token}`, email: member.email, expires_at: expiresAt },
  })
}
