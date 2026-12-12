import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { canEditProjects, requireWoProject } from "@/lib/woAuth"
import { createPackageChangeReview } from "@/lib/organizerReviews"
import { cancelProfileQueue, ensureProfileQueue, rebuildQueueFeatures } from "@/lib/opsQueue"

export const dynamic = "force-dynamic"

/** Swap the project's package. One project = one package = one Aksaraa product. */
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

  let body: { wo_package_id?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }

  const nextId = String(body.wo_package_id || "")
  if (!nextId) return NextResponse.json({ error: "Pilih paket pengganti." }, { status: 400 })

  const { data: pkg } = await supabaseAdmin
    .from("wo_packages")
    .select("id, name, price, entitlement_package_code")
    .eq("id", nextId)
    .eq("organization_id", guard.member.organization_id)
    .maybeSingle()
  if (!pkg) return NextResponse.json({ error: "Paket tidak ditemukan." }, { status: 404 })

  const { data: row } = await supabaseAdmin
    .from("profile_packages")
    .select("id, wo_package_id")
    .eq("id", packageId)
    .eq("profile_id", id)
    .maybeSingle()
  if (!row) return NextResponse.json({ error: "Paket proyek tidak ditemukan." }, { status: 404 })

  const { data: oldPkg } = row.wo_package_id
    ? await supabaseAdmin
        .from("wo_packages")
        .select("entitlement_package_code")
        .eq("id", row.wo_package_id)
        .maybeSingle()
    : { data: null }

  const fromProduct = oldPkg?.entitlement_package_code || null
  const toProduct = pkg.entitlement_package_code || null
  const productChanged = fromProduct !== toProduct

  const { data: paidOrder } = fromProduct
    ? await supabaseAdmin
        .from("organizer_orders")
        .select("id")
        .eq("wedding_profile_id", id)
        .eq("package_code", fromProduct)
        .eq("status", "paid")
        .maybeSingle()
    : { data: null }

  // A paid product swap is reviewed first; the old package stays active until
  // ops approves it, so a rejection needs no rollback.
  if (productChanged && paidOrder) {
    const review = await createPackageChangeReview({
      organizationId: guard.member.organization_id,
      profileId: id,
      packageRowId: packageId,
      fromPackageId: row.wo_package_id,
      toPackageId: pkg.id,
      fromProductCode: fromProduct,
      toProductCode: toProduct,
      memberId: guard.member.id,
    })
    if (review.error) {
      return NextResponse.json({ error: review.error }, { status: review.conflict ? 409 : 500 })
    }
    return NextResponse.json({ success: true, review_required: true, review_id: review.reviewId || null })
  }

  const { error } = await supabaseAdmin
    .from("profile_packages")
    .update({ wo_package_id: pkg.id, package_name: pkg.name, price: pkg.price })
    .eq("id", packageId)
    .eq("profile_id", id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const patch: Record<string, unknown> = {
    wo_package_id: pkg.id,
    wo_project_price: Number(pkg.price) || 0,
    total_project_cost: Number(pkg.price) || 0,
    updated_at: new Date().toISOString(),
  }
  if (toProduct) patch.package_type = toProduct
  await supabaseAdmin
    .from("wedding_profiles")
    .update(patch)
    .eq("id", id)
    .eq("organization_id", guard.member.organization_id)

  if (!toProduct) {
    // The package no longer carries an Aksaraa product: its antrian is closed.
    await cancelProfileQueue(id)
  } else {
    await ensureProfileQueue(id)
    const { data: queueRow } = await supabaseAdmin
      .from("ops_queue")
      .select("id")
      .eq("wedding_profile_id", id)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle()
    if (queueRow?.id) await rebuildQueueFeatures(queueRow.id, id, toProduct)
  }

  return NextResponse.json({ success: true, review_required: false, review_id: null })
}
