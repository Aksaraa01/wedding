import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { canEditProjects, requireWoProject } from "@/lib/woAuth"
import { requestPackageReview } from "@/lib/packageReview"
import { cancelProfileQueue, ensureProfileQueue, rebuildQueueFeatures } from "@/lib/opsQueue"
import { createOrder } from "@/lib/commerce"
import { notifyOrganization } from "@/lib/organizerNotifications"

export const dynamic = "force-dynamic"

type PackageRow = {
  id: string
  package_name: string
  price: number | string
  qty: number | null
  is_primary: boolean | null
  wo_package_id?: string | null
  wo_packages: { entitlement_package_code: string | null } | { entitlement_package_code: string | null }[] | null
}

function entitlementOf(row: PackageRow | null | undefined): string | null {
  if (!row) return null
  const pkg = Array.isArray(row.wo_packages) ? row.wo_packages[0] : row.wo_packages
  return pkg?.entitlement_package_code || null
}

/** Swap one organizer package inside a project that may hold several. */
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string; packageId: string }> },
) {
  const { id, packageId } = await params
  const guard = await requireWoProject(req, id)
  if (!guard.ok) return guard.res
  if (!canEditProjects(guard.member.role)) {
    return NextResponse.json({ error: "Peran Anda hanya dapat melihat." }, { status: 403 })
  }

  let body: { wo_package_id?: string; product_code?: string | null }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }

  const orgId = guard.member.organization_id

  if (body.wo_package_id === undefined && body.product_code !== undefined) {
    return setRowProduct({
      organizationId: orgId,
      profileId: id,
      packageRowId: packageId,
      productCode: body.product_code ? String(body.product_code) : null,
      memberId: guard.member.id,
    })
  }

  const nextPackageId = String(body.wo_package_id || "")
  if (!nextPackageId) return NextResponse.json({ error: "Pilih paket pengganti." }, { status: 400 })

  const { data: nextPackage } = await supabaseAdmin
    .from("wo_packages")
    .select("id, name, price, entitlement_package_code")
    .eq("id", nextPackageId)
    .eq("organization_id", orgId)
    .maybeSingle()
  if (!nextPackage) return NextResponse.json({ error: "Paket tidak ditemukan." }, { status: 404 })

  const { data: row } = await supabaseAdmin
    .from("profile_packages")
    .select("id, package_name, price, qty, is_primary, wo_packages (entitlement_package_code)")
    .eq("id", packageId)
    .eq("profile_id", id)
    .maybeSingle()
  if (!row) return NextResponse.json({ error: "Paket proyek tidak ditemukan." }, { status: 404 })

  const { data: profile } = await supabaseAdmin
    .from("wedding_profiles")
    .select("package_type")
    .eq("id", id)
    .eq("organization_id", orgId)
    .maybeSingle()

  const fromProduct = entitlementOf(row as PackageRow)
  const toProduct = nextPackage.entitlement_package_code || null
  const productChanged = (fromProduct || null) !== (toProduct || null)

  // A product Aksaraa already paid for may only move through review; the paid
  // product stays active until ops decides.
  const { data: paidOrder } = fromProduct
    ? await supabaseAdmin
        .from("organizer_orders")
        .select("id, status")
        .eq("wedding_profile_id", id)
        .eq("organization_id", orgId)
        .eq("package_code", fromProduct)
        .eq("status", "paid")
        .maybeSingle()
    : { data: null }
  const locked = Boolean(paidOrder) && productChanged

  const { error: rowError } = await supabaseAdmin
    .from("profile_packages")
    .update({
      wo_package_id: nextPackage.id,
      package_name: nextPackage.name,
      price: Number(nextPackage.price) || 0,
      product_code: toProduct,
    })
    .eq("id", packageId)
    .eq("profile_id", id)
  if (rowError) return NextResponse.json({ error: rowError.message }, { status: 500 })

  const { data: rows } = await supabaseAdmin
    .from("profile_packages")
    .select("id, package_name, price, qty, is_primary, wo_package_id, wo_packages (entitlement_package_code)")
    .eq("profile_id", id)
    .order("created_at", { ascending: true })
  const allRows = (rows || []) as PackageRow[]
  const total = allRows.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 1), 0)
  const primary = allRows.find((item) => item.is_primary) || allRows[0]
  const primaryProduct = entitlementOf(primary)

  const patch: Record<string, unknown> = {
    wo_project_price: total,
    total_project_cost: total,
    wo_package_id: primary?.wo_package_id ?? null,
    updated_at: new Date().toISOString(),
  }
  if (!locked) patch.package_type = primaryProduct

  await supabaseAdmin
    .from("wedding_profiles")
    .update(patch)
    .eq("id", id)
    .eq("organization_id", orgId)

  let reviewRequired = false
  if (locked) {
    reviewRequired = true
    await requestPackageReview({
      organizationId: orgId,
      profileId: id,
      kind: "package",
      currentPackageType: profile?.package_type ?? fromProduct,
      requestedPackageType: toProduct,
      memberId: guard.member.id,
    })
    await notifyOrganization({
      organizationId: orgId,
      type: "package_review",
      title: "Perubahan paket menunggu tinjauan",
      body: `${nextPackage.name} diajukan ke Aksaraa. Produk lama tetap aktif sampai disetujui.`,
      href: `/organizer/app/projects/${id}`,
    })
  } else if (productChanged) {
    if (primaryProduct) {
      await ensureProfileQueue(id)
      const { data: queue } = await supabaseAdmin
        .from("ops_queue")
        .select("id")
        .eq("wedding_profile_id", id)
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle()
      if (queue?.id) await rebuildQueueFeatures(queue.id, id, primaryProduct)
    } else {
      await supabaseAdmin
        .from("organizer_orders")
        .update({ status: "cancelled" })
        .eq("wedding_profile_id", id)
        .eq("status", "pending_payment")
      await cancelProfileQueue(id)
    }
  }

  if (!reviewRequired && primaryProduct) {
    await ensureOrderForProduct(orgId, id, primaryProduct, guard.member.id)
  }

  return NextResponse.json({
    success: true,
    review_required: reviewRequired,
    packages_total: total,
  })
}

/** Set or clear the Aksaraa product of one package row. */
async function setRowProduct(input: {
  organizationId: string
  profileId: string
  packageRowId: string
  productCode: string | null
  memberId: string
}) {
  const { data: row } = await supabaseAdmin
    .from("profile_packages")
    .select("id, package_name, price, qty, is_primary, product_code, wo_packages (entitlement_package_code)")
    .eq("id", input.packageRowId)
    .eq("profile_id", input.profileId)
    .maybeSingle()
  if (!row) return NextResponse.json({ error: "Paket proyek tidak ditemukan." }, { status: 404 })

  const { data: profile } = await supabaseAdmin
    .from("wedding_profiles")
    .select("package_type")
    .eq("id", input.profileId)
    .eq("organization_id", input.organizationId)
    .maybeSingle()

  const current = row.product_code || entitlementOf(row as unknown as PackageRow)
  const requested = input.productCode

  const { data: paidOrder } = current
    ? await supabaseAdmin
        .from("organizer_orders")
        .select("id")
        .eq("wedding_profile_id", input.profileId)
        .eq("organization_id", input.organizationId)
        .eq("package_code", current)
        .eq("status", "paid")
        .maybeSingle()
    : { data: null }

  // A paid product can only move through Aksaraa review; nothing changes here.
  if (paidOrder && current !== requested) {
    // Record the product that is still active so approval can find this row.
    await supabaseAdmin
      .from("profile_packages")
      .update({ product_code: current })
      .eq("id", input.packageRowId)
      .eq("profile_id", input.profileId)
    await requestPackageReview({
      organizationId: input.organizationId,
      profileId: input.profileId,
      kind: "package",
      currentPackageType: current,
      requestedPackageType: requested,
      memberId: input.memberId,
    })
    return NextResponse.json({ success: true, review_required: true })
  }

  const { error } = await supabaseAdmin
    .from("profile_packages")
    .update({ product_code: requested })
    .eq("id", input.packageRowId)
    .eq("profile_id", input.profileId)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const { data: rows } = await supabaseAdmin
    .from("profile_packages")
    .select("id, price, qty, is_primary, product_code, wo_packages (entitlement_package_code)")
    .eq("profile_id", input.profileId)
    .order("created_at", { ascending: true })
  const allRows = (rows || []) as (PackageRow & { product_code?: string | null })[]
  const primary = allRows.find((item) => item.is_primary) || allRows[0]
  const primaryProduct = primary ? primary.product_code || entitlementOf(primary) : null

  await supabaseAdmin
    .from("wedding_profiles")
    .update({ package_type: primaryProduct, updated_at: new Date().toISOString() })
    .eq("id", input.profileId)
    .eq("organization_id", input.organizationId)

  if (primaryProduct) {
    await ensureProfileQueue(input.profileId)
    const { data: queue } = await supabaseAdmin
      .from("ops_queue")
      .select("id")
      .eq("wedding_profile_id", input.profileId)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle()
    if (queue?.id) await rebuildQueueFeatures(queue.id, input.profileId, primaryProduct)
  } else if (!allRows.some((item) => item.product_code || entitlementOf(item))) {
    await supabaseAdmin
      .from("organizer_orders")
      .update({ status: "cancelled" })
      .eq("wedding_profile_id", input.profileId)
      .eq("status", "pending_payment")
    await cancelProfileQueue(input.profileId)
  }

  if (primaryProduct) {
    await ensureOrderForProduct(input.organizationId, input.profileId, primaryProduct, input.memberId)
  }

  return NextResponse.json({
    success: true,
    review_required: false,
    profile_product: profile?.package_type ?? null,
  })
}

/** A product on a package always has its order; organizers never order by hand. */
async function ensureOrderForProduct(
  organizationId: string,
  profileId: string,
  code: string,
  memberId: string,
): Promise<void> {
  const { data: openOrders } = await supabaseAdmin
    .from("organizer_orders")
    .select("id, package_code")
    .eq("wedding_profile_id", profileId)
    .eq("status", "pending_payment")

  const rows = openOrders || []
  if (rows.some((row) => row.package_code === code)) return

  // The unpaid order is replaced, not duplicated, so its cost always matches
  // the product the project now carries.
  const stale = rows.map((row) => String(row.id))
  if (stale.length > 0) {
    await supabaseAdmin.from("organizer_orders").update({ status: "cancelled" }).in("id", stale)
  }
  await createOrder({ organizationId, profileId, code, memberId })
}
