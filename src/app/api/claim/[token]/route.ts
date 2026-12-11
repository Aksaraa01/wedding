import { NextResponse } from "next/server"
import { organizerPortalAbsolute } from "@/lib/organizerUrl"
import { supabaseAdmin } from "@/lib/supabase"
import { hashClaimToken, pinError } from "@/lib/claimToken"
import { COUPLE_COOKIE, COUPLE_TTL_SECONDS, setSessionCookie, signSession } from "@/lib/sessionToken"
import { checkRateLimit, getClientIp, rateLimited } from "@/lib/rateLimit"

export const dynamic = "force-dynamic"

function maskPhone(phone: string | null): string {
  const digits = String(phone || "").replace(/\D/g, "")
  if (digits.length < 4) return "••••"
  return `•••• ${digits.slice(-4)}`
}

async function findByToken(token: string) {
  const hash = hashClaimToken(token)
  const { data } = await supabaseAdmin
    .from("wedding_profiles")
    .select(
      "id, slug, bride_name, groom_name, estimated_wedding_date, whatsapp_number, claimed_at, claim_expires_at, organization_id, organizations (name, slug, logo_url, primary_color, accent_color, is_active, status)",
    )
    .eq("claim_token_hash", hash)
    .maybeSingle()
  return data
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params
  const profile = await findByToken(token)
  if (!profile) {
    return NextResponse.json({ error: "Tautan klaim tidak ditemukan atau sudah dipakai." }, { status: 404 })
  }
  if (profile.claimed_at) {
    return NextResponse.json({ error: "Proyek ini sudah diklaim." }, { status: 409 })
  }
  if (profile.claim_expires_at && new Date(profile.claim_expires_at).getTime() < Date.now()) {
    return NextResponse.json({ error: "Tautan klaim sudah kedaluwarsa. Minta organizer mengirim ulang." }, { status: 410 })
  }

  const org = Array.isArray(profile.organizations) ? profile.organizations[0] : profile.organizations
  if (!org || org.is_active === false || org.status === "suspended") {
    return NextResponse.json({ error: "Organizer sedang tidak aktif." }, { status: 403 })
  }

  return NextResponse.json({
    organization: {
      name: org.name,
      slug: org.slug,
      logo_url: org.logo_url,
      primary_color: org.primary_color,
      accent_color: org.accent_color,
    },
    couple: {
      bride_name: profile.bride_name,
      groom_name: profile.groom_name,
      wedding_date: profile.estimated_wedding_date,
    },
    phone_masked: maskPhone(profile.whatsapp_number),
    expires_at: profile.claim_expires_at,
  })
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params
  const ip = getClientIp(req)
  const limit = checkRateLimit(`claim:${ip}`, 10, 60_000)
  if (!limit.ok) return rateLimited(limit.retryAfterMs!)

  let body: { pin?: string; confirm?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }

  const pin = String(body.pin || "").replace(/\D/g, "").slice(0, 6)
  const confirm = String(body.confirm || "").replace(/\D/g, "").slice(0, 6)
  const pinProblem = pinError(pin)
  if (pinProblem) return NextResponse.json({ error: pinProblem }, { status: 400 })
  if (pin !== confirm) return NextResponse.json({ error: "Konfirmasi PIN tidak sama." }, { status: 400 })

  const profile = await findByToken(token)
  if (!profile) {
    return NextResponse.json({ error: "Tautan klaim tidak ditemukan atau sudah dipakai." }, { status: 404 })
  }
  if (profile.claimed_at) {
    return NextResponse.json({ error: "Proyek ini sudah diklaim." }, { status: 409 })
  }
  if (profile.claim_expires_at && new Date(profile.claim_expires_at).getTime() < Date.now()) {
    return NextResponse.json({ error: "Tautan klaim sudah kedaluwarsa. Minta organizer mengirim ulang." }, { status: 410 })
  }

  const org = Array.isArray(profile.organizations) ? profile.organizations[0] : profile.organizations
  if (!org || org.is_active === false || org.status === "suspended") {
    return NextResponse.json({ error: "Organizer sedang tidak aktif." }, { status: 403 })
  }

  const phone = profile.whatsapp_number
  if (!phone) return NextResponse.json({ error: "Nomor WhatsApp proyek belum diisi." }, { status: 400 })

  const { data: existingUser } = await supabaseAdmin
    .from("users")
    .select("id")
    .eq("phone_number", phone)
    .maybeSingle()

  let userId = existingUser?.id as string | undefined
  if (!userId) {
    const email = `${profile.slug}@organizer.aksaraa.com`
    const { data: created, error: userError } = await supabaseAdmin
      .from("users")
      .insert({
        email,
        password_hash: `wo-${profile.slug}`,
        phone_number: phone,
        role: "CLIENT",
        pin,
      })
      .select("id")
      .single()
    if (userError || !created) {
      return NextResponse.json({ error: userError?.message || "Gagal membuat akun klien." }, { status: 500 })
    }
    userId = created.id
  }

  const { error: updateError } = await supabaseAdmin
    .from("wedding_profiles")
    .update({
      user_id: userId,
      access_pin: pin,
      claimed_at: new Date().toISOString(),
      claim_token_hash: null,
      claim_expires_at: null,
    })
    .eq("id", profile.id)

  if (updateError) {
    return NextResponse.json({ error: "Gagal mengaktifkan akses proyek." }, { status: 500 })
  }

  const session = await signSession({ sub: profile.id, scope: "couple" }, COUPLE_TTL_SECONDS)
  const res = NextResponse.json({
    success: true,
    redirect: organizerPortalAbsolute(org.slug, profile.id),
    wedding_profile_id: profile.id,
  })
  setSessionCookie(res, COUPLE_COOKIE, session, COUPLE_TTL_SECONDS)
  return res
}
