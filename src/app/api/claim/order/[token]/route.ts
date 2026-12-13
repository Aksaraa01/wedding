import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { claimClientOrder, findOrderByClaimToken } from "@/lib/orderService"
import { COUPLE_COOKIE, COUPLE_TTL_SECONDS, setSessionCookie, signSession } from "@/lib/sessionToken"
import { checkRateLimit, getClientIp, rateLimited } from "@/lib/rateLimit"
import { clearOrderClaimCookie } from "@/lib/orderClaim"

export const dynamic = "force-dynamic"

function maskPhone(phone: string | null): string {
  const digits = String(phone || "").replace(/\D/g, "")
  if (digits.length < 4) return "••••"
  return `•••• ${digits.slice(-4)}`
}

function organizationOf(order: Record<string, unknown> | null) {
  if (!order) return null
  const org = order.organizations
  return (Array.isArray(org) ? org[0] : org) as
    | { id: string; slug: string; name: string; logo_url: string | null; primary_color: string; accent_color: string; whatsapp: string | null; is_active: boolean; status: string }
    | null
}

async function loadClaimable(token: string) {
  const order = await findOrderByClaimToken(token)
  if (!order) return { error: "Tautan klaim pesanan tidak ditemukan atau sudah dipakai.", status: 404 } as const
  const org = organizationOf(order)
  if (!org || org.is_active === false || org.status === "suspended") {
    return { error: "Organizer sedang tidak aktif.", status: 403 } as const
  }
  if (order.claimed_at || order.status !== "unclaimed") {
    return {
      error: "Pesanan ini sudah diklaim. Silakan masuk ke portal.",
      status: 409,
      redirect: `/portal/${org.slug}`,
    } as const
  }
  if (order.claim_expires_at && Date.parse(order.claim_expires_at) < Date.now()) {
    return { error: "Tautan klaim sudah kedaluwarsa. Hubungi organizer Anda.", status: 410 } as const
  }
  return { order, org } as const
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params
  const loaded = await loadClaimable(token)
  if ("error" in loaded) return NextResponse.json({ error: loaded.error }, { status: loaded.status })

  const { order, org } = loaded
  const { data: existingUser } = await supabaseAdmin
    .from("users")
    .select("id")
    .eq("phone_number", order.phone)
    .maybeSingle()

  const { data: items } = await supabaseAdmin
    .from("client_order_items")
    .select("package_name, qty, subtotal, event_date")
    .eq("order_id", order.id)
    .order("sort_order", { ascending: true })

  return NextResponse.json({
    organization: {
      name: org.name,
      slug: org.slug,
      logo_url: org.logo_url,
      primary_color: org.primary_color,
      accent_color: org.accent_color,
      whatsapp: org.whatsapp,
    },
    order: {
      id: order.id,
      number: `#${String(order.id).replace(/-/g, "").slice(0, 8).toUpperCase()}`,
      total: Number(order.total) || 0,
      contact_name: order.contact_name,
      items: items || [],
    },
    mode: existingUser ? "pin" : "new",
    phone_masked: maskPhone(order.phone),
    expires_at: order.claim_expires_at,
    claim_kind: "order",
  })
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params
  const ip = getClientIp(req)
  const limit = checkRateLimit(`claim-order:${ip}`, 10, 60_000)
  if (!limit.ok) return rateLimited(limit.retryAfterMs!)

  let body: { pin?: string; confirm?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }

  const result = await claimClientOrder({
    token,
    pin: String(body.pin || ""),
    confirm: String(body.confirm || ""),
  })

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error, ...(result.redirect ? { redirect: result.redirect } : {}) },
      { status: result.status },
    )
  }

  const session = await signSession({ sub: result.userId, scope: "couple", org: String(result.organization.id) }, COUPLE_TTL_SECONDS)
  const res = NextResponse.json({
    success: true,
    redirect: `/portal/${result.organization.slug}`,
    order_id: result.order.id,
  })
  setSessionCookie(res, COUPLE_COOKIE, session, COUPLE_TTL_SECONDS)
  clearOrderClaimCookie(res)
  return res
}
