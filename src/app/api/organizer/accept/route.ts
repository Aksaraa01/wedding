import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { checkRateLimit, getClientIp, rateLimited } from "@/lib/rateLimit"
import { WO_COOKIE, WO_TTL_SECONDS, setSessionCookie, signSession } from "@/lib/sessionToken"
import { hashInviteToken, hashPassword, passwordError } from "@/lib/woPassword"

export async function POST(req: Request) {
  const ip = getClientIp(req)
  const rl = checkRateLimit(`wo-accept:${ip}`, 10, 60_000)
  if (!rl.ok) return rateLimited(rl.retryAfterMs!)

  let body: { token?: string; password?: string; name?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }

  const token = String(body.token || "")
  const password = String(body.password || "")
  const name = String(body.name || "").trim().slice(0, 120)
  if (!token) return NextResponse.json({ error: "Link undangan tidak valid." }, { status: 400 })

  const pwError = passwordError(password)
  if (pwError) return NextResponse.json({ error: pwError }, { status: 400 })

  const { data, error } = await supabaseAdmin
    .from("organization_invites")
    .select(
      "id, organization_id, member_id, email, role, expires_at, accepted_at, organizations!inner (id, slug, name, status, is_active)",
    )
    .eq("token_hash", hashInviteToken(token))
    .maybeSingle()

  if (error) return NextResponse.json({ error: "Terjadi kesalahan." }, { status: 500 })

  const invite = data as unknown as
    | {
        id: string
        organization_id: string
        member_id: string
        email: string
        role: string
        expires_at: string
        accepted_at: string | null
        organizations: { id: string; slug: string; name: string; status: string; is_active: boolean } | { id: string; slug: string; name: string; status: string; is_active: boolean }[]
      }
    | null

  if (!invite) return NextResponse.json({ error: "Link undangan tidak ditemukan." }, { status: 404 })
  if (invite.accepted_at) {
    return NextResponse.json({ error: "Link undangan sudah digunakan. Silakan login." }, { status: 410 })
  }
  if (new Date(invite.expires_at).getTime() < Date.now()) {
    return NextResponse.json({ error: "Link undangan sudah kedaluwarsa." }, { status: 410 })
  }

  const org = Array.isArray(invite.organizations) ? invite.organizations[0] : invite.organizations
  if (!org || !org.is_active || org.status === "suspended") {
    return NextResponse.json({ error: "Organizer sedang tidak aktif." }, { status: 403 })
  }

  const passwordHash = await hashPassword(password)
  const now = new Date().toISOString()

  const { error: memberError } = await supabaseAdmin
    .from("organization_members")
    .update({
      password_hash: passwordHash,
      status: "active",
      ...(name ? { name } : {}),
      updated_at: now,
    })
    .eq("id", invite.member_id)
    .eq("organization_id", invite.organization_id)

  if (memberError) return NextResponse.json({ error: "Gagal mengaktifkan akun." }, { status: 500 })

  // Invalidate every outstanding link for this member, not just the one used,
  // so an old resent invite cannot reset the password afterwards.
  await supabaseAdmin
    .from("organization_invites")
    .update({ accepted_at: now })
    .eq("member_id", invite.member_id)
    .is("accepted_at", null)

  await supabaseAdmin
    .from("organizations")
    .update({ status: "active", updated_at: now })
    .eq("id", invite.organization_id)
    .in("status", ["draft", "invited"])

  const session = await signSession(
    { sub: invite.member_id, scope: "wo", role: invite.role, org: invite.organization_id },
    WO_TTL_SECONDS,
  )
  const res = NextResponse.json({
    success: true,
    organization: { id: org.id, slug: org.slug, name: org.name },
  })
  setSessionCookie(res, WO_COOKIE, session, WO_TTL_SECONDS)
  return res
}
