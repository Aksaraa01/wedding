import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { checkRateLimit, getClientIp, rateLimited } from "@/lib/rateLimit"
import { WO_COOKIE, WO_TTL_SECONDS, setSessionCookie, signSession } from "@/lib/sessionToken"
import { verifyPassword } from "@/lib/woPassword"

export async function POST(req: Request) {
  const ip = getClientIp(req)
  const ipLimit = checkRateLimit(`wo-login:${ip}`, 10, 60_000)
  if (!ipLimit.ok) return rateLimited(ipLimit.retryAfterMs!)

  let body: { email?: string; password?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }

  const email = String(body.email || "").trim().toLowerCase()
  const password = String(body.password || "")
  if (!email || !password) {
    return NextResponse.json({ error: "Email dan password wajib diisi." }, { status: 400 })
  }

  const emailLimit = checkRateLimit(`wo-login-email:${email}`, 8, 60_000)
  if (!emailLimit.ok) return rateLimited(emailLimit.retryAfterMs!)

  const { data, error } = await supabaseAdmin
    .from("organization_members")
    .select(
      "id, organization_id, email, name, role, status, password_hash, organizations!inner (id, slug, name, status, is_active)",
    )
    .eq("email", email)
    .maybeSingle()

  if (error) return NextResponse.json({ error: "Terjadi kesalahan. Silakan coba lagi." }, { status: 500 })

  const member = data as unknown as
    | {
        id: string
        organization_id: string
        email: string
        name: string | null
        role: string
        status: string
        password_hash: string | null
        organizations: { id: string; slug: string; name: string; status: string; is_active: boolean } | { id: string; slug: string; name: string; status: string; is_active: boolean }[]
      }
    | null

  if (!member || member.status !== "active") {
    return NextResponse.json({ error: "Email atau password tidak sesuai." }, { status: 401 })
  }

  const org = Array.isArray(member.organizations) ? member.organizations[0] : member.organizations
  if (!org || !org.is_active || org.status === "suspended") {
    return NextResponse.json({ error: "Akun organizer sedang tidak aktif. Hubungi Aksaraa." }, { status: 403 })
  }

  const valid = await verifyPassword(password, member.password_hash)
  if (!valid) {
    return NextResponse.json({ error: "Email atau password tidak sesuai." }, { status: 401 })
  }

  await supabaseAdmin
    .from("organization_members")
    .update({ last_login_at: new Date().toISOString() })
    .eq("id", member.id)

  const token = await signSession(
    { sub: member.id, scope: "wo", role: member.role, org: member.organization_id },
    WO_TTL_SECONDS,
  )
  const res = NextResponse.json({
    member: { id: member.id, name: member.name, email: member.email, role: member.role },
    organization: { id: org.id, slug: org.slug, name: org.name },
  })
  setSessionCookie(res, WO_COOKIE, token, WO_TTL_SECONDS)
  return res
}
