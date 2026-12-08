import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { requireOpsEmployee } from "@/lib/ops-auth"
import { WO_COOKIE, setSessionCookie, signSession } from "@/lib/sessionToken"

export const dynamic = "force-dynamic"

/** Support sessions are short-lived: ops enters, checks, then logs out. */
const SUPPORT_TTL_SECONDS = 2 * 60 * 60

/**
 * POST /api/ops/organizations/[id]/impersonate — open the organizer back office
 * as one of its members. Admin-only, audited in the server log, and refused
 * while the tenant or the member is not active.
 */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const guard = await requireOpsEmployee(req, { allowedRoles: ["admin"] })
  if (!guard.ok) return guard.res
  const { id } = await params

  let body: { member_id?: string } = {}
  try {
    body = await req.json()
  } catch {}

  const { data: org } = await supabaseAdmin
    .from("organizations")
    .select("id, slug, name, status, is_active")
    .eq("id", id)
    .maybeSingle()

  if (!org) return NextResponse.json({ error: "Organizer tidak ditemukan." }, { status: 404 })
  if (!org.is_active || org.status === "suspended") {
    return NextResponse.json({ error: "Organizer sedang nonaktif. Aktifkan dulu sebelum masuk." }, { status: 403 })
  }

  let member:
    | { id: string; email: string; name: string | null; role: string; status: string }
    | null = null

  if (body.member_id) {
    const { data } = await supabaseAdmin
      .from("organization_members")
      .select("id, email, name, role, status")
      .eq("organization_id", id)
      .eq("id", String(body.member_id))
      .maybeSingle()
    member = data
  } else {
    const { data } = await supabaseAdmin
      .from("organization_members")
      .select("id, email, name, role, status")
      .eq("organization_id", id)
      .eq("role", "owner")
      .eq("status", "active")
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle()
    member = data
  }

  if (!member) {
    return NextResponse.json(
      { error: "Belum ada anggota aktif. Bagikan link aktivasi owner terlebih dahulu." },
      { status: 409 },
    )
  }
  if (member.status !== "active") {
    return NextResponse.json({ error: "Anggota ini belum mengaktifkan akunnya." }, { status: 409 })
  }

  const token = await signSession(
    { sub: member.id, scope: "wo", role: member.role, org: id },
    SUPPORT_TTL_SECONDS,
  )

  console.info(
    `[ops-impersonate] employee=${guard.employee.id} org=${id} member=${member.id} role=${member.role}`,
  )

  const res = NextResponse.json({
    organization: { id: org.id, slug: org.slug, name: org.name },
    member: { id: member.id, email: member.email, name: member.name, role: member.role },
    expires_in: SUPPORT_TTL_SECONDS,
  })
  setSessionCookie(res, WO_COOKIE, token, SUPPORT_TTL_SECONDS)
  return res
}
