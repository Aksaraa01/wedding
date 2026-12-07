import { createHash, randomBytes } from "node:crypto"
import { supabaseAdmin } from "@/lib/supabase"
import { coupleApexDomain, siteEnv } from "@/lib/site"

// Server-only. Never import this from a client component: it reads the
// service-role client. The couple dashboard talks to it through
// /api/dashboard/[id]/qr-guestbook/devices instead.
//
// "Kunci Perangkat": a Terbatas guest link is bound to the first N browsers
// that open it. Identity is an httpOnly cookie holding a random token; only its
// sha256 is stored, so a database leak cannot be replayed as a device.

export const GUEST_DEVICE_COOKIE = "aksaraa_guest_device"
// Two years: guests open an invitation once and may return for the reception.
export const GUEST_DEVICE_TTL_SECONDS = 60 * 60 * 24 * 730

export type ClaimStatus = "ok" | "blocked" | "disabled" | "closed"

export type ClaimResult = {
  status: ClaimStatus
  limit?: number
  count?: number
}

export function newDeviceToken(): string {
  return randomBytes(32).toString("base64url")
}

export function hashDeviceToken(token: string): string {
  return createHash("sha256").update(token).digest("hex")
}

/** One bucket per guest row, independent of the name in the link. */
export function guestDeviceKey(guestId: string): string {
  return `guest:${guestId}`
}

/**
 * Cookie domain. Production invitations live on `{slug}.aksaraa.com` (and the
 * legacy `{slug}.wedding.aksaraa.com` alias), so one apex cookie keeps a guest
 * recognised across both hosts. Staging/local stay host-only, because a
 * `.aksaraa.com` cookie set from `wedding-stg.aksaraa.com` would follow the
 * visitor into production.
 */
export function guestDeviceCookieDomain(hostname: string | null | undefined): string | undefined {
  if (siteEnv() !== "production") return undefined
  const host = (hostname || "").toLowerCase().split(":")[0]
  const apex = coupleApexDomain()
  if (host === apex || host.endsWith(`.${apex}`)) return `.${apex}`
  return undefined
}

export function guestDeviceCookieOptions(opts: {
  hostname?: string | null
  secure?: boolean
} = {}) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: GUEST_DEVICE_TTL_SECONDS,
    secure: opts.secure !== false,
    domain: guestDeviceCookieDomain(opts.hostname),
  }
}

/** True when this cookie token already holds a slot for the guest. */
export async function hasActiveDevice(
  weddingProfileId: string,
  guestKey: string,
  token: string | null | undefined,
): Promise<boolean> {
  if (!token) return false
  const { data, error } = await supabaseAdmin
    .from("guest_devices")
    .select("id")
    .eq("wedding_profile_id", weddingProfileId)
    .eq("guest_key", guestKey)
    .eq("device_hash", hashDeviceToken(token))
    .maybeSingle()
  if (error) return false
  return !!data
}

export async function claimGuestDevice(
  weddingProfileId: string,
  guestKey: string,
  guestId: string,
  token: string,
  userAgent: string | null,
): Promise<ClaimResult> {
  const { data, error } = await supabaseAdmin.rpc("claim_guest_device", {
    p_profile_id: weddingProfileId,
    p_guest_key: guestKey,
    p_guest_id: guestId,
    p_device_hash: hashDeviceToken(token),
    p_user_agent: userAgent,
  })
  if (error) return { status: "disabled" }
  const result = (data || {}) as { status?: ClaimStatus; limit?: number; count?: number }
  return {
    status: result.status || "disabled",
    limit: result.limit,
    count: result.count,
  }
}

export async function revokeGuestDevices(weddingProfileId: string, guestId: string): Promise<void> {
  await supabaseAdmin
    .from("guest_devices")
    .delete()
    .eq("wedding_profile_id", weddingProfileId)
    .eq("guest_id", guestId)
}

export async function revokeAllDevices(weddingProfileId: string): Promise<void> {
  await supabaseAdmin.from("guest_devices").delete().eq("wedding_profile_id", weddingProfileId)
}

/**
 * Human label for the dashboard device list, e.g. "Chrome · iPhone".
 * Returns "" when the UA carries nothing useful, so callers show the open date
 * instead of a meaningless "unknown device" row.
 */
export function describeUserAgent(ua: string | null | undefined): string {
  const s = (ua || "").trim()
  if (!s) return ""

  let browser = ""
  if (/WhatsApp/i.test(s)) browser = "WhatsApp"
  else if (/Instagram/i.test(s)) browser = "Instagram"
  else if (/FBAN|FBAV|Facebook/i.test(s)) browser = "Facebook"
  else if (/Line\//i.test(s)) browser = "LINE"
  else if (/Edg\//i.test(s)) browser = "Edge"
  else if (/OPR\/|Opera/i.test(s)) browser = "Opera"
  else if (/SamsungBrowser/i.test(s)) browser = "Samsung Internet"
  else if (/CriOS|Chrome\//i.test(s)) browser = "Chrome"
  else if (/Firefox|FxiOS/i.test(s)) browser = "Firefox"
  else if (/Safari/i.test(s)) browser = "Safari"

  let os = ""
  if (/iPhone/i.test(s)) os = "iPhone"
  else if (/iPad/i.test(s)) os = "iPad"
  else if (/Android/i.test(s)) os = "Android"
  else if (/Macintosh|Mac OS X/i.test(s)) os = "Mac"
  else if (/Windows/i.test(s)) os = "Windows"
  else if (/Linux/i.test(s)) os = "Linux"

  return [browser, os].filter(Boolean).join(" · ")
}
