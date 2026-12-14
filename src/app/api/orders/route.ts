import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { orderVerticalConfig, type OrderEventDetails } from "@/lib/orderFlow"
import { createClientOrder, type OrderEventMode, type OrderSource } from "@/lib/orderService"
import { resolveCoupleUser } from "@/lib/portalAuth"
import { checkRateLimit, getClientIp, rateLimited } from "@/lib/rateLimit"
import { setOrderClaimCookie } from "@/lib/orderClaim"
import { normalizePhone } from "@/lib/packages"

export const dynamic = "force-dynamic"

type Body = {
  org_slug?: string
  source?: string
  event_mode?: string
  items?: { wo_package_id?: string; qty?: number; event_date?: string }[]
  events?: ({ event_date?: string } & OrderEventDetails)[]
  contact?: { name?: string; phone?: string; notes?: string }
  idempotency_key?: string
}

export async function POST(req: Request) {
  const ip = getClientIp(req)
  const limit = checkRateLimit(`order:${ip}`, 20, 60_000)
  if (!limit.ok) return rateLimited(limit.retryAfterMs!)

  let body: Body
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }

  const orgSlug = String(body.org_slug || "").trim().toLowerCase()
  if (!orgSlug) return NextResponse.json({ error: "Organizer tidak dikenal." }, { status: 400 })

  const { data: org } = await supabaseAdmin
    .from("organizations")
    .select("id, slug, vertical, is_active, status")
    .eq("slug", orgSlug)
    .maybeSingle()
  if (!org || !org.is_active || org.status === "suspended") {
    return NextResponse.json({ error: "Organizer sedang tidak aktif." }, { status: 403 })
  }

  const source: OrderSource = body.source === "portal" ? "portal" : "website"
  const couple = await resolveCoupleUser(req)

  if (source === "portal" && !couple) {
    return NextResponse.json({ error: "Sesi klien tidak valid. Silakan login ulang." }, { status: 401 })
  }
  if (couple?.org && couple.org !== org.id) {
    return NextResponse.json({ error: "Sesi ini bukan untuk organizer tersebut." }, { status: 403 })
  }

  // An existing session only owns this order when it is the same phone. A
  // visitor browsing another organizer's site (or typing a different number)
  // must still claim the order with a PIN — otherwise the order would silently
  // attach to whatever account happens to be logged in on the domain.
  let sessionUserId: string | null = null
  if (couple) {
    const contactPhone = normalizePhone(String(body.contact?.phone || ""))
    const { data: account } = await supabaseAdmin
      .from("users")
      .select("phone_number")
      .eq("id", couple.userId)
      .maybeSingle()
    const accountPhone = normalizePhone(String(account?.phone_number || ""))
    // Ordering from the app is ordering as the signed-in account; only a
    // different typed number forces a claim.
    if (!contactPhone || (accountPhone && contactPhone === accountPhone)) {
      sessionUserId = couple.userId
    }
  }

  const eventMode: OrderEventMode = body.event_mode === "different_dates" ? "different_dates" : "same_date"
  const config = orderVerticalConfig(org.vertical)

  const detailsByDate: Record<string, OrderEventDetails> = {}
  for (const event of body.events || []) {
    const date = String(event.event_date || "").trim()
    if (!date) continue
    detailsByDate[date] = event
  }

  // An account ordering from the app already has its own identity; the name is
  // taken from the account's latest order instead of asking for it again.
  let contactName = String(body.contact?.name || "").trim()
  let contactPhone = String(body.contact?.phone || "")
  if (couple && !contactName) {
    const { data: account } = await supabaseAdmin
      .from("users")
      .select("phone_number")
      .eq("id", couple.userId)
      .maybeSingle()
    if (!contactPhone) contactPhone = String(account?.phone_number || "")
    const { data: lastOrder } = await supabaseAdmin
      .from("client_orders")
      .select("contact_name")
      .eq("organization_id", org.id)
      .eq("user_id", couple.userId)
      .not("contact_name", "is", null)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle()
    contactName = String(lastOrder?.contact_name || "").trim() || "Klien"
  }

  const result = await createClientOrder({
    organizationId: org.id,
    vertical: String(org.vertical || ""),
    source,
    userId: sessionUserId,
    contactName,
    phone: contactPhone,
    notes: String(body.contact?.notes || ""),
    eventMode,
    lines: (body.items || []).map((item) => ({
      wo_package_id: String(item.wo_package_id || ""),
      qty: Number(item.qty) || 1,
      event_date: String(item.event_date || ""),
    })),
    detailsByDate,
    idempotencyKey: String(body.idempotency_key || "").trim().slice(0, 120),
  })

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status })
  }

  const order = result.order
  const base = {
    success: true,
    duplicate: result.duplicate,
    order: {
      id: order.id,
      status: order.status,
      total: Number(order.total) || 0,
      event_mode: order.event_mode,
      unit_label: config.unitLabel,
      items: result.items.map((item) => ({
        package_name: item.package_name,
        qty: item.qty,
        subtotal: Number(item.subtotal) || 0,
        event_date: item.event_date,
      })),
    },
  }

  // A retry of the same submit reuses the order. The original httpOnly claim
  // cookie still resolves the token, so no new raw token is ever minted.
  if (result.duplicate) {
    if (order.status === "unclaimed") {
      return NextResponse.json({ ...base, claim_url: "/claim/order", resume: true })
    }
    return NextResponse.json({
      ...base,
      redirect: `/portal/${org.slug}/orders/${order.id}`,
    })
  }

  if (result.claimToken) {
    const res = NextResponse.json({
      ...base,
      claim_url: `/claim/order/${result.claimToken}`,
    })
    setOrderClaimCookie(res, result.claimToken)
    return res
  }

  return NextResponse.json({
    ...base,
    redirect: `/portal/${org.slug}/orders/${order.id}`,
  })
}
