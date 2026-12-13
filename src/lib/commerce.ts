import { supabaseAdmin } from "@/lib/supabase"
import { getAksaraaCatalogue, type CatalogueItem } from "@/lib/aksaraaCatalogue"
import { seedQueueFeatureActions } from "@/lib/featureActions"

export const INVITATION_PRODUCT_CODES = new Set(["essential", "signature", "prestige", "elite"])

export type OrderStatus = "pending_payment" | "paid" | "cancelled" | "refunded"

export type OrganizerOrder = {
  id: string
  organization_id: string
  wedding_profile_id: string
  package_code: string
  price: number
  commission_amount: number
  net_amount: number
  status: OrderStatus
  source: string
  note: string | null
  paid_at: string | null
  created_at: string
}

export async function findCatalogueItem(
  code: string,
  organizationId?: string | null,
): Promise<CatalogueItem | null> {
  const { groups } = await getAksaraaCatalogue(organizationId)
  for (const group of groups) {
    const item = group.items.find((i) => i.code === code)
    if (item) return item
  }
  return null
}

export async function listProjectProducts(profileId: string, organizationId: string) {
  const [products, orders] = await Promise.all([
    supabaseAdmin
      .from("project_products")
      .select("id, package_code, status, activated_at, order_id")
      .eq("wedding_profile_id", profileId)
      .eq("organization_id", organizationId)
      .order("activated_at", { ascending: false }),
    supabaseAdmin
      .from("organizer_orders")
      .select("id, package_code, price, commission_amount, net_amount, status, note, paid_at, created_at")
      .eq("wedding_profile_id", profileId)
      .eq("organization_id", organizationId)
      .order("created_at", { ascending: false })
      .limit(50),
  ])
  return { products: products.data || [], orders: orders.data || [] }
}

async function seedFeaturesForProfile(profileId: string): Promise<void> {
  const { data: profile } = await supabaseAdmin
    .from("wedding_profiles")
    .select("package_type, undangan_fisik, galeri_addon")
    .eq("id", profileId)
    .maybeSingle()
  if (!profile?.package_type) return
  const { data: queue } = await supabaseAdmin
    .from("ops_queue")
    .select("id")
    .eq("wedding_profile_id", profileId)
    .maybeSingle()
  if (!queue) return
  await seedQueueFeatureActions({
    queueId: queue.id,
    profileId,
    packageType: profile.package_type,
    undanganFisik: profile.undangan_fisik,
    galeriAddon: profile.galeri_addon,
  })
}

/** Reactivation reuses the same queue; a cancelled queue goes back to unpaid. */
async function ensureQueue(profileId: string, organizationId: string): Promise<void> {
  const { data: queue } = await supabaseAdmin
    .from("ops_queue")
    .select("id, status")
    .eq("wedding_profile_id", profileId)
    .maybeSingle()
  if (!queue) {
    await supabaseAdmin.from("ops_queue").insert({
      wedding_profile_id: profileId,
      status: "belum_bayar",
      sla_started_at: new Date().toISOString(),
    })
    return
  }
  if (queue.status === "dibatalkan") {
    await supabaseAdmin.from("ops_queue").update({ status: "belum_bayar" }).eq("id", queue.id)
  }
}

export async function createOrder(input: {
  organizationId: string
  profileId: string
  code: string
  memberId: string
  note?: string
}): Promise<{ order?: OrganizerOrder; error?: string }> {
  const code = String(input.code || "")
  const standalone = INVITATION_PRODUCT_CODES.has(code) || code.startsWith("dgb_")

  if (standalone || code === "gt") {
    const { data: active } = await supabaseAdmin
      .from("project_products")
      .select("package_code")
      .eq("wedding_profile_id", input.profileId)
      .eq("status", "active")
    const activeCodes = (active || []).map((row) => String(row.package_code))
    const activeStandalone = activeCodes.find(
      (value) => INVITATION_PRODUCT_CODES.has(value) || value.startsWith("dgb_"),
    )

    if (code === "gt" && !activeStandalone) {
      return { error: "Pilih undangan atau buku tamu dulu sebelum menambah galeri." }
    }
    if (standalone && activeStandalone) {
      if (activeStandalone === code) return { error: "Produk ini sudah aktif di proyek." }
      const { data: paid } = await supabaseAdmin
        .from("organizer_orders")
        .select("id")
        .eq("wedding_profile_id", input.profileId)
        .eq("package_code", activeStandalone)
        .eq("status", "paid")
        .limit(1)
        .maybeSingle()
      if (paid) {
        return {
          error: "Produk standalone sudah lunas. Gunakan Ganti Paket untuk mengajukan perubahan produk.",
        }
      }
    }
    if (code === "gt" && activeCodes.includes("gt")) {
      return { error: "Galeri tamu sudah aktif. Ajukan perubahan kuota lewat tinjauan." }
    }
  }

  const item = await findCatalogueItem(code, input.organizationId)
  if (!item) return { error: "Produk Aksaraa tidak tersedia." }

  const { data, error } = await supabaseAdmin
    .from("organizer_orders")
    .insert({
      organization_id: input.organizationId,
      wedding_profile_id: input.profileId,
      package_code: item.code,
      price: item.price,
      commission_amount: item.commission,
      net_amount: item.net,
      status: "pending_payment",
      source: "organizer",
      note: input.note?.trim().slice(0, 500) || null,
      created_by: input.memberId,
    })
    .select("*")
    .single()

  if (error || !data) return { error: error?.message || "Gagal membuat order." }

  // The organizer gets the product immediately; the order is only the Aksaraa
  // receivable. Ops marking it paid no longer decides whether the client has an
  // invitation.
  await applyEntitlement({
    organizationId: input.organizationId,
    profileId: input.profileId,
    orderId: data.id,
    code: String(item.code),
  })
  await ensureQueue(input.profileId, input.organizationId)
  await seedFeaturesForProfile(input.profileId)
  if (item.code === "gt") {
    await supabaseAdmin.from("wedding_profiles").update({ galeri_addon: true }).eq("id", input.profileId)
  }

  return { order: data as OrganizerOrder }
}

/**
 * The Aksaraa product an organizer package includes becomes an order as soon as
 * the project exists: the organizer still owes Aksaraa for it, so it starts as
 * pending_payment and only activates on payment. Pending orders for products
 * the project no longer includes are cancelled; paid ones stay as history.
 */
export async function syncIncludedOrder(input: {
  organizationId: string
  profileId: string
  packageCode: string | null
  memberId: string
  note?: string
}): Promise<OrganizerOrder | null> {
  const now = new Date().toISOString()
  let cancel = supabaseAdmin
    .from("organizer_orders")
    .update({ status: "cancelled", updated_at: now })
    .eq("organization_id", input.organizationId)
    .eq("wedding_profile_id", input.profileId)
    .eq("status", "pending_payment")
  if (input.packageCode) cancel = cancel.neq("package_code", input.packageCode)
  await cancel

  if (!input.packageCode) return null

  const { data: existing } = await supabaseAdmin
    .from("organizer_orders")
    .select("*")
    .eq("organization_id", input.organizationId)
    .eq("wedding_profile_id", input.profileId)
    .eq("package_code", input.packageCode)
    .in("status", ["pending_payment", "paid"])
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle()
  if (existing) return existing as OrganizerOrder

  const result = await createOrder({
    organizationId: input.organizationId,
    profileId: input.profileId,
    code: input.packageCode,
    memberId: input.memberId,
    note: input.note,
  })
  return result.order ?? null
}

/**
 * Keep exactly one open product order for a project. When the product changes
 * while unpaid, the stale order is cancelled and a fresh one is priced from the
 * catalogue, so cost and product never drift apart.
 */
export async function replaceOpenProductOrder(input: {
  organizationId: string
  profileId: string
  code: string | null
}): Promise<void> {
  const { data: open } = await supabaseAdmin
    .from("organizer_orders")
    .select("id, package_code")
    .eq("wedding_profile_id", input.profileId)
    .eq("status", "pending_payment")
  const rows = open || []

  if (!input.code) {
    if (rows.length > 0) {
      await supabaseAdmin
        .from("organizer_orders")
        .update({ status: "cancelled" })
        .in("id", rows.map((row) => row.id))
    }
    return
  }

  if (rows.some((row) => row.package_code === input.code)) return

  if (rows.length > 0) {
    await supabaseAdmin
      .from("organizer_orders")
      .update({ status: "cancelled" })
      .in("id", rows.map((row) => row.id))
  }

  const { data: owner } = await supabaseAdmin
    .from("organization_members")
    .select("id")
    .eq("organization_id", input.organizationId)
    .in("role", ["owner", "admin"])
    .limit(1)
    .maybeSingle()
  if (!owner) return
  await createOrder({
    organizationId: input.organizationId,
    profileId: input.profileId,
    code: input.code,
    memberId: String(owner.id),
  })
}

export async function markOrderPaid(input: {
  organizationId: string
  orderId: string
  memberId: string
}): Promise<{ error?: string }> {
  const { data: order } = await supabaseAdmin
    .from("organizer_orders")
    .select("id, organization_id, wedding_profile_id, package_code, commission_amount, status")
    .eq("id", input.orderId)
    .eq("organization_id", input.organizationId)
    .maybeSingle()

  if (!order) return { error: "Order tidak ditemukan." }
  if (order.status !== "pending_payment") return { error: "Order ini sudah diproses." }

  const now = new Date().toISOString()
  const { error } = await supabaseAdmin
    .from("organizer_orders")
    .update({ status: "paid", paid_at: now, updated_at: now })
    .eq("id", order.id)
    .eq("organization_id", input.organizationId)

  if (error) return { error: error.message }

  await applyEntitlement({
    organizationId: input.organizationId,
    profileId: order.wedding_profile_id,
    orderId: order.id,
    code: String(order.package_code),
  })
  await seedFeaturesForProfile(order.wedding_profile_id)

  if (Number(order.commission_amount) > 0) {
    await supabaseAdmin.from("organizer_commissions").upsert(
      {
        organization_id: input.organizationId,
        order_id: order.id,
        amount: Number(order.commission_amount),
        status: "accrued",
      },
      { onConflict: "order_id", ignoreDuplicates: true },
    )
  }

  return {}
}

async function applyEntitlement(input: {
  organizationId: string
  profileId: string
  orderId: string
  code: string
}) {
  const { error } = await supabaseAdmin.from("project_products").upsert(
    {
      organization_id: input.organizationId,
      wedding_profile_id: input.profileId,
      package_code: input.code,
      order_id: input.orderId,
      status: "active",
      activated_at: new Date().toISOString(),
    },
    { onConflict: "wedding_profile_id,package_code" },
  )
  if (error) return

  if (!INVITATION_PRODUCT_CODES.has(input.code)) return

  // One invitation tier at a time. Previous tiers stay as history.
  await supabaseAdmin
    .from("project_products")
    .update({ status: "replaced" })
    .eq("wedding_profile_id", input.profileId)
    .eq("organization_id", input.organizationId)
    .in("package_code", [...INVITATION_PRODUCT_CODES])
    .neq("package_code", input.code)

  await supabaseAdmin
    .from("wedding_profiles")
    .update({ package_type: input.code, updated_at: new Date().toISOString() })
    .eq("id", input.profileId)
    .eq("organization_id", input.organizationId)
}

export async function cancelOrder(input: {
  organizationId: string
  orderId: string
}): Promise<{ error?: string }> {
  const { data: order } = await supabaseAdmin
    .from("organizer_orders")
    .select("id, status, wedding_profile_id, package_code")
    .eq("id", input.orderId)
    .eq("organization_id", input.organizationId)
    .maybeSingle()

  if (!order) return { error: "Order tidak ditemukan." }
  if (order.status === "paid") {
    return { error: "Order sudah lunas. Perubahan hanya dapat dilakukan oleh Aksaraa." }
  }
  if (order.status !== "pending_payment") return { error: "Order ini sudah diproses." }

  const { error } = await supabaseAdmin
    .from("organizer_orders")
    .update({ status: "cancelled", updated_at: new Date().toISOString() })
    .eq("id", order.id)
    .eq("organization_id", input.organizationId)
  if (error) return { error: error.message }

  const profileId = String(order.wedding_profile_id)
  const code = String(order.package_code)

  await supabaseAdmin
    .from("project_products")
    .update({ status: "cancelled" })
    .eq("wedding_profile_id", profileId)
    .eq("package_code", code)

  if (INVITATION_PRODUCT_CODES.has(code)) {
    await supabaseAdmin
      .from("wedding_profiles")
      .update({ package_type: null, is_published: false })
      .eq("id", profileId)
      .eq("package_type", code)
  }
  if (code === "gt") {
    await supabaseAdmin.from("wedding_profiles").update({ galeri_addon: false }).eq("id", profileId)
  }

  // Keep the queue, but mark it cancelled. Reactivation reuses the same row.
  const { data: remaining } = await supabaseAdmin
    .from("project_products")
    .select("package_code")
    .eq("wedding_profile_id", profileId)
    .eq("status", "active")
  if (!remaining?.length) {
    const { data: queue } = await supabaseAdmin
      .from("ops_queue")
      .select("id, status")
      .eq("wedding_profile_id", profileId)
      .maybeSingle()
    if (queue && queue.status !== "dibatalkan") {
      await supabaseAdmin.from("ops_queue").update({ status: "dibatalkan" }).eq("id", queue.id)
      await supabaseAdmin.from("ops_queue_status_log").insert({
        ops_queue_id: queue.id,
        kind: "cancelled",
        previous_status: queue.status,
        new_status: "dibatalkan",
        details: `Order ${code} dibatalkan oleh organizer`,
      })
    }
  }

  return {}
}

export async function commissionSummary(organizationId: string) {
  const { data } = await supabaseAdmin
    .from("organizer_commissions")
    .select("amount, status")
    .eq("organization_id", organizationId)

  const summary = { accrued: 0, paid: 0, void: 0, total: 0 }
  for (const row of data || []) {
    const amount = Number(row.amount) || 0
    if (row.status === "accrued") summary.accrued += amount
    else if (row.status === "paid") summary.paid += amount
    else if (row.status === "void") summary.void += amount
  }
  summary.total = summary.accrued + summary.paid
  return summary
}

export async function listCommissionSettings(organizationId?: string | null) {
  const [{ data: packs }, { data: settings }, { data: overrides }] = await Promise.all([
    supabaseAdmin.from("packages").select("code, name, is_active").eq("is_active", true).order("base_price"),
    supabaseAdmin.from("package_commissions").select("package_code, percent, max_amount, is_active"),
    organizationId
      ? supabaseAdmin
          .from("organization_commissions")
          .select("package_code, percent, max_amount, is_active")
          .eq("organization_id", organizationId)
      : Promise.resolve({ data: [] as { package_code: string; percent: number; max_amount: number; is_active: boolean }[] }),
  ])
  const map = new Map((settings || []).map((row) => [String(row.package_code), row]))
  const overrideMap = new Map((overrides || []).map((row) => [String(row.package_code), row]))
  return (packs || [])
    .filter(
      (p) =>
        !String(p.code).startsWith("bonus") &&
        !["cetak_undangan_bonus", "ceriavite"].includes(String(p.code)),
    )
    .map((p) => {
      const code = String(p.code)
      const org = overrideMap.get(code)
      const base = map.get(code)
      const row = org || base
      return {
        code,
        name: String(p.name),
        percent: Number(row?.percent ?? 20),
        max_amount: Number(row?.max_amount ?? 0),
        is_active: row?.is_active !== false,
        overridden: Boolean(org),
      }
    })
}

export async function updateCommissionSetting(input: {
  code: string
  percent: number
  maxAmount: number
  isActive: boolean
  organizationId?: string | null
}) {
  const percent = Math.max(0, Math.min(100, Number(input.percent) || 0))
  const maxAmount = Math.max(0, Number(input.maxAmount) || 0)
  if (input.organizationId) {
    return supabaseAdmin.from("organization_commissions").upsert(
      {
        organization_id: input.organizationId,
        package_code: input.code,
        percent,
        max_amount: maxAmount,
        is_active: input.isActive,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "organization_id,package_code" },
    )
  }
  return supabaseAdmin.from("package_commissions").upsert(
    {
      package_code: input.code,
      percent,
      max_amount: maxAmount,
      is_active: input.isActive,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "package_code" },
  )
}

export async function resetCommissionSetting(code: string, organizationId: string) {
  return supabaseAdmin
    .from("organization_commissions")
    .delete()
    .eq("organization_id", organizationId)
    .eq("package_code", code)
}


/**
 * Mirror the profile's current package/add-on into `project_products`.
 * Used when ops changes a package, so the organizer sees the same entitlement
 * as the couple and the dashboard. Orders are historical and never rewritten.
 */
export async function syncProjectProductsFromProfile(input: {
  organizationId: string
  profileId: string
  packageType: string | null
  galeriAddon: boolean
}) {
  const target = new Set<string>()
  const code = input.packageType || ""
  if (INVITATION_PRODUCT_CODES.has(code)) target.add(code)
  else if (code.startsWith("dgb_")) target.add(code)
  else if (code === "gt") target.add("gt")
  if (input.galeriAddon) target.add("gt")

  const { data: rows } = await supabaseAdmin
    .from("project_products")
    .select("package_code, order_id, status")
    .eq("organization_id", input.organizationId)
    .eq("wedding_profile_id", input.profileId)

  const existing = new Map((rows || []).map((row) => [String(row.package_code), row]))
  const stale = (rows || [])
    .filter((row) => row.status === "active" && !target.has(String(row.package_code)))
    .map((row) => String(row.package_code))

  if (stale.length > 0) {
    await supabaseAdmin
      .from("project_products")
      .update({ status: "replaced" })
      .eq("organization_id", input.organizationId)
      .eq("wedding_profile_id", input.profileId)
      .in("package_code", stale)
  }

  for (const product of target) {
    await supabaseAdmin.from("project_products").upsert(
      {
        organization_id: input.organizationId,
        wedding_profile_id: input.profileId,
        package_code: product,
        order_id: existing.get(product)?.order_id || null,
        status: "active",
        activated_at: new Date().toISOString(),
      },
      { onConflict: "wedding_profile_id,package_code" },
    )
  }
}
