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
    let redirect = ""
    let sessionOrgId: string | null = null

    // The portal is organizer-scoped: verify the project PIN, not the global
    // account PIN, so an organizer never needs (or sees) the account secret.
    const orgSlug = typeof org_slug === "string" ? org_slug.trim().toLowerCase() : ""
    if (orgSlug) {
      const { data: org } = await supabaseAdmin
        .from("organizations")
        .select("id, slug, is_active, status")
        .eq("slug", orgSlug)
        .maybeSingle()
      if (!org || !org.is_active || org.status === "suspended") {
        return NextResponse.json({ error: "Nomor handphone atau PIN tidak sesuai" }, { status: 401 })
      }

      // Per-organization credential: the same phone may have another account
      // (with another PIN) at a different organizer or on the direct site.
      const { data: orgAccount } = await supabaseAdmin
        .from("client_org_accounts")
        .select("pin")
        .eq("organization_id", org.id)
        .eq("phone", normalizedPhone)
        .maybeSingle()
      const accountPin = orgAccount?.pin || user.pin

      const { data: profiles } = await supabaseAdmin
        .from("wedding_profiles")
        .select("id, slug, bride_name, groom_name, access_pin")
        .eq("user_id", user.id)
        .eq("organization_id", org.id)
        .order("created_at", { ascending: true })

      const match = (profiles || []).find((row) => {
        const effective = row.access_pin || accountPin
        return Boolean(effective) && String(effective) === cleanPin
      })

      // Order-only clients have no project yet: the organization PIN is enough
      // to reach the portal home (orders + confirmed projects).
      const hasAccountPin = Boolean(accountPin) && String(accountPin) === cleanPin
      if (!match && !hasAccountPin) {
        return NextResponse.json({ error: "Nomor handphone atau PIN tidak sesuai" }, { status: 401 })
      }
      if (match) {
        profile = {
          id: match.id,
          slug: match.slug,
          bride_name: match.bride_name,
          groom_name: match.groom_name,
        }
      }
      redirect = `/portal/${org.slug}`
      sessionOrgId = String(org.id)
    } else {
      if (!user.pin || String(user.pin) !== cleanPin) {
        return NextResponse.json(
          { error: "Nomor handphone atau PIN tidak sesuai" },
          { status: 401 }
        )
      }
      let { data: first } = await supabaseAdmin
        .from("wedding_profiles")
        .select("id, slug, bride_name, groom_name")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle()

      if (!first) {
        // Staging copies and legacy rows can lose wedding_profiles.user_id while
        // keeping the couple's phone number. Re-attach the matching unowned
        // profile after the PIN check so the account can still reach its dashboard.
        const rawPhone = String(phone || "").trim()
        const digits = rawPhone.replace(/\D/g, "")
        const local = normalizedPhone.replace(/^\+62/, "0")
        const candidates = Array.from(
          new Set(
            [
              normalizedPhone,
              rawPhone,
              digits,
              local,
              normalizedPhone.replace(/^\+62/, ""),
              local.replace(/^0/, ""),
            ].filter(Boolean),
          ),
        )
        const { data: orphan } = await supabaseAdmin
          .from("wedding_profiles")
          .select("id, slug, bride_name, groom_name")
          .is("user_id", null)
          .in("whatsapp_number", candidates)
          .order("created_at", { ascending: true })
          .limit(1)
          .maybeSingle()
        if (orphan) {
          await supabaseAdmin
            .from("wedding_profiles")
            .update({ user_id: user.id })
            .eq("id", orphan.id)
            .is("user_id", null)
          first = orphan
        }
      }

      if (!first) {
        return NextResponse.json(
          { error: "Akun ini belum terhubung ke proyek undangan. Hubungi tim Aksaraa." },
          { status: 409 }
        )
      }
      profile = first
      redirect = `/dashboard/${first.id}`
    }

    if (!profile && !redirect) {
      return NextResponse.json(
        { error: "Nomor handphone atau PIN tidak sesuai" },
        { status: 401 }
      )
    }

    // The session is identity-scoped (users.id). Legacy profile-scoped tokens
    // stay valid: access checks accept both shapes.
    const token = await signSession(
      { sub: user.id, scope: "couple", ...(sessionOrgId ? { org: sessionOrgId } : {}) },
      COUPLE_TTL_SECONDS,
    )
    const res = NextResponse.json({
      success: true,
      redirect,
      wedding_profile_id: profile?.id || null,
      slug: profile?.slug || null,
      bride_name: profile?.bride_name || null,
      groom_name: profile?.groom_name || null,
    })
    setSessionCookie(res, COUPLE_COOKIE, token, COUPLE_TTL_SECONDS)
    return res
  } catch {
    return NextResponse.json({ error: "Terjadi kesalahan. Silakan coba lagi." }, { status: 500 })
  }
}
