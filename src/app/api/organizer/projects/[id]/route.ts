import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { syncQueueForProfile } from "@/lib/featureActions"
import { syncIncludedOrder } from "@/lib/commerce"
import { getPendingReviews, requestPackageReview } from "@/lib/packageReview"
import { canEditProjects, requireWoProject } from "@/lib/woAuth"
import { isWoStageCode, woStageLabel, woStageProgress } from "@/lib/woStages"
import { getOrganizationStages } from "@/lib/woStagesServer"
import { notifyOrganization } from "@/lib/organizerNotifications"
import { notifyClient } from "@/lib/clientNotifications"

export const dynamic = "force-dynamic"

const PAYMENT_LABEL: Record<string, string> = {
  UNPAID: "Belum ada pembayaran tercatat.",
  PARTIAL_DP: "DP sudah diterima. Pelunasan belum.",
  FULLY_PAID: "Pembayaran sudah lunas.",
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const guard = await requireWoProject(req, id)
  if (!guard.ok) return guard.res

  const [profile, updates, tasks, packageRows, reviewRows] = await Promise.all([
    supabaseAdmin
      .from("wedding_profiles")
      .select(
        "id, bride_name, groom_name, slug, estimated_wedding_date, estimated_guest_count, whatsapp_number, user_id, package_type, payment_status, dp_amount, payment_method, payment_note, paid_at, total_project_cost, is_published, organization_id, wo_package_id, wo_stage, wo_progress, wo_project_price, wo_started_at, wo_archived, cancelled_at, created_at, access_pin, claimed_at, claim_expires_at, claim_sent_at, wo_packages (id, name, price, inclusions, entitlement_package_code)",
      )
      .eq("id", id)
      .maybeSingle(),
    supabaseAdmin
      .from("project_updates")
      .select("id, stage_code, title, body, progress, visibility, attachments, created_at")
      .eq("wedding_profile_id", id)
      .order("created_at", { ascending: false })
      .limit(50),
    supabaseAdmin
      .from("project_tasks")
      .select("id, title, notes, due_date, status, client_visible, client_can_complete, requires_attachment, attachment_prompt, client_completed_at, client_note, client_attachments, completed_by, sort_order, assignee_member_id, completed_at, created_at")
      .eq("wedding_profile_id", id)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
    // A project can hold several organizer packages (merged order drafts), so
    // the page lists every row instead of only the profile's main package.
    supabaseAdmin
      .from("profile_packages")
      .select("id, wo_package_id, package_name, price, qty, is_primary, product_code, created_at, wo_packages (name, price, inclusions, entitlement_package_code)")
      .eq("profile_id", id)
      .order("created_at", { ascending: true }),
    supabaseAdmin
      .from("package_review_requests")
      .select("id, kind, status, current_package_type, requested_package_type, note, created_at, reviewed_at")
      .eq("wedding_profile_id", id)
      .order("created_at", { ascending: false })
      .limit(20),
  ])

  if (!profile.data) return NextResponse.json({ error: "Proyek tidak ditemukan." }, { status: 404 })

  const stages = await getOrganizationStages(guard.member.organization_id)

  const pendingReview = await getPendingReviews(id)

  const { data: orderLink } = await supabaseAdmin
    .from("client_order_items")
    .select("order_id")
    .eq("wedding_profile_id", id)
    .not("order_id", "is", null)
    .limit(1)
    .maybeSingle()

  // The portal login PIN lives on the client's account for this organizer.
  let accountPin: string | null = null
  if (profile.data?.organization_id && profile.data?.whatsapp_number) {
    const { data: accounts } = await supabaseAdmin
      .from("client_org_accounts")
      .select("phone, pin")
      .eq("organization_id", profile.data.organization_id)
    const target = String(profile.data.whatsapp_number).replace(/\D/g, "").replace(/^0/, "62")
    const match = (accounts || []).find(
      (row) => String(row.phone).replace(/\D/g, "").replace(/^0/, "62") === target,
    )
    accountPin = match?.pin || null
  }

  const projectPackages = (packageRows.data || []) as {
    id: string
    package_name: string
    price: number | string
    qty: number | null
    is_primary: boolean | null
    product_code: string | null
    wo_packages: { entitlement_package_code: string | null } | { entitlement_package_code: string | null }[] | null
  }[]
  const packagesTotal = projectPackages.reduce(
    (sum, row) => sum + (Number(row.price) || 0) * (Number(row.qty) || 1),
    0,
  )

  return NextResponse.json({
    pending_review: pendingReview,
    project_packages: projectPackages,
    reviews: reviewRows.data || [],
    packages_total: packagesTotal,
    client_order_id: orderLink?.order_id || null,
    project: {
      ...profile.data,
      stage_label: woStageLabel(profile.data.wo_stage, stages),
    },
    client_pin: profile.data.access_pin || null,
    account_pin: accountPin,
    claim: {
      claimed: Boolean(profile.data.claimed_at),
      claimed_at: profile.data.claimed_at || null,
      expires_at: profile.data.claim_expires_at || null,
      sent_at: profile.data.claim_sent_at || null,
    },
    stages,
    updates: updates.data || [],
    tasks: tasks.data || [],
  })
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const guard = await requireWoProject(req, id)
  if (!guard.ok) return guard.res
  if (!canEditProjects(guard.member.role)) {
    return NextResponse.json({ error: "Peran Anda hanya dapat melihat." }, { status: 403 })
  }

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }

  const orgId = guard.member.organization_id
  const [{ data: beforeProfile }, { data: paidOrder }] = await Promise.all([
    supabaseAdmin
      .from("wedding_profiles")
      .select("package_type, galeri_addon, galeri_photos_per_guest, galeri_guest_count")
      .eq("id", id)
      .eq("organization_id", orgId)
      .maybeSingle(),
    supabaseAdmin
      .from("organizer_orders")
      .select("id, package_code")
      .eq("wedding_profile_id", id)
      .eq("organization_id", orgId)
      .eq("status", "paid"),
  ])
  const paidOrders = (paidOrder || []) as { id: string; package_code: string }[]
  const invitationPaid = paidOrders.some((o) => ["essential", "signature", "prestige", "elite"].includes(o.package_code))
  const productLocked = invitationPaid
  const galleryLocked = paidOrders.length > 0
  const stages = await getOrganizationStages(orgId)
  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() }
  let autoUpdate: { title: string; body: string } | null = null

  if (body.wo_stage !== undefined) {
    const stage = String(body.wo_stage)
    if (!isWoStageCode(stage, stages)) return NextResponse.json({ error: "Tahap tidak valid." }, { status: 400 })
    patch.wo_stage = stage
    patch.wo_progress =
      body.wo_progress !== undefined
        ? Math.max(0, Math.min(100, Number(body.wo_progress) || 0))
        : woStageProgress(stage, stages)
    autoUpdate = {
      title: `Status diperbarui: ${woStageLabel(stage, stages)}`,
      body: `Tahap proyek sekarang berada di ${woStageLabel(stage, stages)}.`,
    }
  } else if (body.wo_progress !== undefined) {
    patch.wo_progress = Math.max(0, Math.min(100, Number(body.wo_progress) || 0))
  }

  if (body.wo_archived !== undefined) patch.wo_archived = body.wo_archived === true

  const galleryTouched =
    body.galeri_addon !== undefined ||
    body.galeri_photos_per_guest !== undefined ||
    body.galeri_guest_count !== undefined
  if (galleryTouched && galleryLocked) {
    await requestPackageReview({
      organizationId: orgId,
      profileId: id,
      kind: "gallery",
      currentPackageType: beforeProfile?.package_type ?? null,
      requestedPackageType: beforeProfile?.package_type ?? null,
      currentGallery: {
        addon: beforeProfile?.galeri_addon === true,
        photos: beforeProfile?.galeri_photos_per_guest ?? null,
        guests: beforeProfile?.galeri_guest_count ?? null,
      },
      requestedGallery: {
        addon: body.galeri_addon !== undefined ? body.galeri_addon === true : beforeProfile?.galeri_addon === true,
        photos: body.galeri_photos_per_guest !== undefined ? Number(body.galeri_photos_per_guest) || 0 : beforeProfile?.galeri_photos_per_guest ?? null,
        guests: body.galeri_guest_count !== undefined ? Number(body.galeri_guest_count) || 0 : beforeProfile?.galeri_guest_count ?? null,
      },
      memberId: guard.member.id,
    })
  } else {
    if (body.galeri_addon !== undefined) patch.galeri_addon = body.galeri_addon === true
    if (body.galeri_photos_per_guest !== undefined) {
      patch.galeri_photos_per_guest = Math.max(0, Math.min(100, Number(body.galeri_photos_per_guest) || 0)) || null
    }
    if (body.galeri_guest_count !== undefined) {
      patch.galeri_guest_count = Math.max(0, Math.min(10000, Number(body.galeri_guest_count) || 0)) || null
    }
  }

  if (body.wo_package_id !== undefined) {
    if (!body.wo_package_id) {
      patch.wo_package_id = null
      patch.wo_project_price = 0
      patch.total_project_cost = 0
    } else {
      const { data: pkg } = await supabaseAdmin
        .from("wo_packages")
        .select("id, name, price, entitlement_package_code")
        .eq("id", String(body.wo_package_id))
        .eq("organization_id", orgId)
        .maybeSingle()
      if (!pkg) return NextResponse.json({ error: "Paket tidak ditemukan." }, { status: 400 })
      patch.wo_package_id = pkg.id
      patch.wo_project_price = Number(pkg.price) || 0
      patch.total_project_cost = Number(pkg.price) || 0
      const requestedEntitlement = pkg.entitlement_package_code || null
      if (productLocked && requestedEntitlement !== (beforeProfile?.package_type ?? null)) {
        // The paid Aksaraa product is one-way from ops. Keep the current
        // product and send the change to the review queue.
        await requestPackageReview({
          organizationId: orgId,
          profileId: id,
          kind: "package",
          currentPackageType: beforeProfile?.package_type ?? null,
          requestedPackageType: requestedEntitlement,
          memberId: guard.member.id,
        })
        autoUpdate = { title: "Perubahan paket diajukan", body: `Paket organizer menjadi ${pkg.name}. Produk Aksaraa sedang ditinjau.` }
      } else {
        // A package without an invitation entitlement clears the previous one;
        // keeping it would leave stale invitation features in the ops workspace.
        patch.package_type = requestedEntitlement
        autoUpdate = { title: "Paket diperbarui", body: `Paket proyek sekarang: ${pkg.name}.` }
      }
    }
  }

  let previousPackage: string | null = null
  if (body.wo_package_id !== undefined) {
    const { data: before } = await supabaseAdmin
      .from("wedding_profiles")
      .select("package_type")
      .eq("id", id)
      .eq("organization_id", orgId)
      .maybeSingle()
    previousPackage = before?.package_type ?? null
  }

  const { data: profile, error } = await supabaseAdmin
    .from("wedding_profiles")
    .update(patch)
    .eq("id", id)
    .eq("organization_id", orgId)
    .select("*")
    .single()

  if (error || !profile) {
    return NextResponse.json({ error: error?.message || "Gagal memperbarui proyek." }, { status: 500 })
  }

  const packageChanged =
    body.wo_package_id !== undefined && previousPackage !== (profile.package_type ?? null)
  if (packageChanged) {
    // Refreshing the same package must not reset the ops progress or duplicate
    // the Aksaraa order; only a real entitlement change does that.
    await syncQueueForProfile(profile)
    await syncIncludedOrder({
      organizationId: orgId,
      profileId: id,
      packageCode: profile.package_type ?? null,
      memberId: guard.member.id,
      note: "Perubahan paket organizer",
    })
  }

  if (autoUpdate) {
    await supabaseAdmin.from("project_updates").insert({
      organization_id: orgId,
      wedding_profile_id: id,
      stage_code: (patch.wo_stage as string) || profile.wo_stage,
      title: autoUpdate.title,
      body: autoUpdate.body,
      progress: patch.wo_progress ?? profile.wo_progress,
      visibility: "client",
      attachments: [],
      created_by: guard.member.id,
    })

    await notifyOrganization({
      organizationId: orgId,
      excludeMemberId: guard.member.id,
      type: "project_update",
      title: "Status proyek diperbarui",
      body: `${profile.bride_name} & ${profile.groom_name}: ${autoUpdate.title}`,
      href: `/organizer/app/projects/${id}`,
    })

    await notifyClient({
      organizationId: orgId,
      profileId: id,
      type: "project_update",
      title: autoUpdate.title,
      body: autoUpdate.body,
      href: "#progress",
    })
  }

  return NextResponse.json({ project: profile })
}
