import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { findGuestForTo } from "@/lib/guest-link"
import { isBotUserAgent } from "@/lib/recordInvitationOpen"
import { getFeatureIncluded } from "@/lib/featureGates"
import { checkRateLimit } from "@/lib/rateLimit"
import {
  GUEST_DEVICE_COOKIE,
  claimGuestDevice,
  guestDeviceCookieOptions,
  guestDeviceKey,
  hasActiveDevice,
  newDeviceToken,
} from "@/lib/guestDevice"

// First-open device claim for Terbatas guest links.
//
// /w/[slug] cannot write cookies (server components are read-only), so when a
// guest has no device cookie it redirects here. This route decides whether the
// browser gets one of the N slots and bounces straight back to the invitation.

const JSON_HEADERS = { "Cache-Control": "no-store" } as const

function redirectTo(path: string) {
  // Relative Location on purpose: in the standalone runtime the request URL's
  // host can be the server's bind host, so an absolute redirect would leak
  // "localhost:3002" to the guest.
  return new NextResponse(null, { status: 303, headers: { Location: path, ...JSON_HEADERS } })
}

function backPath(
  slug: string,
  input: { to?: string | null; qrToken?: string | null },
  extra: Record<string, string> = {},
): string {
  const qs = new URLSearchParams()
  if (input.to) qs.set("to", input.to)
  if (input.qrToken) qs.set("qr_token", input.qrToken)
  for (const [key, value] of Object.entries(extra)) qs.set(key, value)
  const query = qs.toString()
  return `/w/${encodeURIComponent(slug)}${query ? `?${query}` : ""}`
}

export async function GET(req: Request) {
  const url = new URL(req.url)
  const slug = (url.searchParams.get("slug") || "").toString().trim()
  const to = (url.searchParams.get("to") || "").toString().trim()
  const qrToken = (url.searchParams.get("qr_token") || "").toString().trim()

  if (!slug) {
    return NextResponse.json({ error: "slug wajib diisi" }, { status: 400, headers: JSON_HEADERS })
  }

  const back = (extra: Record<string, string> = {}) => redirectTo(backPath(slug, { to, qrToken }, extra))

  // Only real navigation may claim a slot: a third-party <img src="/api/...">
  // would otherwise burn a guest's device slot silently.
  const fetchDest = req.headers.get("sec-fetch-dest")
  if (fetchDest && fetchDest !== "document") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403, headers: JSON_HEADERS })
  }

  // Link-preview crawlers never get a cookie (they would consume a slot for a
  // human who never opened the invitation). The page serves them a lite shell.
  const ua = req.headers.get("user-agent")
  if (isBotUserAgent(ua)) return back()

  const ip = (req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for") || "unknown")
    .split(",")[0]
    .trim()
  const limit = checkRateLimit(`guest-device:${ip}`, 60, 60_000)
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Terlalu banyak permintaan. Coba lagi sebentar." },
      { status: 429, headers: { ...JSON_HEADERS, "Retry-After": String(Math.ceil((limit.retryAfterMs || 1000) / 1000)) } },
    )
  }

  const { data: profile } = await supabaseAdmin
    .from("wedding_profiles")
    .select("id, slug, guest_link_strict, device_limit, device_access_closed_at, package_type, invitation_disabled_at")
    .ilike("slug", slug)
    .maybeSingle()

  if (!profile) return back()

  // Feature is Terbatas-only by design (see the migration comment).
  if (profile.guest_link_strict === false) return back()
  if (profile.invitation_disabled_at) return back()
  if (!profile.device_limit || profile.device_limit <= 0) return back()

  const features = await getFeatureIncluded(profile.package_type || "signature")
  if (!features.has("device_lock")) return back()

  // Couple closed access: the page renders the closed screen for everyone.
  if (profile.device_access_closed_at) return back()

  // Resolve the guest exactly like the page does — one identity, one bucket.
  let guestId: string | null = null
  let canonicalTo: string | null = to || null
  if (to) {
    const hit = await findGuestForTo<{ id: string; slug: string | null }>(profile.id, to, "id, slug")
    if (hit.guest) {
      guestId = hit.guest.id
      canonicalTo = hit.slug || to
    }
  }
  if (!guestId && qrToken) {
    const { data: byToken } = await supabaseAdmin
      .from("guests")
      .select("id, slug")
      .eq("wedding_profile_id", profile.id)
      .eq("qr_token", qrToken)
      .maybeSingle()
    if (byToken) {
      guestId = byToken.id
      canonicalTo = canonicalTo || byToken.slug || null
    }
  }
  if (!guestId) return back()

  const guestKey = guestDeviceKey(guestId)
  const guestRate = checkRateLimit(`guest-device-guest:${profile.id}:${guestKey}`, 30, 60_000)
  if (!guestRate.ok) return back({ aks_device: "blocked" })

  const store = await cookies()
  const existingToken = store.get(GUEST_DEVICE_COOKIE)?.value

  // Already holds a slot: nothing to do, just clean the URL.
  if (await hasActiveDevice(profile.id, guestKey, existingToken)) {
    return redirectTo(backPath(slug, { to: canonicalTo, qrToken }, { aks_claim: "1" }))
  }

  const token = newDeviceToken()
  const result = await claimGuestDevice(profile.id, guestKey, guestId, token, ua)

  if (result.status !== "ok") {
    // "closed" reads as blocked here; the page prefers device_access_closed_at
    // and renders the closed screen either way.
    return redirectTo(backPath(slug, { to: canonicalTo, qrToken }, { aks_device: "blocked" }))
  }

  const proto = (req.headers.get("x-forwarded-proto") || "").split(",")[0].trim()
  const secure = proto ? proto === "https" : url.protocol === "https:"
  const response = redirectTo(backPath(slug, { to: canonicalTo, qrToken }, { aks_claim: "1" }))
  response.cookies.set(
    GUEST_DEVICE_COOKIE,
    token,
    guestDeviceCookieOptions({ hostname: req.headers.get("host"), secure }),
  )
  return response
}
