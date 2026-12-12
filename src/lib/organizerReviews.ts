import { supabaseAdmin } from "@/lib/supabase"
import { notifyOrganization } from "@/lib/organizerNotifications"
import { markOrderPaid } from "@/lib/commerce"
import { ensureProfileQueue, rebuildQueueFeatures } from "@/lib/opsQueue"

export type ReviewKind = "payment" | "package"

type ReviewRow = {
  id: string
  organization_id: string
  wedding_profile_id: string
  kind: ReviewKind
  status: string
  order_id: string | null
  profile_package_id: string | null
  from_wo_package_id: string | null
  to_wo_package_id: string | null
  from_product_code: string | null
  to_product_code: string | null
  amount: number
  note: string | null
}

function isoNow() {
  return new Date().toISOString()
}

async function pendingFor(field: "order_id" | "profile_package_id", value: string) {
  const { data } = await supabaseAdmin
    .from("organizer_reviews")
    .select("id")
    .eq(field, value)
    .eq("status", "pending")
    .maybeSingle()
  return data?.id as string | undefined
}

/** WO submitted a manual payment; ops must review before lunas. */
export async function submitPaymentReview(input: {
  organizationId: string
  profileId: string
  orderId: string
  amount: number
  note?: string
  memberId: string
}): Promise<{ error?: string }> {
  const { data: order } = await supabaseAdmin
    .from("organizer_orders")
    .select("id, status, price, organization_id, wedding_profile_id")
    .eq("id", input.orderId)
    .eq("organization_id", input.organizationId)
    .eq("wedding_profile_id", input.profileId)
    .maybeSingle()
  if (!order) return { error: "Order tidak ditemukan." }
  if (order.status === "paid") return { error: "Order sudah lunas." }
  if (order.status === "cancelled") return { error: "Order sudah dibatalkan." }
  if (await pendingFor("order_id", order.id)) return { error: "Pembayaran sudah diajukan dan menunggu tinjauan." }

  const { error } = await supabaseAdmin.from("organizer_reviews").insert({
    organization_id: input.organizationId,
    wedding_profile_id: input.profileId,
    kind: "payment",
    status: "pending",
    order_id: order.id,
    amount: Math.max(0, Math.round(Number(input.amount) || 0)),
    note: String(input.note || "").trim().slice(0, 500) || null,
    created_by: input.memberId,
  })
  if (error) return { error: error.message }

  const { error: orderError } = await supabaseAdmin
    .from("organizer_orders")
    .update({ status: "pending_review", updated_at: isoNow() })
    .eq("id", order.id)
    .eq("organization_id", input.organizationId)
  if (orderError) return { error: orderError.message }
  return {}
}

/** A package swap changed the Aksaraa product; ops must review it. */
export async function createPackageChangeReview(input: {
  organizationId: string
  profileId: string
  packageRowId: string
  fromPackageId: string | null
  toPackageId: string | null
  fromProductCode: string | null
  toProductCode: string | null
  memberId: string
}): Promise<{ reviewId?: string; error?: string; conflict?: boolean }> {
  if (await pendingFor("profile_package_id", input.packageRowId)) {
    return { error: "Perubahan paket ini masih menunggu tinjauan ops.", conflict: true }
  }

  const { data, error } = await supabaseAdmin
    .from("organizer_reviews")
    .insert({
      organization_id: input.organizationId,
      wedding_profile_id: input.profileId,
      kind: "package",
      status: "pending",
      profile_package_id: input.packageRowId,
      from_wo_package_id: input.fromPackageId,
      to_wo_package_id: input.toPackageId,
      from_product_code: input.fromProductCode,
      to_product_code: input.toProductCode,
      created_by: input.memberId,
    })
    .select("id")
    .single()
  if (error) return { error: error.message }
  return { reviewId: data.id as string }
}

export async function listReviewsForProfile(organizationId: string, profileId: string) {
  const { data } = await supabaseAdmin
    .from("organizer_reviews")
    .select("id, kind, status, order_id, profile_package_id, from_product_code, to_product_code, amount, note, review_note, created_at, reviewed_at")
    .eq("organization_id", organizationId)
    .eq("wedding_profile_id", profileId)
    .order("created_at", { ascending: false })
    .limit(30)
  return data || []
}

export async function decideReview(input: {
  reviewId: string
  action: "approve" | "reject"
  note?: string
  employeeId: string
}): Promise<{ error?: string }> {
  const { data: review } = await supabaseAdmin
    .from("organizer_reviews")
    .select("*")
    .eq("id", input.reviewId)
    .maybeSingle()
  if (!review) return { error: "Tinjauan tidak ditemukan." }
  if (review.status !== "pending") return { error: "Tinjauan ini sudah diproses." }

  const row = review as ReviewRow
  const now = isoNow()
  const reviewNote = String(input.note || "").trim().slice(0, 500) || null

  let queueId: string | undefined
  let queueStage = ""
  {
    const { data: queueRow } = await supabaseAdmin
      .from("ops_queue")
      .select("id, status")
      .eq("wedding_profile_id", row.wedding_profile_id)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle()
    queueId = queueRow?.id as string | undefined
    queueStage = queueRow?.status ? String(queueRow.status) : ""
  }

  if (row.kind === "payment") {
    if (!row.order_id) return { error: "Order tidak ditemukan." }
    if (input.action === "approve") {
      const result = await markOrderPaid({
        organizationId: row.organization_id,
        orderId: row.order_id,
        memberId: input.employeeId,
      })
      if (result.error) return { error: result.error }
    } else {
      await supabaseAdmin
        .from("organizer_orders")
        .update({ status: "pending_payment", updated_at: now })
        .eq("id", row.order_id)
        .eq("organization_id", row.organization_id)
    }

    await ensureProfileQueue(row.wedding_profile_id)
    if (queueId && ["belum_bayar", "sudah_bayar"].includes(queueStage)) {
      await supabaseAdmin
        .from("ops_queue")
        .update({ status: input.action === "approve" ? "sudah_bayar" : "belum_bayar" })
        .eq("id", queueId)
    }
  } else if (row.kind === "package") {
    const toPackageId = input.action === "approve" ? row.to_wo_package_id : row.from_wo_package_id
    const product = input.action === "approve" ? row.to_product_code : row.from_product_code

    if (row.profile_package_id && toPackageId) {
      const { data: pkg } = await supabaseAdmin
        .from("wo_packages")
        .select("id, name, price")
        .eq("id", toPackageId)
        .maybeSingle()
      if (pkg) {
        await supabaseAdmin
          .from("profile_packages")
          .update({ wo_package_id: pkg.id, package_name: pkg.name, price: pkg.price })
          .eq("id", row.profile_package_id)
          .eq("profile_id", row.wedding_profile_id)

        const patch: Record<string, unknown> = {
          wo_package_id: pkg.id,
          wo_project_price: Number(pkg.price) || 0,
          total_project_cost: Number(pkg.price) || 0,
          updated_at: now,
        }
        if (product) patch.package_type = product
        await supabaseAdmin
          .from("wedding_profiles")
          .update(patch)
          .eq("id", row.wedding_profile_id)
          .eq("organization_id", row.organization_id)
      }
    }

    await ensureProfileQueue(row.wedding_profile_id)
    if (queueId && product) {
      await rebuildQueueFeatures(queueId, row.wedding_profile_id, product)
      const { data: paidOrder } = await supabaseAdmin
        .from("organizer_orders")
        .select("id")
        .eq("wedding_profile_id", row.wedding_profile_id)
        .eq("package_code", product)
        .eq("status", "paid")
        .maybeSingle()
      await supabaseAdmin
        .from("ops_queue")
        .update({ status: paidOrder ? "sudah_bayar" : "belum_bayar" })
        .eq("id", queueId)
    }
  }

  const { error } = await supabaseAdmin
    .from("organizer_reviews")
    .update({
      status: input.action === "approve" ? "approved" : "rejected",
      review_note: reviewNote,
      reviewed_by: input.employeeId,
      reviewed_at: now,
      updated_at: now,
    })
    .eq("id", row.id)
    .eq("status", "pending")
  if (error) return { error: error.message }

  await notifyOrganization({
    organizationId: row.organization_id,
    type: "review",
    title: input.action === "approve" ? "Tinjauan disetujui" : "Tinjauan ditolak",
    body: row.kind === "payment"
      ? `Pengajuan pembayaran ${input.action === "approve" ? "disetujui" : "ditolak"}.`
      : `Perubahan paket Aksaraa ${input.action === "approve" ? "disetujui" : "ditolak"}.`,
    href: `/organizer/app/projects/${row.wedding_profile_id}`,
    metadata: { review_id: row.id, kind: row.kind, action: input.action },
  })

  return {}
}
