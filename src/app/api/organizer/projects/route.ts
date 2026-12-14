import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { seedQueueFeatureActions } from "@/lib/featureActions"
import { syncIncludedOrder } from "@/lib/commerce"
import { PACKAGE_LABELS } from "@/lib/opsConstants"
import { canEditProjects, requireWoMember } from "@/lib/woAuth"
import { normalizePhone } from "@/lib/packages"
import { isReservedSlug } from "@/lib/reservedSlugs"
import { MAX_COUPLE_SLUG_LENGTH, slugifyCouple } from "@/lib/slug"
import { DEFAULT_WO_STAGES, woStageLabel } from "@/lib/woStages"
import { getOrganizationStages } from "@/lib/woStagesServer"
import { claimExpiry, createClaimToken, hashClaimToken } from "@/lib/claimToken"
import { applyReportDateFilter, projectAmounts } from "@/lib/projectReport"
import { reportFiltersFromRequest } from "@/lib/woProjectReport"
import { coupleLabel, splitCoupleName } from "@/lib/projectName"
import { notifyOrganizerProjectGroup } from "@/lib/notifyGroup"

export const dynamic = "force-dynamic"

function isoDate(d = new Date()): string {
  return d.toISOString().slice(0, 10)
}

function addDays(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return isoDate(d)
}

async function availableSlug(bride: string, groom: string): Promise<string> {
  const base = slugifyCouple(bride, groom)
    .slice(0, MAX_COUPLE_SLUG_LENGTH)
    .replace(/-+$/g, "")
  if (!base) throw new Error("Nama pasangan tidak valid.")
  let candidate = base
  if (isReservedSlug(candidate)) candidate = `${candidate}-wo`
  for (let i = 2; i < 100; i++) {
    const { data } = await supabaseAdmin.from("wedding_profiles").select("id").eq("slug", candidate).maybeSingle()
    if (!data) return candidate
    const suffix = `-${i}`
    candidate = `${base.slice(0, MAX_COUPLE_SLUG_LENGTH - suffix.length).replace(/-+$/g, "")}${suffix}`
  }
  throw new Error("Tidak dapat membuat alamat undangan unik.")
}

export async function GET(req: Request) {
  const guard = await requireWoMember(req)
  if (!guard.ok) return guard.res

  const filters = reportFiltersFromRequest(req)
  const url = new URL(req.url)
  const page = Math.max(1, Number(url.searchParams.get("page")) || 1)
  const limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit")) || 50))
  const q = String(url.searchParams.get("q") || "").trim().slice(0, 60)
  let query = supabaseAdmin
    .from("wedding_profiles")
    .select(
      "id, bride_name, groom_name, slug, estimated_wedding_date, estimated_guest_count, whatsapp_number, wo_stage, wo_progress, wo_project_price, total_project_cost, dp_amount, payment_status, is_published, cancelled_at, created_at, wo_packages (id, name, price)",
      { count: "exact" },
    )
    .eq("organization_id", guard.member.organization_id)
    .eq("wo_archived", false)
    .order("created_at", { ascending: false })

  if (q) {
    // Kept as substrings, never as a raw filter: commas/parentheses would break
    // the or() expression and % / _ are LIKE wildcards.
    const text = q.replace(/[(),%_]/g, " ").trim()
    const digits = q.replace(/\D/g, "").replace(/^0+/, "")
    const clauses: string[] = []
    if (text) {
      for (const column of ["bride_name", "groom_name", "display_name"]) {
        clauses.push(`${column}.ilike.%${text}%`)
      }
    }
    if (digits) clauses.push(`whatsapp_number.ilike.%${digits}%`)
    if (clauses.length > 0) query = query.or(clauses.join(","))
  }

  const from = (page - 1) * limit
  const { data, error, count } = await applyReportDateFilter(query, filters).range(from, from + limit - 1)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  const stages = await getOrganizationStages(guard.member.organization_id)
  const ids = (data || []).map((p) => p.id)
  const { data: tasks } = ids.length
    ? await supabaseAdmin.from("project_tasks").select("wedding_profile_id, status").in("wedding_profile_id", ids)
    : { data: [] as { wedding_profile_id: string; status: string }[] }
  // Client payment lives on the order; one order may cover several projects,
  // so the list shows the order status instead of a fake per-project split.
  const orderByProfile = new Map<string, { id: string; status: string }>()
  if (ids.length > 0) {
    const { data: links } = await supabaseAdmin
      .from("client_order_items")
      .select("wedding_profile_id, order_id")
      .in("wedding_profile_id", ids)
      .not("wedding_profile_id", "is", null)
    const orderIds = [...new Set((links || []).map((row) => String(row.order_id)))]
    const { data: orders } = orderIds.length
      ? await supabaseAdmin.from("client_orders").select("id, payment_status").in("id", orderIds)
      : { data: [] as { id: string; payment_status: string }[] }
    const statusById = new Map((orders || []).map((order) => [String(order.id), order.payment_status]))
    for (const link of links || []) {
      const profileId = String(link.wedding_profile_id)
      if (orderByProfile.has(profileId)) continue
      const status = statusById.get(String(link.order_id))
      if (status) orderByProfile.set(profileId, { id: String(link.order_id), status })
    }
  }

  // A project may hold several packages; the list total must be their sum.
  const packageTotals = new Map<string, number>()
  if (ids.length > 0) {
    const { data: packageRows } = await supabaseAdmin
      .from("profile_packages")
      .select("profile_id, price, qty")
      .in("profile_id", ids)
    for (const row of packageRows || []) {
      const profileId = String(row.profile_id)
      const amount = (Number(row.price) || 0) * (Number(row.qty) || 1)
      packageTotals.set(profileId, (packageTotals.get(profileId) || 0) + amount)
    }
  }

  const taskStats = new Map<string, { done: number; total: number }>()
  for (const task of tasks || []) {
    const row = taskStats.get(task.wedding_profile_id) || { done: 0, total: 0 }
    row.total += 1
    if (task.status === "done") row.done += 1
    taskStats.set(task.wedding_profile_id, row)
  }
  return NextResponse.json({
    projects: (data || []).map((p) => {
      const pkg = Array.isArray(p.wo_packages) ? p.wo_packages[0] : p.wo_packages
      const packaged = packageTotals.get(String(p.id)) || 0
      const total = packaged > 0 ? packaged : Number(p.wo_project_price ?? p.total_project_cost ?? pkg?.price ?? 0)
      const order = orderByProfile.get(String(p.id)) || null
      return {
        ...p,
        stage_label: woStageLabel(p.wo_stage, stages),
        package_name: pkg?.name || "Tanpa paket",
        total_amount: total,
        order_id: order?.id || null,
        order_payment_status: order?.status || null,
        tasks_done: taskStats.get(p.id)?.done || 0,
        tasks_total: taskStats.get(p.id)?.total || 0,
      }
    }),
    stages,
    page,
    limit,
    total: count || 0,
    has_more: (count || 0) > from + (data?.length || 0),
  })
}

export async function POST(req: Request) {
  const guard = await requireWoMember(req)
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

  const explicitBride = String(body.bride_name || "").trim()
  const explicitGroom = String(body.groom_name || "").trim()
  const singleName = String(body.name || "").trim()
  let bride = explicitBride.slice(0, 120)
  let groom = explicitGroom.slice(0, 120)
  if (singleName && !explicitBride && !explicitGroom) {
    const split = splitCoupleName(singleName)
    bride = split.bride.slice(0, 120)
    groom = split.groom.slice(0, 120)
  }
  const date = String(body.wedding_date || "").trim()
  const phoneRaw = String(body.whatsapp || "").trim()
  const guestCount = Math.max(1, Math.min(10000, Number(body.guest_count) || 200))

  if (!bride && !groom) return NextResponse.json({ error: "Nama proyek wajib diisi." }, { status: 400 })
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "Tanggal pernikahan wajib diisi." }, { status: 400 })
  }
  const phone = normalizePhone(phoneRaw)
  if (!phone) return NextResponse.json({ error: "Nomor WhatsApp klien wajib diisi." }, { status: 400 })

  const orgId = guard.member.organization_id
  const stages = await getOrganizationStages(orgId)
  const firstStage = stages[0] || DEFAULT_WO_STAGES[0]
  const { count: activeCount } = await supabaseAdmin
    .from("wedding_profiles")
    .select("id", { count: "exact", head: true })
    .eq("organization_id", orgId)
    .eq("wo_archived", false)

  const limit = Number(guard.member.organization.max_active_projects) || 0
  if (limit > 0 && (activeCount || 0) >= limit) {
    return NextResponse.json(
      { error: `Kuota proyek aktif tercapai (${limit}). Arsipkan proyek lama atau hubungi Aksaraa.` },
      { status: 409 },
    )
  }

  if (!String(body.wo_package_id || "").trim()) {
    return NextResponse.json({ error: "Paket organizer wajib dipilih." }, { status: 400 })
  }

  let woPackage: {
    id: string
    name: string
    price: number
    entitlement_package_code: string | null
  } | null = null
  if (body.wo_package_id) {
    const { data: pkg } = await supabaseAdmin
      .from("wo_packages")
      .select("id, name, price, entitlement_package_code")
      .eq("id", String(body.wo_package_id))
      .eq("organization_id", orgId)
      .maybeSingle()
    if (!pkg) return NextResponse.json({ error: "Paket tidak ditemukan." }, { status: 400 })
    woPackage = pkg as {
      id: string
      name: string
      price: number
      entitlement_package_code: string | null
    }
  }

  // A WO package decides its own entitlement: it may deliberately contain only
  // buku tamu / galeri. A package without an invitation entitlement stays
  // without one; the organizer must add an invitation before the client gets a
  // dashboard. Never default an organizer project to Signature.
  let entitlement: string | null = woPackage ? woPackage.entitlement_package_code || null : null
  if (entitlement) {
    const { data: entitlementRow } = await supabaseAdmin
      .from("packages")
      .select("code")
      .eq("code", entitlement)
      .maybeSingle()
    if (!entitlementRow) entitlement = null
  }

  let slug: string
  try {
    slug = await availableSlug(bride || groom, groom || bride)
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 })
  }

  const claimToken = createClaimToken()
  const claimExpiresAt = claimExpiry(7)
  const price = woPackage ? Number(woPackage.price) || 0 : 0

  const { data: profile, error: profileError } = await supabaseAdmin
    .from("wedding_profiles")
    .insert({
      user_id: null,
      event_type: "wedding",
      bride_name: bride,
      groom_name: groom,
      estimated_wedding_date: date,
      estimated_guest_count: guestCount,
      slug,
      whatsapp_number: phone,
      package_type: entitlement,
      payment_status: "UNPAID",
      claim_token_hash: hashClaimToken(claimToken),
      claim_expires_at: claimExpiresAt,
      claim_sent_at: new Date().toISOString(),
      total_project_cost: price,
      organization_id: orgId,
      wo_package_id: woPackage?.id || null,
      wo_stage: firstStage.code,
      wo_progress: firstStage.progress,
      wo_project_price: price,
      wo_started_at: isoDate(),
    })
    .select("*")
    .single()

  if (profileError || !profile) {
    return NextResponse.json({ error: profileError?.message || "Gagal membuat proyek." }, { status: 500 })
  }

  // One project = one package row, so the package card and the order flow see
  // the same line item the profile was created from.
  if (woPackage) {
    await supabaseAdmin.from("profile_packages").insert({
      profile_id: profile.id,
      wo_package_id: woPackage.id,
      package_name: woPackage.name,
      price: Number(woPackage.price) || 0,
      qty: 1,
      is_primary: true,
    })
  }

  // Only a project with an Aksaraa package belongs to the Aksaraa side: queue
  // it for ops and tell the sales group. A project without an invitation
  // package stays entirely inside the organizer's own portal.
  if (entitlement) {
    const { data: queueItem } = await supabaseAdmin
      .from("ops_queue")
      .insert({
        wedding_profile_id: profile.id,
        status: "belum_bayar",
        sla_started_at: new Date().toISOString(),
      })
      .select("id")
      .single()

    // The ops workspace renders one card per feature_actions row. A project
    // created here never passed the registration route, so seed them now.
    if (queueItem) {
      await seedQueueFeatureActions({
        queueId: queueItem.id,
        profileId: profile.id,
        packageType: entitlement,
        undanganFisik: profile.undangan_fisik,
        galeriAddon: profile.galeri_addon,
      })
    }

    // The Aksaraa product included in the organizer package is an order the
    // organizer still has to pay, so it starts pending_payment.
    const includedOrder = await syncIncludedOrder({
      organizationId: orgId,
      profileId: profile.id,
      packageCode: entitlement,
      memberId: guard.member.id,
      note: "Termasuk paket organizer",
    })

    // Same sales group as direct registrations, prefixed with the organizer so
    // the team knows which partner owns the couple. The message reports the
    // Aksaraa product and the organizer's payment to Aksaraa, never the price
    // the couple pays the organizer. Never block the response.
    void notifyOrganizerProjectGroup({
      organization_name: guard.member.organization.name,
      organization_slug: guard.member.organization.slug,
      wedding_profile_id: profile.id,
      couple: coupleLabel(bride, groom),
      whatsapp_number: phone,
      event_date: date,
      aksaraa_package: PACKAGE_LABELS[entitlement] || entitlement,
      aksaraa_price: includedOrder?.price ?? null,
      aksaraa_payment_status: includedOrder?.status ?? "pending_payment",
    }).catch((error: unknown) => console.error("[organizer] group notification failed", error))
  }

  const actor = guard.member.id
  await Promise.all([
    supabaseAdmin.from("project_updates").insert({
      organization_id: orgId,
      wedding_profile_id: profile.id,
      stage_code: firstStage.code,
      title: "Proyek dibuat",
      body: `Proyek ${bride || groom}${bride && groom ? ` & ${groom}` : ""} dimulai. Tim ${guard.member.organization.name} akan menghubungi Anda.`,
      progress: firstStage.progress,
      visibility: "client",
      attachments: [],
      created_by: actor,
    }),
    supabaseAdmin.from("project_tasks").insert([
      {
        organization_id: orgId,
        wedding_profile_id: profile.id,
        title: "Konsultasi awal dengan klien",
        status: "todo",
        client_visible: true,
        sort_order: 1,
        due_date: addDays(7),
      },
      {
        organization_id: orgId,
        wedding_profile_id: profile.id,
        title: "Konfirmasi paket & DP",
        status: "todo",
        client_visible: true,
        sort_order: 2,
        due_date: addDays(14),
      },
      {
        organization_id: orgId,
        wedding_profile_id: profile.id,
        title: "Siapkan moodboard dan rekomendasi vendor",
        status: "todo",
        client_visible: false,
        sort_order: 3,
        due_date: addDays(21),
      },
    ]),
  ])

  return NextResponse.json({
    project: profile,
    claim: {
      token: claimToken,
      path: `/claim/${claimToken}`,
      expires_at: claimExpiresAt,
    },
    client: {
      phone,
      email: null,
      pin: null,
      is_new_user: false,
    },
    links: {
      portal_path: `/portal/${guard.member.organization.slug}/${profile.id}`,
      invitation_path: `/w/${profile.slug}`,
    },
  })
}
