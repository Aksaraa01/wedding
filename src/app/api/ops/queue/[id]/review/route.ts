import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { requireOpsEmployee } from "@/lib/ops-auth"
import { createOrder, findCatalogueItem, syncIncludedOrder, syncProjectProductsFromProfile } from "@/lib/commerce"
import { syncQueueForProfile } from "@/lib/featureActions"
import { notifyOrganization } from "@/lib/organizerNotifications"
import { notifyClient } from "@/lib/clientNotifications"

export const dynamic = "force-dynamic"

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireOpsEmployee(req, { allowedRoles: ["admin", "sales"] })
  if (!auth.ok) return auth.res

  const { id } = await params
  let body: { review_id?: string; action?: string; note?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }
  const reviewId = String(body.review_id || "")
  const action = String(body.action || "")
  if (!reviewId || !["approve", "reject"].includes(action)) {
    return NextResponse.json({ error: "Aksi tidak valid." }, { status: 400 })
  }

  const { data: review } = await supabaseAdmin
    .from("package_review_requests")
    .select("*")
    .eq("id", reviewId)
    .eq("status", "pending")
    .maybeSingle()
  if (!review) return NextResponse.json({ error: "Tinjauan tidak ditemukan." }, { status: 404 })

  const { data: queue } = await supabaseAdmin
    .from("ops_queue")
    .select("id, wedding_profiles!inner (id, organization_id, bride_name, groom_name, package_type, galeri_addon, galeri_photos_per_guest, galeri_guest_count)")
    .eq("id", id)
    .maybeSingle()
  const wp = Array.isArray(queue?.wedding_profiles) ? queue?.wedding_profiles[0] : queue?.wedding_profiles
  if (!queue || !wp || wp.id !== review.wedding_profile_id) {
    return NextResponse.json({ error: "Tinjauan tidak cocok dengan antrian." }, { status: 400 })
  }
  const organizationId = String(wp.organization_id)

  if (action === "reject") {
    await supabaseAdmin
      .from("package_review_requests")
      .update({ status: "rejected", note: body.note || null, reviewed_by: auth.employee.id, reviewed_at: new Date().toISOString() })
      .eq("id", review.id)
    await notifyOrganization({
      organizationId,
      type: "package_review",
      title: "Perubahan paket ditolak",
      body: `${wp.bride_name || ""} & ${wp.groom_name || ""}: ${body.note || "Hubungi Aksaraa untuk detailnya."}`,
      href: `/organizer/app/projects/${wp.id}`,
    })
    return NextResponse.json({ success: true })
  }

  const { data: owner } = await supabaseAdmin
    .from("organization_members")
    .select("id")
    .eq("organization_id", organizationId)
    .in("role", ["owner", "admin"])
    .eq("status", "active")
    .limit(1)
    .maybeSingle()

  if (review.kind === "package") {
    const requested = review.requested_package_type as string | null
    await supabaseAdmin.from("wedding_profiles").update({ package_type: requested }).eq("id", wp.id)
    // Keep the project's package rows in step with the approved product.
    await supabaseAdmin
      .from("profile_packages")
      .update({ product_code: requested })
      .eq("profile_id", wp.id)
      .eq("product_code", review.current_package_type)

    // The swap was reviewed because the old product was already paid, so the
    // paid order and the active product row move to the approved product.
    if (requested && review.current_package_type) {
      const approvedItem = await findCatalogueItem(requested, organizationId)
      await supabaseAdmin
        .from("organizer_orders")
        .update({
          package_code: requested,
          ...(approvedItem
            ? {
                price: approvedItem.price,
                commission_amount: approvedItem.commission,
                net_amount: approvedItem.net,
              }
            : {}),
        })
        .eq("wedding_profile_id", wp.id)
        .eq("package_code", review.current_package_type)
        .eq("status", "paid")
      await supabaseAdmin
        .from("project_products")
        .update({ package_code: requested })
        .eq("wedding_profile_id", wp.id)
        .eq("package_code", review.current_package_type)
    }
    await syncProjectProductsFromProfile({
      organizationId,
      profileId: wp.id,
      packageType: requested,
      galeriAddon: wp.galeri_addon === true,
    })
    if (requested && owner?.id) {
      await syncIncludedOrder({
        organizationId,
        profileId: wp.id,
        packageCode: requested,
        memberId: owner.id,
        note: "Disetujui dari tinjauan Aksaraa",
      })
    }
    const { data: updated } = await supabaseAdmin
      .from("wedding_profiles")
      .select("id, package_type, undangan_fisik, galeri_addon")
      .eq("id", wp.id)
      .maybeSingle()
    if (updated) await syncQueueForProfile(updated)
  } else {
    const gallery = (review.requested_gallery || {}) as { addon?: boolean; photos?: number; guests?: number }
    await supabaseAdmin
      .from("wedding_profiles")
      .update({
        galeri_addon: gallery.addon === true,
        galeri_photos_per_guest: gallery.photos ?? null,
        galeri_guest_count: gallery.guests ?? null,
      })
      .eq("id", wp.id)
    await syncProjectProductsFromProfile({
      organizationId,
      profileId: wp.id,
      packageType: wp.package_type,
      galeriAddon: gallery.addon === true,
    })
    if (gallery.addon === true && owner?.id) {
      await createOrder({
        organizationId,
        profileId: wp.id,
        code: "gt",
        memberId: owner.id,
        note: "Galeri tamu disetujui dari tinjauan Aksaraa",
      })
    }
    const { data: updated } = await supabaseAdmin
      .from("wedding_profiles")
      .select("id, package_type, undangan_fisik, galeri_addon")
      .eq("id", wp.id)
      .maybeSingle()
    if (updated) await syncQueueForProfile(updated)
  }

  await supabaseAdmin
    .from("package_review_requests")
    .update({ status: "approved", note: body.note || null, reviewed_by: auth.employee.id, reviewed_at: new Date().toISOString() })
    .eq("id", review.id)

  await notifyOrganization({
    organizationId,
    type: "package_review",
    title: "Perubahan paket disetujui",
    body: `${wp.bride_name || ""} & ${wp.groom_name || ""}: perubahan produk Aksaraa sudah diterapkan.`,
    href: `/organizer/app/projects/${wp.id}`,
  })
  await notifyClient({
    organizationId,
    profileId: String(wp.id),
    type: "package_review",
    title: "Undangan Anda diperbarui",
    body: "Tim Aksaraa sudah memperbarui paket undangan Anda.",
    href: "#invitation",
  })

  return NextResponse.json({ success: true })
}
