import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { normalizePhone } from "@/lib/packages"
import { checkRateLimit, getClientIp, rateLimited } from "@/lib/rateLimit"
import { COUPLE_COOKIE, COUPLE_TTL_SECONDS, setSessionCookie, signSession } from "@/lib/sessionToken"

export async function POST(req: Request) {
  const ip = getClientIp(req)
  const rl = checkRateLimit(`login:${ip}`, 10)
  if (!rl.ok) return rateLimited(rl.retryAfterMs!)
  try {
    const { phone, pin, org_slug } = await req.json()

    if (!phone || !pin) {
      return NextResponse.json(
        { error: "Nomor handphone dan PIN harus diisi" },
        { status: 400 }
      )
    }

    const normalizedPhone = normalizePhone(phone)
    if (!normalizedPhone) {
      return NextResponse.json(
        { error: "Nomor handphone tidak valid" },
        { status: 400 }
      )
    }

    const cleanPin = String(pin || "").replace(/\D/g, "").slice(0, 6)
    if (!/^\d{6}$/.test(cleanPin)) {
      return NextResponse.json({ error: "PIN harus terdiri dari 6 digit angka" }, { status: 400 })
    }

    const { data: user } = await supabaseAdmin
      .from("users")
      .select("id, pin")
      .eq("phone_number", normalizedPhone)
      .maybeSingle()

    if (!user) {
      return NextResponse.json(
        { error: "Nomor handphone atau PIN tidak sesuai" },
        { status: 401 }
      )
    }

    let profile: { id: string; slug: string; bride_name: string; groom_name: string } | null = null

    // The portal is organizer-scoped: verify the project PIN, not the global
    // account PIN, so an organizer never needs (or sees) the account secret.
    const orgSlug = typeof org_slug === "string" ? org_slug.trim().toLowerCase() : ""
    if (orgSlug) {
      const { data: org } = await supabaseAdmin
        .from("organizations")
        .select("id, is_active, status")
        .eq("slug", orgSlug)
        .maybeSingle()
      if (!org || !org.is_active || org.status === "suspended") {
        return NextResponse.json({ error: "Nomor handphone atau PIN tidak sesuai" }, { status: 401 })
      }

      const { data: profiles } = await supabaseAdmin
        .from("wedding_profiles")
        .select("id, slug, bride_name, groom_name, access_pin")
        .eq("user_id", user.id)
        .eq("organization_id", org.id)
        .order("created_at", { ascending: true })

      const match = (profiles || []).find((row) => {
        const effective = row.access_pin || user.pin
        return Boolean(effective) && String(effective) === cleanPin
      })
      if (match) {
        profile = {
          id: match.id,
          slug: match.slug,
          bride_name: match.bride_name,
          groom_name: match.groom_name,
        }
      }
    } else {
      if (!user.pin || String(user.pin) !== cleanPin) {
        return NextResponse.json(
          { error: "Nomor handphone atau PIN tidak sesuai" },
          { status: 401 }
        )
      }
      const { data: first } = await supabaseAdmin
        .from("wedding_profiles")
        .select("id, slug, bride_name, groom_name")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle()
      if (first) profile = first
    }

    if (!profile) {
      return NextResponse.json(
        { error: "Nomor handphone atau PIN tidak sesuai" },
        { status: 401 }
      )
    }

    const token = await signSession(
      { sub: profile.id, scope: "couple" },
      COUPLE_TTL_SECONDS,
    )
    const res = NextResponse.json({
      success: true,
      wedding_profile_id: profile.id,
      slug: profile.slug,
      bride_name: profile.bride_name,
      groom_name: profile.groom_name,
    })
    setSessionCookie(res, COUPLE_COOKIE, token, COUPLE_TTL_SECONDS)
    return res
  } catch {
    return NextResponse.json({ error: "Terjadi kesalahan. Silakan coba lagi." }, { status: 500 })
  }
}
