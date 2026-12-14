import { randomBytes } from "crypto"
import { supabaseAdmin } from "@/lib/supabase"
import { normalizePhone } from "@/lib/packages"
import { claimExpiry, createClaimToken, hashClaimToken } from "@/lib/claimToken"
import { MAX_COUPLE_SLUG_LENGTH, slugifyCouple } from "@/lib/slug"
import { isReservedSlug } from "@/lib/reservedSlugs"
import { DEFAULT_WO_STAGES } from "@/lib/woStages"
import { getOrganizationStages } from "@/lib/woStagesServer"
import { notifyClient } from "@/lib/clientNotifications"
import { notifyOrganization } from "@/lib/organizerNotifications"
import { ensureProfileQueue } from "@/lib/opsQueue"
import { resolveOrderFormFields } from "@/lib/orderFormConfig"
import { createOrder } from "@/lib/commerce"
import {
  buildDraftPlans,
  normalizeEventDetails,
  orderItemSubtotal,
  orderTotal,
  orderVerticalConfig,
  type OrderEventDetails,
} from "@/lib/orderFlow"
import { orderNumber } from "@/lib/referenceNumbers"

export type OrderSource = "website" | "portal"
export type OrderEventMode = "same_date" | "different_dates"

type OrderRow = {
  id: string
  organization_id: string
  user_id: string | null
  phone: string
  contact_name: string | null
  source: OrderSource
  status: string
  event_mode: OrderEventMode
  vertical: string
  total: number
  payment_status: string
  dp_amount: number
  payment_method: string | null
  payment_note: string | null
  notes: string | null
  idempotency_key: string | null
  claim_expires_at: string | null
  claimed_at: string | null
  created_at: string
  updated_at: string
}

type OrderItemRow = {
  id: string
  order_id: string
  wo_package_id: string | null
  package_name: string
  unit_price: number
  qty: number
  subtotal: number
  event_date: string | null
  draft_project_id: string | null
  wedding_profile_id: string | null
  status: string
  sort_order: number
}

type OrderDraftRow = {
  id: string
  order_id: string
  name: string
  event_type: string
  event_date: string | null
  details: OrderEventDetails
  status: string
  wedding_profile_id: string | null
  sort_order: number
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

function isoNow() {
  return new Date().toISOString()
}

function rupiah(n: number) {
  return `Rp${Math.round(Number(n) || 0).toLocaleString("id-ID")}`
}


export type CreateOrderInput = {
  organizationId: string
  vertical: string | null
  source: OrderSource
  userId?: string | null
  contactName: string
  phone: string
  notes?: string
  eventMode: OrderEventMode
  lines: { wo_package_id: string; qty: number; event_date: string }[]
  detailsByDate: Record<string, unknown>
  idempotencyKey: string
}

export type CreateOrderResult =
  | {
      ok: true
      order: OrderRow
      items: OrderItemRow[]
      duplicate: boolean
      claimToken: string | null
    }
  | { ok: false; error: string; status: number }

/** Organizer-configured order fields; empty list = vertical defaults. */
async function organizationOrderFields(organizationId: string, vertical: string | null | undefined) {
  const { data: site } = await supabaseAdmin
    .from("organization_sites")
    .select("content")
    .eq("organization_id", organizationId)
    .maybeSingle()
  const saved = (site?.content as { orderForm?: { fields?: unknown } } | null)?.orderForm?.fields
  return resolveOrderFormFields(vertical, saved)
}

export async function createClientOrder(input: CreateOrderInput): Promise<CreateOrderResult> {
  const config = orderVerticalConfig(input.vertical)
  const orderFields = await organizationOrderFields(input.organizationId, input.vertical)

  if (input.idempotencyKey) {
    const { data: existing } = await supabaseAdmin
      .from("client_orders")
      .select("*")
      .eq("organization_id", input.organizationId)
      .eq("idempotency_key", input.idempotencyKey)
      .maybeSingle()
    if (existing) {
      const { data: items } = await supabaseAdmin
        .from("client_order_items")
        .select("*")
        .eq("order_id", existing.id)
        .is("deleted_at", null)
        .order("sort_order", { ascending: true })
      return {
        ok: true,
        order: existing as OrderRow,
        items: (items || []) as OrderItemRow[],
        duplicate: true,
        // The raw token only existed in the original response; the httpOnly
        // order_claim cookie carries it for the retry instead.
        claimToken: null,
      }
    }
  }

  const lines = (input.lines || [])
    .map((line) => ({
      wo_package_id: String(line.wo_package_id || ""),
      qty: Math.max(1, Math.min(99, Math.round(Number(line.qty) || 1))),
      event_date: String(line.event_date || "").trim(),
    }))
    .filter((line) => line.wo_package_id)

  if (lines.length === 0) return { ok: false, error: "Pilih minimal satu paket.", status: 400 }

  const singleDate = input.eventMode === "same_date" ? lines[0]?.event_date || "" : ""
  for (const line of lines) {
    if (input.eventMode === "same_date") line.event_date = singleDate
    if (!DATE_RE.test(line.event_date)) {
      return { ok: false, error: "Tanggal acara (harapan selesai) wajib diisi.", status: 400 }
    }
  }

  const name = String(input.contactName || "").trim().slice(0, 120)
  if (!name) return { ok: false, error: "Nama pemesan wajib diisi.", status: 400 }

  const phone = normalizePhone(String(input.phone || ""))
  if (!phone) return { ok: false, error: "Nomor WhatsApp wajib diisi.", status: 400 }

  const ids = [...new Set(lines.map((line) => line.wo_package_id))]
  const { data: packages } = await supabaseAdmin
    .from("wo_packages")
    .select("id, name, price, is_active, organization_id")
    .eq("organization_id", input.organizationId)
    .in("id", ids)
  const packageMap = new Map((packages || []).map((row) => [String(row.id), row]))
  for (const id of ids) {
    const pkg = packageMap.get(id)
    if (!pkg || pkg.is_active === false) {
      return { ok: false, error: "Salah satu paket sudah tidak tersedia.", status: 409 }
    }
  }

  const items: (Omit<OrderItemRow, "id" | "order_id" | "draft_project_id"> & {
    wo_package_id: string
  })[] = lines.map((line, index) => {
    const pkg = packageMap.get(line.wo_package_id)!
    const unitPrice = Math.max(0, Number(pkg.price) || 0)
    return {
      wo_package_id: line.wo_package_id,
      package_name: String(pkg.name),
      unit_price: unitPrice,
      qty: line.qty,
      subtotal: orderItemSubtotal(unitPrice, line.qty),
      event_date: line.event_date,
      wedding_profile_id: null,
      status: "draft",
      sort_order: index,
    }
  })

  // Keep only the event fields this vertical actually shows, keyed by date.
  const detailsByDate: Record<string, OrderEventDetails> = {}
  for (const date of [...new Set(items.map((item) => item.event_date || ""))]) {
    if (!date) continue
    detailsByDate[date] = normalizeEventDetails(config, input.detailsByDate?.[date], orderFields)
  }

  const plans = buildDraftPlans(config, items, detailsByDate)
  const planKeyByItem = new Map<object, string>()
  for (const plan of plans) {
    for (const item of plan.items) planKeyByItem.set(item as object, plan.key)
  }

  const total = orderTotal(items)
  const claimToken = input.userId ? null : createClaimToken()
  const status = input.userId ? "pending" : "unclaimed"
  const now = isoNow()

  const { data: order, error: orderError } = await supabaseAdmin
    .from("client_orders")
    .insert({
      organization_id: input.organizationId,
      user_id: input.userId || null,
      phone,
      contact_name: name,
      source: input.source,
      status,
      event_mode: input.eventMode,
      vertical: config.key,
      total,
      notes: String(input.notes || "").trim().slice(0, 1000) || null,
      idempotency_key: input.idempotencyKey || null,
      claim_token_hash: claimToken ? hashClaimToken(claimToken) : null,
      claim_expires_at: claimToken ? claimExpiry(1) : null,
      claimed_at: input.userId ? now : null,
    })
    .select("*")
    .single()

  if (orderError || !order) {
    if (orderError?.code === "23505" && input.idempotencyKey) {
      const { data: existing } = await supabaseAdmin
        .from("client_orders")
        .select("*")
        .eq("idempotency_key", input.idempotencyKey)
        .maybeSingle()
      if (existing && existing.organization_id === input.organizationId) {
        const { data: items } = await supabaseAdmin
          .from("client_order_items")
          .select("*")
          .eq("order_id", existing.id)
          .is("deleted_at", null)
          .order("sort_order", { ascending: true })
        return {
          ok: true,
          order: existing as OrderRow,
          items: (items || []) as OrderItemRow[],
          duplicate: true,
          claimToken: null,
        }
      }
    }
    return { ok: false, error: orderError?.message || "Gagal membuat pesanan.", status: 500 }
  }

  const draftIdByKey = new Map<string, string>()
  for (let index = 0; index < plans.length; index++) {
    const plan = plans[index]
    const { data: draft, error } = await supabaseAdmin
      .from("client_order_drafts")
      .insert({
        order_id: order.id,
        name: plan.name,
        event_type: "wedding",
        event_date: plan.event_date,
        details: plan.details,
        status: "draft",
        sort_order: index,
      })
      .select("id")
      .single()
    if (error || !draft) {
      await supabaseAdmin.from("client_orders").delete().eq("id", order.id)
      return { ok: false, error: error?.message || "Gagal membuat draf proyek.", status: 500 }
    }
    draftIdByKey.set(plan.key, draft.id)
  }

  const { data: insertedItems, error: itemsError } = await supabaseAdmin
    .from("client_order_items")
    .insert(
      items.map((item) => ({
        ...item,
        order_id: order.id,
        draft_project_id: draftIdByKey.get(planKeyByItem.get(item as object) || "") || null,
      })),
    )
    .select("*")
    .order("sort_order", { ascending: true })

  if (itemsError) {
    await supabaseAdmin.from("client_orders").delete().eq("id", order.id)
    return { ok: false, error: itemsError.message, status: 500 }
  }

  // Unclaimed orders stay invisible to the organizer; the notification fires
  // when the client claims it (or immediately for an authenticated client).
  if (input.userId) {
    await notifyOrganization({
      organizationId: input.organizationId,
      type: "order",
      title: "Pesanan baru",
      body: `${name} · ${rupiah(total)}`,
      href: `/organizer/app/orders/${order.id}`,
      metadata: { order_id: order.id },
    })
  }

  return {
    ok: true,
    order: order as OrderRow,
    items: (insertedItems || []) as OrderItemRow[],
    duplicate: false,
    claimToken,
  }
}

export async function findOrderByClaimToken(token: string) {
  if (!token) return null
  const { data } = await supabaseAdmin
    .from("client_orders")
    .select("*, organizations (id, slug, name, logo_url, primary_color, accent_color, is_active, status, whatsapp)")
    .eq("claim_token_hash", hashClaimToken(token))
    .maybeSingle()
  return data
}

export type ClaimOrderInput = { token: string; pin: string; confirm?: string }

export type ClaimOrderResult =
  | {
      ok: true
      userId: string
      order: OrderRow
      organization: { id: string; slug: string; name: string }
    }
  | { ok: false; error: string; status: number; redirect?: string }

export async function claimClientOrder(input: ClaimOrderInput): Promise<ClaimOrderResult> {
  const pin = String(input.pin || "").replace(/\D/g, "").slice(0, 6)
  const confirm = String(input.confirm || "").replace(/\D/g, "").slice(0, 6)
  if (!/^\d{6}$/.test(pin)) return { ok: false, error: "PIN harus 6 digit angka.", status: 400 }

  const order = await findOrderByClaimToken(input.token)
  if (!order) return { ok: false, error: "Tautan klaim pesanan tidak ditemukan atau sudah dipakai.", status: 404 }

  const org = Array.isArray(order.organizations) ? order.organizations[0] : order.organizations
  if (!org || org.is_active === false || org.status === "suspended") {
    return { ok: false, error: "Organizer sedang tidak aktif.", status: 403 }
  }

  if (order.claimed_at || order.status !== "unclaimed") {
    return {
      ok: false,
      error: "Pesanan ini sudah diklaim. Silakan masuk ke portal.",
      status: 409,
      redirect: `/portal/${org.slug}`,
    }
  }
  if (order.claim_expires_at && Date.parse(order.claim_expires_at) < Date.now()) {
    return { ok: false, error: "Tautan klaim sudah kedaluwarsa. Hubungi organizer Anda.", status: 410 }
  }

  // Accounts are per organization: the same phone may already have an account
  // at another organizer (or the direct Aksaraa site) with a different PIN.
  const { data: existingOrgAccount } = await supabaseAdmin
    .from("client_org_accounts")
    .select("id, pin")
    .eq("organization_id", org.id)
    .eq("phone", order.phone)
    .maybeSingle()

  const { data: existingUser } = await supabaseAdmin
    .from("users")
    .select("id")
    .eq("phone_number", order.phone)
    .maybeSingle()

  let userId = existingUser?.id as string | undefined

  if (existingOrgAccount) {
    if (String(existingOrgAccount.pin) !== pin) {
      return { ok: false, error: "PIN tidak sesuai untuk akun organizer ini.", status: 401 }
    }
  } else if (pin !== confirm) {
    return { ok: false, error: "Konfirmasi PIN tidak sama.", status: 400 }
  }

  if (!userId) {
    const email = `${org.slug}-${String(order.id).slice(0, 8)}@organizer.aksaraa.com`
    const { data: created, error } = await supabaseAdmin
      .from("users")
      .insert({
        email,
        password_hash: `wo-order-${order.id.slice(0, 8)}`,
        phone_number: order.phone,
        role: "CLIENT",
        // The portal credential lives in client_org_accounts; the direct
        // Aksaraa PIN stays unset so the two accounts never share a PIN.
        pin: null,
      })
      .select("id")
      .single()
    if (error || !created) {
      // A concurrent claim may have created the identity already.
      const { data: retry } = await supabaseAdmin
        .from("users")
        .select("id")
        .eq("phone_number", order.phone)
        .maybeSingle()
      if (!retry) {
        return { ok: false, error: error?.message || "Gagal membuat akun klien.", status: 500 }
      }
      userId = retry.id
    } else {
      userId = created.id
    }
  }

  if (!existingOrgAccount && userId) {
    await supabaseAdmin.from("client_org_accounts").upsert(
      { organization_id: org.id, user_id: userId, phone: order.phone, pin },
      { onConflict: "organization_id,phone" },
    )
  }

  const now = isoNow()
  const { data: updated, error: updateError } = await supabaseAdmin
    .from("client_orders")
    .update({
      user_id: userId,
      status: "pending",
      claimed_at: now,
      updated_at: now,
    })
    .eq("id", order.id)
    .eq("status", "unclaimed")
    .select("id")

  if (updateError) return { ok: false, error: "Gagal mengklaim pesanan.", status: 500 }
  if (!updated?.length) {
    return {
      ok: false,
      error: "Pesanan ini sudah diklaim. Silakan masuk ke portal.",
      status: 409,
      redirect: `/portal/${org.slug}`,
    }
  }

  await notifyOrganization({
    organizationId: order.organization_id,
    type: "order",
    title: "Pesanan diklaim klien",
    body: `${order.contact_name || order.phone} · ${rupiah(order.total)}`,
    href: `/organizer/app/orders/${order.id}`,
    metadata: { order_id: order.id },
  })

  return {
    ok: true,
    userId: String(userId),
    order: { ...(order as OrderRow), status: "pending", user_id: String(userId) } as OrderRow,
    organization: { id: String(org.id), slug: org.slug, name: org.name },
  }
}

async function availableProfileSlug(
  organizationId: string,
  bride: string,
  groom: string,
): Promise<string> {
  const base = slugifyCouple(bride, groom).slice(0, MAX_COUPLE_SLUG_LENGTH).replace(/-+$/g, "")
  if (!base) return `proyek-${randomBytes(3).toString("hex")}`
  let candidate = isReservedSlug(base) ? `${base}-wo` : base
  for (let i = 2; i < 100; i++) {
    const { data } = await supabaseAdmin
      .from("wedding_profiles")
      .select("id")
      .eq("organization_id", organizationId)
      .eq("slug", candidate)
      .maybeSingle()
    if (!data) return candidate
    const suffix = `-${i}`
    candidate = `${base.slice(0, MAX_COUPLE_SLUG_LENGTH - suffix.length).replace(/-+$/g, "")}${suffix}`
  }
  return `proyek-${randomBytes(4).toString("hex")}`
}

const PRODUCT_RANK: Record<string, number> = { essential: 1, signature: 2, prestige: 3, elite: 4 }

/** A draft keeps the strongest product among its packages. */
function productRank(code: string): number {
  if (PRODUCT_RANK[code]) return PRODUCT_RANK[code]
  if (code.startsWith("dgb_")) return 2.5
  return 0
}

function splitDraftName(name: string): { bride: string; groom: string } {
  const parts = String(name || "")
    .split("&")
    .map((part) => part.trim())
    .filter(Boolean)
  if (parts.length >= 2) return { bride: parts[0], groom: parts.slice(1).join(" & ") }
  return { bride: String(name || "").trim(), groom: "" }
}

export type ConfirmOrderInput = {
  organizationId: string
  orderId: string
  memberId?: string | null
  draftIds?: string[]
}

export type ConfirmOrderResult =
  | {
      ok: true
      orderStatus: string
      profiles: { id: string; draftId: string; name: string }[]
      skipped: number
    }
  | { ok: false; error: string; status: number }

/**
 * Turn draft projects into real `wedding_profiles`: link the items, attach the
 * organizer packages, allocate the order payment proportionally, and notify the
 * client. Idempotent: only `draft` drafts are processed.
 */
export async function confirmOrder(input: ConfirmOrderInput): Promise<ConfirmOrderResult> {
  const { data: order } = await supabaseAdmin
    .from("client_orders")
    .select("*, organizations (id, slug, name, max_active_projects)")
    .eq("id", input.orderId)
    .eq("organization_id", input.organizationId)
    .maybeSingle()

  if (!order) return { ok: false, error: "Pesanan tidak ditemukan.", status: 404 }
  if (order.status === "cancelled") return { ok: false, error: "Pesanan sudah dibatalkan.", status: 409 }
  if (!order.user_id) return { ok: false, error: "Pesanan belum diklaim oleh klien.", status: 409 }

  const org = Array.isArray(order.organizations) ? order.organizations[0] : order.organizations
  if (!org) return { ok: false, error: "Organizer tidak ditemukan.", status: 404 }

  const { data: allDrafts } = await supabaseAdmin
    .from("client_order_drafts")
    .select("*")
    .eq("order_id", order.id)
    .order("sort_order", { ascending: true })

  const drafts = (allDrafts || []).filter(
    (draft) => draft.status === "draft" && (!input.draftIds?.length || input.draftIds.includes(draft.id)),
  ) as OrderDraftRow[]
  if (drafts.length === 0) return { ok: false, error: "Tidak ada draf yang bisa dikonfirmasi.", status: 409 }

  const { data: items } = await supabaseAdmin
    .from("client_order_items")
    .select("*")
    .eq("order_id", order.id)
    .is("deleted_at", null)
    .order("sort_order", { ascending: true })
  const itemRows = (items || []) as OrderItemRow[]
  const itemsByDraft = new Map<string, OrderItemRow[]>()
  for (const item of itemRows) {
    if (!item.draft_project_id) continue
    const bucket = itemsByDraft.get(item.draft_project_id) || []
    bucket.push(item)
    itemsByDraft.set(item.draft_project_id, bucket)
  }

  const { count: activeCount } = await supabaseAdmin
    .from("wedding_profiles")
    .select("id", { count: "exact", head: true })
    .eq("organization_id", input.organizationId)
    .eq("wo_archived", false)
  const limit = Number(org.max_active_projects) || 0

  const stages = await getOrganizationStages(input.organizationId)
  const firstStage = stages[0] || DEFAULT_WO_STAGES[0]
  const totalDp = Math.max(0, Number(order.dp_amount) || 0)
  const orderSubtotal = itemRows.reduce((sum, item) => sum + Number(item.subtotal || 0), 0)

  // Proportional DP allocation per item; the last item absorbs the rounding.
  const allocations = new Map<string, number>()
  if (totalDp > 0 && orderSubtotal > 0) {
    let assigned = 0
    itemRows.forEach((item, index) => {
      const amount =
        index === itemRows.length - 1
          ? Math.max(0, totalDp - assigned)
          : Math.round((Number(item.subtotal || 0) / orderSubtotal) * totalDp)
      assigned += amount
      allocations.set(item.id, amount)
    })
  }

  const packageCodes = new Map<string, string | null>()
  const packageIds = [...new Set(itemRows.map((item) => item.wo_package_id).filter(Boolean))] as string[]
  if (packageIds.length > 0) {
    const { data: packRows } = await supabaseAdmin
      .from("wo_packages")
      .select("id, entitlement_package_code")
      .in("id", packageIds)
    for (const row of packRows || []) packageCodes.set(String(row.id), row.entitlement_package_code)
  }

  // One wedding profile per organizer package that carries an Aksaraa product.
  // A package without a product stays an order line only (no dashboard, no
  // antrian), so profile.payment_status always means "this product's payment".
  const created: { id: string; draftId: string; name: string }[] = []
  const now = isoNow()
  let profilesToCreate = 0
  for (const draft of drafts) {
    const draftItems = itemsByDraft.get(draft.id) || []
    // Every package with an Aksaraa product becomes its own invitation.
    profilesToCreate += draftItems.filter(
      (item) => item.wo_package_id && packageCodes.get(item.wo_package_id),
    ).length
  }
  if (limit > 0 && (activeCount || 0) + profilesToCreate > limit) {
    return {
      ok: false,
      error: `Kuota proyek aktif tidak cukup (${limit}). Arsipkan proyek lama atau hubungi Aksaraa.`,
      status: 409,
    }
  }

  for (const draft of drafts) {
    const draftItems = itemsByDraft.get(draft.id) || []
    if (draftItems.length === 0) continue

    const details = (draft.details || {}) as OrderEventDetails
    // A draft name is a package label, never a couple name. Without couple
    // names there is no invitation slug yet: the row is created unpublished
    // with a placeholder slug that is replaced once the names are known.
    const brideRaw = String(details.bride_name || "").trim()
    const groomRaw = String(details.groom_name || "").trim()
    const namesReady = Boolean(brideRaw || groomRaw)
    const bride = brideRaw || "Klien"
    const groom = groomRaw
    const coupleName = `${bride}${groom ? ` & ${groom}` : ""}`
    const eventDate = draft.event_date || order.created_at.slice(0, 10)
    const guestCount = Number(details.guest_count) > 0 ? Number(details.guest_count) : 200

    const productItems = draftItems.filter(
      (item) => item.wo_package_id && packageCodes.get(item.wo_package_id),
    )
    let firstProfileId: string | null = null

    if (productItems.length === 0) {
      // Packages without an Aksaraa product stay order lines, never projects.
      for (const item of draftItems) {
        await supabaseAdmin
          .from("client_order_items")
          .update({ status: "confirmed" })
          .eq("id", item.id)
      }
    } else {
      // Every package with an Aksaraa product becomes its own invitation: one
      // profile, one ops queue and one product order, grouped under the draft.
      for (const item of productItems) {
        const product = String(packageCodes.get(item.wo_package_id as string) || "")
        const itemTotal =
          Number(item.subtotal) || orderItemSubtotal(Number(item.unit_price), Number(item.qty))
        const slug = namesReady
          ? await availableProfileSlug(input.organizationId, bride, groom)
          : `draft-${randomBytes(4).toString("hex")}`

        const { data: profile, error: profileError } = await supabaseAdmin
          .from("wedding_profiles")
          .insert({
            user_id: order.user_id,
            event_type: "wedding",
            bride_name: bride,
            groom_name: groom,
            estimated_wedding_date: eventDate,
            estimated_guest_count: guestCount,
            slug,
            whatsapp_number: order.phone,
            package_type: product,
            payment_status: "UNPAID",
            total_project_cost: itemTotal,
            organization_id: input.organizationId,
            wo_package_id: item.wo_package_id,
            wo_stage: firstStage.code,
            wo_progress: firstStage.progress,
            wo_project_price: itemTotal,
            wo_started_at: now.slice(0, 10),
            claimed_at: order.claimed_at || now,
            project_group_id: draft.id,
          })
          .select("id")
          .single()

        if (profileError || !profile) {
          return {
            ok: false,
            error: profileError?.message || "Gagal membuat proyek dari draf.",
            status: 500,
          }
        }

        await supabaseAdmin.from("profile_packages").insert({
          profile_id: profile.id,
          wo_package_id: item.wo_package_id,
          package_name: item.package_name,
          price: Number(item.unit_price) || 0,
          qty: Number(item.qty) || 1,
          is_primary: true,
          product_code: product,
        })

        await supabaseAdmin
          .from("client_order_items")
          .update({ status: "confirmed", wedding_profile_id: profile.id })
          .eq("id", item.id)

        await ensureProfileQueue(profile.id)

        const aksaraaOrder = await createOrder({
          organizationId: input.organizationId,
          profileId: profile.id,
          code: product,
          memberId: input.memberId || "",
        })
        if (aksaraaOrder.error) {
          await supabaseAdmin
            .from("ops_queue")
            .update({ status: "dibatalkan" })
            .eq("wedding_profile_id", profile.id)
          return {
            ok: false,
            error: aksaraaOrder.error,
            status: 400,
          }
        }

        await supabaseAdmin.from("project_updates").insert({
          organization_id: input.organizationId,
          wedding_profile_id: profile.id,
          stage_code: firstStage.code,
          title: "Undangan dibuat dari pesanan",
          body: `Undangan ${coupleName} (${item.package_name}) dimulai dari pesanan ${orderNumber(order)}.`,
          progress: firstStage.progress,
          visibility: "client",
          attachments: [],
          created_by: input.memberId || null,
        })

        try {
          const { notifyConfirmedProjectGroup } = await import("@/lib/notifyGroup")
          await notifyConfirmedProjectGroup({
            wedding_profile_id: profile.id,
            organization_name: org.name,
            couple: coupleName,
            package_name: item.package_name,
            product_code: product,
            event_date: eventDate,
            project_price: itemTotal,
            slug,
          })
        } catch (error) {
          console.error("[orderService] sales group notification failed", error)
        }

        if (!firstProfileId) firstProfileId = profile.id
        created.push({ id: profile.id, draftId: draft.id, name: coupleName })
      }

      // Packages without a product stay order lines: no invitation, no queue.
      for (const item of draftItems) {
        if (productItems.includes(item)) continue
        await supabaseAdmin
          .from("client_order_items")
          .update({ status: "confirmed" })
          .eq("id", item.id)
      }
    }

    // DP allocation is client→organizer money and is tracked per order item,
    // independent of the Aksaraa product payment.
    for (const item of draftItems) {
      const amount = allocations.get(item.id) || 0
      if (amount <= 0) continue
      await supabaseAdmin.from("client_order_item_payments").insert({
        order_item_id: item.id,
        amount,
        paid_at: order.claimed_at || now,
        note: order.payment_note || null,
      })
    }

    await supabaseAdmin
      .from("client_order_drafts")
      .update({ status: "confirmed", wedding_profile_id: firstProfileId, updated_at: now })
      .eq("id", draft.id)
  }

  if (created.length === 0 && drafts.every((draft) => (itemsByDraft.get(draft.id) || []).length === 0)) {
    return { ok: false, error: "Draf tidak memiliki item untuk dikonfirmasi.", status: 409 }
  }

  const { data: remaining } = await supabaseAdmin
    .from("client_order_drafts")
    .select("id")
    .eq("order_id", order.id)
    .eq("status", "draft")
  const orderStatus = (remaining || []).length > 0 ? "partially_confirmed" : "confirmed"
  await supabaseAdmin
    .from("client_orders")
    .update({ status: orderStatus, updated_at: now })
    .eq("id", order.id)

  for (const profile of created) {
    await notifyClient({
      organizationId: input.organizationId,
      profileId: profile.id,
      type: "order_confirmed",
      title: "Pesanan Anda dikonfirmasi",
      body: `Tim ${org.name} sudah menyiapkan proyek ${profile.name}.`,
      href: `/portal/${org.slug}/orders/${order.id}`,
    })
  }

  return {
    ok: true,
    orderStatus,
    profiles: created,
    skipped: (allDrafts || []).length - drafts.length,
  }
}

async function orderForOrg(orderId: string, organizationId: string) {
  const { data } = await supabaseAdmin
    .from("client_orders")
    .select("*")
    .eq("id", orderId)
    .eq("organization_id", organizationId)
    .maybeSingle()
  return data
}

export async function patchOrder(input: {
  organizationId: string
  orderId: string
  patch: {
    payment_status?: string
    dp_amount?: number
    payment_method?: string | null
    payment_note?: string | null
    notes?: string | null
    status?: string
  }
}) {
  const order = await orderForOrg(input.orderId, input.organizationId)
  if (!order) return { error: "Pesanan tidak ditemukan.", status: 404 }
  if (order.status === "cancelled") return { error: "Pesanan sudah dibatalkan.", status: 409 }

  const patch: Record<string, unknown> = { updated_at: isoNow() }
  if (input.patch.payment_status && ["UNPAID", "PARTIAL_DP", "FULLY_PAID"].includes(input.patch.payment_status)) {
    patch.payment_status = input.patch.payment_status
  }
  if (input.patch.dp_amount !== undefined) {
    patch.dp_amount = Math.max(0, Math.min(Number(order.total) || 0, Number(input.patch.dp_amount) || 0))
  }
  if (input.patch.payment_method !== undefined) {
    patch.payment_method = String(input.patch.payment_method || "").trim().slice(0, 60) || null
  }
  if (input.patch.payment_note !== undefined) {
    patch.payment_note = String(input.patch.payment_note || "").trim().slice(0, 500) || null
  }
  if (input.patch.notes !== undefined) {
    patch.notes = String(input.patch.notes || "").trim().slice(0, 1000) || null
  }
  if (input.patch.status === "cancelled") {
    patch.status = "cancelled"

    // Cancel the projects this order produced, but never drop an Aksaraa
    // product that was already paid: it stays billable and visible to ops.
    const { data: links } = await supabaseAdmin
      .from("client_order_items")
      .select("wedding_profile_id")
      .eq("order_id", order.id)
      .not("wedding_profile_id", "is", null)
    const profileIds = [...new Set((links || []).map((row) => String(row.wedding_profile_id)))]

    for (const profileId of profileIds) {
      const { data: paidProduct } = await supabaseAdmin
        .from("organizer_orders")
        .select("id")
        .eq("wedding_profile_id", profileId)
        .eq("status", "paid")
        .limit(1)
        .maybeSingle()

      // A paid Aksaraa product is non-refundable: its invitation and its ops
      // queue stay alive even when the order is cancelled.
      if (paidProduct) continue

      await supabaseAdmin
        .from("wedding_profiles")
        .update({ cancelled_at: isoNow(), updated_at: isoNow() })
        .eq("id", profileId)
      await supabaseAdmin
        .from("ops_queue")
        .update({ status: "dibatalkan" })
        .eq("wedding_profile_id", profileId)
    }
  }

  const { error } = await supabaseAdmin
    .from("client_orders")
    .update(patch)
    .eq("id", order.id)
    .eq("organization_id", input.organizationId)
  return error ? { error: error.message, status: 500 } : {}
}

export async function patchDraft(input: {
  organizationId: string
  orderId: string
  draftId: string
  patch: { name?: string; event_date?: string | null; details?: Record<string, unknown> }
}) {
  const order = await orderForOrg(input.orderId, input.organizationId)
  if (!order) return { error: "Pesanan tidak ditemukan.", status: 404 }

  const { data: draft } = await supabaseAdmin
    .from("client_order_drafts")
    .select("*")
    .eq("id", input.draftId)
    .eq("order_id", order.id)
    .maybeSingle()
  if (!draft) return { error: "Draf tidak ditemukan.", status: 404 }
  if (draft.status !== "draft") return { error: "Draf ini sudah diproses.", status: 409 }

  const config = orderVerticalConfig(order.vertical)
  const orderFields = await organizationOrderFields(order.organization_id, order.vertical)
  const patch: Record<string, unknown> = { updated_at: isoNow() }
  if (input.patch.name !== undefined) {
    const name = String(input.patch.name || "").trim().slice(0, 160)
    if (!name) return { error: "Nama draf wajib diisi.", status: 400 }
    patch.name = name
  }
  if (input.patch.event_date !== undefined) {
    const date = String(input.patch.event_date || "").trim()
    if (date && !DATE_RE.test(date)) return { error: "Tanggal tidak valid.", status: 400 }
    patch.event_date = date || null
    if (date) {
      await supabaseAdmin
        .from("client_order_items")
        .update({ event_date: date })
        .eq("draft_project_id", draft.id)
    }
  }
  if (input.patch.details !== undefined) {
    patch.details = normalizeEventDetails(config, input.patch.details, orderFields)
  }

  const { error } = await supabaseAdmin
    .from("client_order_drafts")
    .update(patch)
    .eq("id", draft.id)
    .eq("order_id", order.id)
  return error ? { error: error.message, status: 500 } : {}
}

export async function deleteDraft(input: {
  organizationId: string
  orderId: string
  draftId: string
}) {
  const order = await orderForOrg(input.orderId, input.organizationId)
  if (!order) return { error: "Pesanan tidak ditemukan.", status: 404 }

  const { data: draft } = await supabaseAdmin
    .from("client_order_drafts")
    .select("id, status")
    .eq("id", input.draftId)
    .eq("order_id", order.id)
    .maybeSingle()
  if (!draft) return { error: "Draf tidak ditemukan.", status: 404 }
  if (draft.status !== "draft") return { error: "Draf ini sudah diproses.", status: 409 }

  const { count } = await supabaseAdmin
    .from("client_order_items")
    .select("id", { count: "exact", head: true })
    .eq("draft_project_id", draft.id)
  if ((count || 0) > 0) return { error: "Hapus hanya draf kosong. Pindahkan item terlebih dahulu.", status: 409 }

  const { error } = await supabaseAdmin
    .from("client_order_drafts")
    .delete()
    .eq("id", draft.id)
    .eq("order_id", order.id)
  return error ? { error: error.message, status: 500 } : {}
}

export async function splitDraft(input: {
  organizationId: string
  orderId: string
  draftId: string
  itemIds: string[]
}) {
  const order = await orderForOrg(input.orderId, input.organizationId)
  if (!order) return { error: "Pesanan tidak ditemukan.", status: 404 }

  const itemIds = [...new Set((input.itemIds || []).map(String).filter(Boolean))]
  if (itemIds.length === 0) return { error: "Pilih item yang akan dipisahkan.", status: 400 }

  const { data: draft } = await supabaseAdmin
    .from("client_order_drafts")
    .select("*")
    .eq("id", input.draftId)
    .eq("order_id", order.id)
    .maybeSingle()
  if (!draft) return { error: "Draf tidak ditemukan.", status: 404 }
  if (draft.status !== "draft") return { error: "Draf ini sudah diproses.", status: 409 }

  const { data: items } = await supabaseAdmin
    .from("client_order_items")
    .select("id, package_name, draft_project_id")
    .eq("order_id", order.id)
    .in("id", itemIds)
  const movable = (items || []).filter((item) => item.draft_project_id === draft.id)
  if (movable.length === 0) return { error: "Item tidak ada di draf ini.", status: 400 }

  const { count: sourceCount } = await supabaseAdmin
    .from("client_order_items")
    .select("id", { count: "exact", head: true })
    .eq("draft_project_id", draft.id)
  if ((sourceCount || 0) <= movable.length) {
    return { error: "Sisakan minimal satu item di draf asal.", status: 409 }
  }

  const { data: maxRow } = await supabaseAdmin
    .from("client_order_drafts")
    .select("sort_order")
    .eq("order_id", order.id)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle()

  const name = movable.map((item) => item.package_name).join(" + ").slice(0, 160) || `${draft.name} (pisah)`
  const { data: created, error } = await supabaseAdmin
    .from("client_order_drafts")
    .insert({
      order_id: order.id,
      name,
      event_type: draft.event_type,
      event_date: draft.event_date,
      details: draft.details || {},
      status: "draft",
      sort_order: Number(maxRow?.sort_order || 0) + 1,
    })
    .select("id")
    .single()
  if (error || !created) return { error: error?.message || "Gagal memisahkan draf.", status: 500 }

  await supabaseAdmin
    .from("client_order_items")
    .update({ draft_project_id: created.id })
    .eq("order_id", order.id)
    .in("id", movable.map((item) => item.id))

  return { draftId: created.id as string }
}

export async function mergeDrafts(input: {
  organizationId: string
  orderId: string
  targetId: string
  sourceIds: string[]
}) {
  const order = await orderForOrg(input.orderId, input.organizationId)
  if (!order) return { error: "Pesanan tidak ditemukan.", status: 404 }

  const sourceIds = [...new Set((input.sourceIds || []).map(String).filter((id) => id && id !== input.targetId))]
  if (sourceIds.length === 0) return { error: "Pilih draf yang akan digabungkan.", status: 400 }

  const { data: drafts } = await supabaseAdmin
    .from("client_order_drafts")
    .select("id, status, event_date")
    .eq("order_id", order.id)
    .in("id", [input.targetId, ...sourceIds])
  const target = (drafts || []).find((draft) => draft.id === input.targetId)
  if (!target || target.status !== "draft") return { error: "Draf tujuan tidak valid.", status: 400 }
  const sources = (drafts || []).filter((draft) => sourceIds.includes(draft.id))
  if (sources.length !== sourceIds.length) return { error: "Draf sumber tidak ditemukan.", status: 404 }
  if (sources.some((draft) => draft.status !== "draft")) {
    return { error: "Draf yang sudah diproses tidak bisa digabungkan.", status: 409 }
  }
  const targetDate = String(target.event_date || "")
  if (sources.some((draft) => String(draft.event_date || "") !== targetDate)) {
    return { error: "Gabungkan hanya draf dengan tanggal yang sama.", status: 409 }
  }

  await supabaseAdmin
    .from("client_order_items")
    .update({ draft_project_id: input.targetId })
    .eq("order_id", order.id)
    .in("draft_project_id", sourceIds)
  await supabaseAdmin
    .from("client_order_drafts")
    .delete()
    .eq("order_id", order.id)
    .in("id", sourceIds)

  return { targetId: input.targetId }
}

export async function getOrderNumber(orderId: string) {
  return orderNumber({ id: orderId })
}

export type OrgOrderListRow = OrderRow & {
  items_count: number
  drafts_count: number
  projects_count: number
  first_event_date: string | null
}

export async function listOrganizationOrders(organizationId: string): Promise<OrgOrderListRow[]> {
  const { data: orders } = await supabaseAdmin
    .from("client_orders")
    .select("*")
    .eq("organization_id", organizationId)
    .neq("status", "unclaimed")
    .not("claimed_at", "is", null)
    .order("created_at", { ascending: false })
    .limit(200)

  const rows = (orders || []) as OrderRow[]
  if (rows.length === 0) return []
  const ids = rows.map((row) => row.id)
  const [{ data: items }, { data: drafts }] = await Promise.all([
    supabaseAdmin.from("client_order_items").select("order_id, event_date").in("order_id", ids),
    supabaseAdmin.from("client_order_drafts").select("order_id, status, wedding_profile_id").in("order_id", ids),
  ])

  const itemsByOrder = new Map<string, { count: number; firstDate: string | null }>()
  for (const item of items || []) {
    const row = itemsByOrder.get(item.order_id) || { count: 0, firstDate: null }
    row.count += 1
    const date = String(item.event_date || "")
    if (date && (!row.firstDate || date < row.firstDate)) row.firstDate = date
    itemsByOrder.set(item.order_id, row)
  }
  const draftStats = new Map<string, { drafts: number; projects: number }>()
  for (const draft of drafts || []) {
    const row = draftStats.get(draft.order_id) || { drafts: 0, projects: 0 }
    if (draft.status !== "cancelled") row.drafts += 1
    if (draft.wedding_profile_id) row.projects += 1
    draftStats.set(draft.order_id, row)
  }

  return rows.map((row) => ({
    ...row,
    items_count: itemsByOrder.get(row.id)?.count || 0,
    drafts_count: draftStats.get(row.id)?.drafts || 0,
    projects_count: draftStats.get(row.id)?.projects || 0,
    first_event_date: itemsByOrder.get(row.id)?.firstDate || null,
  }))
}

async function orderDetail(order: OrderRow) {
  const [{ data: items }, { data: drafts }] = await Promise.all([
    supabaseAdmin
      .from("client_order_items")
      .select("*")
      .eq("order_id", order.id)
      .is("deleted_at", null)
      .order("sort_order", { ascending: true }),
    supabaseAdmin
      .from("client_order_drafts")
      .select("*")
      .eq("order_id", order.id)
      .order("sort_order", { ascending: true }),
  ])

  // One package can hold several products, so read the profile links from the
  // items (a draft keeps only the first profile for backward compatibility).
  const projectIds = [
    ...new Set(
      (items || [])
        .map((item) => item.wedding_profile_id)
        .filter(Boolean) as string[],
    ),
  ]
  const { data: profiles } = projectIds.length
    ? await supabaseAdmin
        .from("wedding_profiles")
        .select("id, bride_name, groom_name, slug, estimated_wedding_date, wo_stage, wo_progress, package_type, payment_status, is_published, cancelled_at")
        .in("id", projectIds)
    : { data: [] as Record<string, unknown>[] }

  const { data: products } = projectIds.length
    ? await supabaseAdmin
        .from("organizer_orders")
        .select("wedding_profile_id, package_code, price, status")
        .in("wedding_profile_id", projectIds)
        .order("created_at", { ascending: false })
    : { data: [] as { wedding_profile_id: string; package_code: string; price: number; status: string }[] }

  const { data: site } = await supabaseAdmin
    .from("organization_sites")
    .select("content")
    .eq("organization_id", order.organization_id)
    .maybeSingle()

  return {
    order,
    order_number: orderNumber(order),
    items: (items || []) as OrderItemRow[],
    drafts: (drafts || []) as OrderDraftRow[],
    profiles: profiles || [],
    products: products || [],
    order_fields: await organizationOrderFields(order.organization_id, order.vertical),
  }
}

export async function getOrganizationOrder(organizationId: string, orderId: string) {
  const { data: order } = await supabaseAdmin
    .from("client_orders")
    .select("*")
    .eq("id", orderId)
    .eq("organization_id", organizationId)
    .maybeSingle()
  if (!order) return null
  if (!order.claimed_at || order.status === "unclaimed") return null
  return orderDetail(order as OrderRow)
}

export async function listClientOrders(organizationId: string, userId: string) {
  const { data: orders } = await supabaseAdmin
    .from("client_orders")
    .select("*")
    .eq("organization_id", organizationId)
    .eq("user_id", userId)
    .neq("status", "unclaimed")
    .order("created_at", { ascending: false })
    .limit(50)

  const rows = (orders || []) as OrderRow[]
  if (rows.length === 0) return []
  const ids = rows.map((row) => row.id)
  const { data: items } = await supabaseAdmin
    .from("client_order_items")
    .select("order_id, package_name, qty, subtotal, event_date")
    .in("order_id", ids)
    .is("deleted_at", null)
  const { data: drafts } = await supabaseAdmin
    .from("client_order_drafts")
    .select("order_id, status, wedding_profile_id")
    .in("order_id", ids)

  const itemsByOrder = new Map<string, { count: number; firstDate: string | null }>()
  for (const item of items || []) {
    const row = itemsByOrder.get(item.order_id) || { count: 0, firstDate: null }
    row.count += 1
    const date = String(item.event_date || "")
    if (date && (!row.firstDate || date < row.firstDate)) row.firstDate = date
    itemsByOrder.set(item.order_id, row)
  }
  const projectStats = new Map<string, number>()
  for (const draft of drafts || []) {
    if (!draft.wedding_profile_id) continue
    projectStats.set(draft.order_id, (projectStats.get(draft.order_id) || 0) + 1)
  }

  return rows.map((row) => ({
    ...row,
    items_count: itemsByOrder.get(row.id)?.count || 0,
    projects_count: projectStats.get(row.id) || 0,
    first_event_date: itemsByOrder.get(row.id)?.firstDate || null,
  }))
}

export async function getClientOrder(organizationId: string, userId: string, orderId: string) {
  const { data: order } = await supabaseAdmin
    .from("client_orders")
    .select("*")
    .eq("id", orderId)
    .eq("organization_id", organizationId)
    .eq("user_id", userId)
    .neq("status", "unclaimed")
    .maybeSingle()
  if (!order) return null
  return orderDetail(order as OrderRow)
}

export async function listClientProjects(organizationId: string, userId: string) {
  const { data } = await supabaseAdmin
    .from("wedding_profiles")
    .select(
      "id, bride_name, groom_name, slug, estimated_wedding_date, wo_stage, wo_progress, payment_status, is_published, cancelled_at, project_group_id, created_at, package_type, wo_packages (name)",
    )
    .eq("organization_id", organizationId)
    .eq("user_id", userId)
    .eq("wo_archived", false)
    .order("created_at", { ascending: false })
  return data || []
}

/** Items are removed softly: the row stays, the client and totals drop it. */
export async function deleteOrderItem(input: {
  organizationId: string
  orderId: string
  itemId: string
}): Promise<{ error?: string; status?: number }> {
  const order = await orderForOrg(input.orderId, input.organizationId)
  if (!order) return { error: "Pesanan tidak ditemukan.", status: 404 }
  if (order.status === "cancelled") return { error: "Pesanan sudah dibatalkan.", status: 409 }

  const { data: item } = await supabaseAdmin
    .from("client_order_items")
    .select("id, draft_project_id, status")
    .eq("id", input.itemId)
    .eq("order_id", order.id)
    .is("deleted_at", null)
    .maybeSingle()
  if (!item) return { error: "Item tidak ditemukan.", status: 404 }
  if (item.status === "confirmed") {
    return { error: "Item yang sudah menjadi proyek tidak bisa dihapus.", status: 409 }
  }

  const { error } = await supabaseAdmin
    .from("client_order_items")
    .update({ deleted_at: isoNow() })
    .eq("id", item.id)
  if (error) return { error: error.message, status: 500 }

  const { data: remaining } = await supabaseAdmin
    .from("client_order_items")
    .select("subtotal")
    .eq("order_id", order.id)
    .is("deleted_at", null)
  const total = (remaining || []).reduce((sum, row) => sum + Number(row.subtotal || 0), 0)
  await supabaseAdmin.from("client_orders").update({ total, updated_at: isoNow() }).eq("id", order.id)

  if (item.draft_project_id) {
    const { data: draftItems } = await supabaseAdmin
      .from("client_order_items")
      .select("id")
      .eq("draft_project_id", item.draft_project_id)
      .is("deleted_at", null)
    if (!draftItems || draftItems.length === 0) {
      await supabaseAdmin.from("client_order_drafts").delete().eq("id", item.draft_project_id)
    }
  }

  return {}
}
