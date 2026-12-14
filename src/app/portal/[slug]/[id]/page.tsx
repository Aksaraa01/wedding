import { cookies } from "next/headers"
import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import Link from "next/link"
import { organizerSiteHref } from "@/lib/organizerUrl"
import { supabaseAdmin } from "@/lib/supabase"
import { canAccessProfile } from "@/lib/requireProfileAccess"
import { coupleUrl } from "@/lib/coupleUrl"
import { formatIdDate } from "@/lib/formatDate"
import { coupleLabel } from "@/lib/projectName"
import { woStageLabel } from "@/lib/woStages"
import { getOrganizationStages } from "@/lib/woStagesServer"
import { getFeatureIncluded } from "@/lib/featureGates"
import { PAYMENT_STATUS_LABEL } from "@/lib/orderFlow"
import { normalizeAttachments } from "@/lib/attachments"
import PortalLogoutButton from "@/components/portal/PortalLogoutButton"
import PortalTaskList from "@/components/portal/PortalTaskList"
import PortalNotificationsBell from "@/components/portal/PortalNotificationsBell"
import PortalProjectNav from "@/components/portal/PortalProjectNav"
import PortalInstallPrompt from "@/components/portal/PortalInstallPrompt"
import { getOrganizationOg } from "@/lib/orgOg"
import TransitionLink from "@/components/TransitionLink"
import { PACKAGE_LABELS } from "@/lib/packages"
import { projectNumber } from "@/lib/referenceNumbers"

export const dynamic = "force-dynamic"

export async function generateMetadata({ params }: { params: Promise<{ slug: string; id: string }> }): Promise<Metadata> {
  const { slug } = await params
  const brand = await getOrganizationOg(slug)
  const title = brand?.name ? `Portal Klien | ${brand.name}` : "Portal Klien"
  const description = brand?.name
    ? `Pantau persiapan, pembayaran, dan undangan Anda bersama ${brand.name}.`
    : "Pantau persiapan, pembayaran, dan undangan Anda."
  return {
    title: { absolute: title },
    description,
    openGraph: {
      title,
      description,
      siteName: brand?.name,
      images: brand?.image ? [{ url: brand.image }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: brand?.image ? [brand.image] : undefined,
    },
  }
}

function when(iso: string) {
  return new Date(iso).toLocaleString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })
}

function rupiah(n: number) {
  return `Rp${Math.round(Number(n) || 0).toLocaleString("id-ID")}`
}

export default async function PortalProjectPage({ params }: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = await params

  const { data: org } = await supabaseAdmin
    .from("organizations")
    .select("id, slug, name, logo_url, primary_color, accent_color, whatsapp, email, instagram, status, is_active")
    .eq("slug", slug)
    .maybeSingle()
  if (!org || !org.is_active || org.status === "suspended") notFound()

  const { data: profile } = await supabaseAdmin
    .from("wedding_profiles")
    .select(
      "id, bride_name, groom_name, slug, event_type, estimated_wedding_date, estimated_guest_count, is_published, wo_stage, wo_progress, wo_project_price, total_project_cost, dp_amount, payment_status, package_type, organization_id, project_group_id, wo_packages (name, price, inclusions, cover_url, media)",
    )
    .eq("id", id)
    .eq("organization_id", org.id)
    .maybeSingle()
  if (!profile) notFound()

  // The client pays the organizer once per order; a project has no split of its
  // own, so the project surface shows the linked order's payment status.
  const { data: orderLink } = await supabaseAdmin
    .from("client_order_items")
    .select("order_id")
    .eq("wedding_profile_id", profile.id)
    .not("order_id", "is", null)
    .limit(1)
    .maybeSingle()
  const { data: clientOrder } = orderLink?.order_id
    ? await supabaseAdmin
        .from("client_orders")
        .select("id, payment_status")
        .eq("id", orderLink.order_id)
        .maybeSingle()
    : { data: null as { id: string; payment_status: string } | null }
  const orderPayment = clientOrder?.payment_status || null
  const orderPaymentLabel = orderPayment ? PAYMENT_STATUS_LABEL[orderPayment] || orderPayment : "Belum ada pesanan"

  const store = await cookies()
  const cookieHeader = store.getAll().map((c) => `${c.name}=${c.value}`).join("; ")
  const allowed = await canAccessProfile(
    new Request("http://internal/portal", { headers: { cookie: cookieHeader } }),
    profile.id,
  )
  if (!allowed) redirect(`/portal/${slug}`)

  // Guests belong to the invitation. A package without guest/RSVP features must
  // not show a guest count, and its rows are not even fetched.
  const featureSet = profile.package_type ? await getFeatureIncluded(profile.package_type) : null
  const guestsIncluded =
    !!featureSet && ["reservation_automation", "qr_code_book", "unique_link_generator"].some((key) => featureSet.has(key))

  const [updates, tasks, guests, pkgRow, packageRows, stages] = await Promise.all([
    supabaseAdmin
      .from("project_updates")
      .select("id, stage_code, title, body, progress, attachments, created_at")
      .eq("wedding_profile_id", profile.id)
      .eq("visibility", "client")
      .order("created_at", { ascending: false })
      .limit(30),
    supabaseAdmin
      .from("project_tasks")
      .select("id, title, due_date, status, client_can_complete, requires_attachment, attachment_prompt, client_note, client_attachments, completed_by, client_completed_at")
      .eq("wedding_profile_id", profile.id)
      .eq("client_visible", true)
      .order("sort_order", { ascending: true }),
    guestsIncluded
      ? supabaseAdmin.from("guests").select("rsvp_status, is_checked_in").eq("wedding_profile_id", profile.id)
      : Promise.resolve({ data: [] as { rsvp_status: string; is_checked_in: boolean }[] }),
    profile.wo_packages,
    supabaseAdmin
      .from("profile_packages")
      .select("id, package_name, price, qty, product_code, wo_packages (name, price, inclusions, cover_url, media, entitlement_package_code)")
      .eq("profile_id", profile.id)
      .order("created_at", { ascending: true }),
    getOrganizationStages(org.id),
  ])

  const pkg = Array.isArray(pkgRow) ? pkgRow[0] : pkgRow
  const groupId = (profile as { project_group_id?: string | null }).project_group_id || profile.id
  const { data: siblingRows } = await supabaseAdmin
    .from("wedding_profiles")
    .select("id, slug, package_type, is_published, cancelled_at")
    .eq("organization_id", org.id)
    .eq("project_group_id", groupId)
    .order("created_at", { ascending: true })
  const siblings = (siblingRows || []) as {
    id: string
    slug: string
    package_type: string | null
    is_published: boolean
    cancelled_at: string | null
  }[]
  const siblingIds = siblings.map((row) => row.id)
  const { data: siblingPackages } = siblingIds.length
    ? await supabaseAdmin
        .from("profile_packages")
        .select("profile_id, package_name")
        .in("profile_id", siblingIds)
    : { data: [] as { profile_id: string; package_name: string }[] }
  const packageNameByProfile = new Map(
    (siblingPackages || []).map((row) => [String(row.profile_id), row.package_name]),
  )

  const projectPackages = (packageRows.data || []) as {
    id: string
    package_name: string
    price: number | string
    qty: number | null
    product_code: string | null
    wo_packages: { name?: string; inclusions?: string[]; cover_url?: string | null; media?: unknown; entitlement_package_code?: string | null } | null
  }[]
  const packagesTotal = projectPackages.reduce(
    (sum, row) => sum + (Number(row.price) || 0) * (Number(row.qty) || 1),
    0,
  )
  const guestRows = guests.data || []
  const rsvpHadir = guestRows.filter((g) => g.rsvp_status === "HADIR").length
  const checkedIn = guestRows.filter((g) => g.is_checked_in).length
  const accent = org.primary_color || "#8D4D39"
  const currentIndex = stages.findIndex((s) => s.code === profile.wo_stage)
  const taskRows = tasks.data || []
  const tasksDone = taskRows.filter((t) => t.status === "done").length
  const tasksTotal = taskRows.length
  const daysLeft = Math.ceil((Date.parse(`${profile.estimated_wedding_date}T00:00:00Z`) - Date.now()) / 86_400_000)
  const countdown = daysLeft > 0 ? `H-${daysLeft}` : profile.wo_stage === "completed" ? "Selesai" : "Hari-H"
  const stageItems = stages.slice(0, 12).map((s, i) => {
    const done = currentIndex >= 0 && i <= currentIndex
    return (
      <div key={s.code} className="flex items-start gap-2">
        <span
          className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border"
          style={done ? { backgroundColor: "rgba(255,255,255,0.92)", borderColor: "rgba(255,255,255,0.92)" } : { borderColor: "rgba(255,255,255,0.3)" }}
        >
          {done && <span className="material-symbols-outlined text-[11px]" style={{ color: accent }}>check</span>}
        </span>
        <div>
          <p className={`text-[11px] font-semibold ${done ? "text-white" : "text-white/65"}`}>{s.label}</p>
          <p className="text-[10px] leading-snug text-white/50">{s.description}</p>
        </div>
      </div>
    )
  })
  const invitationUrl = coupleUrl(profile.slug, "", profile.event_type)
  const waDigits = String(org.whatsapp || "").replace(/\D/g, "").replace(/^0/, "62")

  return (
    <main className="min-h-screen bg-[#FBF8F3] text-[#1A1817]">
      <header className="border-b border-black/10 bg-[#FBF8F3]/95 backdrop-blur sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-5 h-16 flex items-center justify-between gap-2">
          <Link href={organizerSiteHref(org.slug)} className="flex items-center gap-2 min-w-0 flex-1">
            {org.logo_url ? (
              <img src={org.logo_url} alt="" className="h-8 w-8 object-cover shrink-0" />
            ) : (
              <span className="w-8 h-8 flex items-center justify-center text-white text-sm shrink-0" style={{ backgroundColor: accent }}>{org.name.slice(0, 1)}</span>
            )}
            <span className="font-label-md text-[10px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.16em] leading-tight line-clamp-2 max-w-[150px] sm:max-w-none">
              {org.name}
            </span>
          </Link>
          <div className="flex items-center gap-1.5 shrink-0">
            <PortalNotificationsBell profileId={profile.id} accent={accent} />
            <PortalLogoutButton slug={org.slug} />
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-5 py-6 sm:py-8 md:py-12 pb-32 md:pb-12 space-y-8">
        <Link
          href={clientOrder ? `/portal/${org.slug}/orders/${clientOrder.id}` : `/portal/${org.slug}?tab=orders`}
          className="inline-flex items-center gap-1 text-[10px] font-label-md uppercase tracking-[0.14em] text-[#6b6259] hover:text-[#1A1817]"
        >
          <span className="material-symbols-outlined text-[16px]">chevron_left</span>
          Kembali ke pesanan
        </Link>

        <section id="overview" className="scroll-mt-24 space-y-3">
          <div
            className="relative overflow-hidden border border-white/10 p-5 text-white shadow-[0_22px_48px_-28px_rgba(23,19,16,0.7)]"
            style={{ background: `linear-gradient(135deg, ${accent} 0%, #2A211B 62%, #171310 100%)` }}
          >
            <div className="pointer-events-none absolute -right-12 -top-14 h-44 w-44 rounded-full border border-white/10 bg-white/[0.04]" aria-hidden />
            <div className="pointer-events-none absolute -bottom-20 -left-12 h-48 w-48 rounded-full bg-white/[0.05]" aria-hidden />
            <div className="relative">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="mb-2 text-[9px] font-label-md uppercase tracking-[0.22em] text-white/60">Portal klien</p>
                  <h1 className="font-headline-md text-2xl leading-tight sm:text-3xl">{coupleLabel(profile.bride_name, profile.groom_name)}</h1>
                  <p className="mt-1 flex items-center gap-1.5 text-[10px] font-label-md uppercase tracking-[0.18em] text-white/60">
                    {projectNumber(profile)}
                    {(profile as { cancelled_at?: string | null }).cancelled_at && (
                      <span className="rounded-full bg-red-600 px-1.5 py-0.5 text-[8px] text-white">Dibatalkan</span>
                    )}
                  </p>
                  <p className="mt-1.5 text-[12px] text-white/70">{formatIdDate(profile.estimated_wedding_date)} · {profile.estimated_guest_count} tamu</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-[9px] font-label-md uppercase tracking-widest text-white/60">Hitung mundur</p>
                  <p className="mt-1 font-headline-md text-3xl leading-none">{countdown}</p>
                </div>
              </div>
              <div className="mt-4">
                <div className="flex items-center justify-between gap-2 text-[10px] font-label-md uppercase tracking-widest text-white/75">
                  <span className="truncate">{woStageLabel(profile.wo_stage, stages)}</span>
                  <span className="shrink-0">{profile.wo_progress}%</span>
                </div>
                <div className="mt-1.5 h-2 bg-white/15"><div className="h-full bg-white" style={{ width: `${profile.wo_progress}%` }} /></div>
              </div>
              <div className="mt-4 border-t border-white/15 pt-4">
                <div className="hidden gap-2 md:grid md:grid-cols-4">{stageItems}</div>
                <details className="md:hidden">
                  <summary className="cursor-pointer text-[10px] font-label-md uppercase tracking-widest text-white/75">Lihat semua tahap</summary>
                  <div className="mt-3 grid gap-2">{stageItems}</div>
                </details>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="border border-black/10 bg-white p-4 flex flex-col justify-between min-h-[98px]">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[9px] font-label-md uppercase tracking-widest text-[#6b6259]">Task</p>
                <span className="material-symbols-outlined text-[17px]" style={{ color: accent }}>task_alt</span>
              </div>
              <div className="mt-2">
                <p className="font-headline-md text-2xl leading-none">{tasksDone}/{tasksTotal}</p>
                <p className="text-[10px] text-[#6b6259] mt-1">{tasksTotal - tasksDone} perlu disiapkan</p>
              </div>
            </div>

            <div className="flex min-h-[98px] flex-col justify-between border border-black/10 bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[9px] font-label-md uppercase tracking-widest text-[#6b6259]">Pembayaran ke organizer</p>
                <span className="material-symbols-outlined text-[17px]" style={{ color: accent }}>payments</span>
              </div>
              <div className="mt-2">
                <p className="font-headline-sm text-lg leading-none">{orderPaymentLabel}</p>
                <p className="text-[10px] text-[#6b6259] mt-1">
                  Status pembayaran pesanan
                  {clientOrder ? (
                    <Link href={`/portal/${org.slug}/orders/${clientOrder.id}`} className="ml-1 underline">
                      · Lihat pesanan
                    </Link>
                  ) : null}
                </p>
              </div>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-[1.2fr_0.8fr]">
          <section id="updates" className="min-w-0 scroll-mt-24 border border-black/10 bg-white">
            <div className="px-5 py-4 border-b border-black/10">
              <h2 className="font-headline-sm text-xl">Update terbaru</h2>
            </div>
            <div className="p-5 space-y-4">
              {(updates.data || []).length === 0 && <p className="text-sm text-[#6b6259]">Belum ada update. Organizer akan menambahkan progres di sini.</p>}
              {(updates.data || []).map((u) => (
                <div key={u.id} className="border-l-2 pl-3" style={{ borderColor: `${accent}55` }}>
                  <p className="text-sm font-semibold break-words">{u.title}</p>
                  {u.body && <p className="mt-1 text-[13px] leading-6 text-[#6b6259] whitespace-pre-line break-words">{u.body}</p>}
                  {normalizeAttachments(u.attachments).length > 0 && (
                    <div className="mt-2 space-y-2">
                      {normalizeAttachments(u.attachments).map((a) => (
                        <div key={a.url} className="border border-black/10 bg-[#FBF8F3] p-2">
                          {a.kind === "image" && <img src={a.url} alt={a.name} className="w-full max-h-72 object-contain" />}
                          {a.kind === "video" && <video src={a.url} controls className="w-full max-h-72" />}
                          {a.kind === "document" && (
                            <a href={a.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-[12px] underline break-all">
                              <span className="material-symbols-outlined text-[16px]">description</span>
                              {a.name} · preview / download
                            </a>
                          )}
                          {a.kind !== "document" && <p className="mt-1 text-[10px] text-[#9a9188]">{a.name}</p>}
                        </div>
                      ))}
                    </div>
                  )}
                  <p className="mt-1 text-[10px] text-[#9a9188]">{when(u.created_at)}</p>
                </div>
              ))}
            </div>
          </section>

          <div className="space-y-6">
            <section className="border border-black/10 bg-white p-5">
              <h2 className="font-headline-sm text-xl">Paket Anda</h2>

              {projectPackages.length > 0 ? (
                <div className="mt-3 space-y-3">
                  {projectPackages.map((row) => {
                    const qty = Number(row.qty) || 1
                    const info = row.wo_packages || null
                    const product = row.product_code || info?.entitlement_package_code || null
                    return (
                      <div key={row.id} className="border border-black/10 p-3">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-[15px] font-semibold leading-tight">
                            {row.package_name}
                            {qty > 1 ? ` × ${qty}` : ""}
                          </p>
                          <span
                            className={`shrink-0 rounded-full border px-2 py-0.5 text-[8px] font-label-md uppercase tracking-widest ${
                              profile.is_published
                                ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                                : "border-amber-300 bg-amber-50 text-amber-800"
                            }`}
                          >
                            {profile.is_published ? "Sudah publish" : "Belum publish"}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[13px] text-[#6b6259]">{rupiah((Number(row.price) || 0) * qty)}</p>
                        {product && (
                          <p className="mt-1 inline-flex rounded-full border border-black/10 px-2 py-0.5 text-[9px] font-label-md uppercase tracking-widest text-[#6b6259]">
                            Undangan {PACKAGE_LABELS[product] || product}
                          </p>
                        )}
                        {Array.isArray(info?.inclusions) && info.inclusions.length > 0 && (
                          <ul className="mt-2 space-y-0.5 text-[11px] text-[#6b6259]">
                            {info.inclusions.map((inc: string) => (
                              <li key={inc}>• {inc}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )
                  })}
                  {projectPackages.length > 1 && (
                    <p className="flex items-center justify-between border border-black/10 bg-[#FBF8F3] px-3 py-2 text-[12px]">
                      <span>{projectPackages.length} paket</span>
                      <span className="font-semibold">{rupiah(packagesTotal)}</span>
                    </p>
                  )}
                </div>
              ) : pkg ? (
                <div className="mt-2 text-sm">
                  {pkg.cover_url && <img src={pkg.cover_url} alt={pkg.name} className="mb-3 aspect-[16/10] w-full object-cover" />}
                  <p className="font-semibold">{pkg.name}</p>
                  <p className="text-[#6b6259]">{rupiah(pkg.price)}</p>
                </div>
              ) : (
                <p className="mt-2 text-sm text-[#6b6259]">Paket belum dipilih.</p>
              )}

              <p className="mt-3 text-[10px] uppercase tracking-widest text-[#9a9188]">Pembayaran: {orderPaymentLabel}</p>
            </section>

            <section id="invitation" className="scroll-mt-24 border border-black/10 bg-white p-5">
              <h2 className="font-headline-sm text-xl">Undangan digital</h2>
              {guestsIncluded && (
                <div className="mt-3 border border-black/10 bg-[#FBF8F3] px-3 py-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[9px] font-label-md uppercase tracking-widest text-[#6b6259]">Tamu</p>
                    <span className="material-symbols-outlined text-[16px]" style={{ color: accent }}>group</span>
                  </div>
                  <p className="mt-1 font-headline-md text-2xl leading-none">{guestRows.length}</p>
                  <p className="mt-1 text-[10px] text-[#6b6259]">{rsvpHadir} RSVP · {checkedIn} check-in</p>
                </div>
              )}
              {profile.package_type ? (
                <div className="mt-3 space-y-3">
                  {(siblings.length > 0 ? siblings : [{ id: profile.id, slug: profile.slug, package_type: profile.package_type, is_published: profile.is_published, cancelled_at: null }]).map(
                    (invitation) => (
                      <div key={invitation.id} className="border border-black/10 p-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[14px] font-semibold leading-tight">
                              {packageNameByProfile.get(invitation.id) ||
                                PACKAGE_LABELS[invitation.package_type || ""] ||
                                invitation.package_type ||
                                "Undangan"}
                            </p>
                            <p className="mt-0.5 text-[9px] font-label-md uppercase tracking-widest text-[#6b6259]">
                              {projectNumber(invitation)}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 rounded-full border px-2 py-0.5 text-[8px] font-label-md uppercase tracking-widest ${
                              invitation.cancelled_at
                                ? "border-red-300 bg-red-600 text-white"
                                : invitation.is_published
                                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                                  : "border-amber-300 bg-amber-50 text-amber-800"
                            }`}
                          >
                            {invitation.cancelled_at
                              ? "Dibatalkan"
                              : invitation.is_published
                                ? "Sudah publish"
                                : "Belum publish"}
                          </span>
                        </div>
                        <div className="mt-3 grid gap-1.5">
                          <TransitionLink
                            href={`/dashboard/${invitation.id}`}
                            label="Membuka dashboard undangan"
                            accent={accent}
                            name={org.name}
                            logo={org.logo_url}
                            className="block text-center px-4 py-2.5 text-[10px] font-label-md uppercase tracking-[0.14em] text-white"
                            style={{ backgroundColor: accent }}
                          >
                            Dashboard undangan
                          </TransitionLink>
                          <a
                            href={coupleUrl(invitation.slug, "")}
                            target="_blank"
                            rel="noreferrer"
                            aria-disabled={!invitation.is_published}
                            className={`block border border-black/15 px-4 py-2.5 text-center text-[10px] font-label-md uppercase tracking-[0.14em] ${
                              invitation.is_published ? "text-[#1A1817]" : "pointer-events-none text-[#9a9188]"
                            }`}
                          >
                            Lihat undangan
                          </a>
                          {siblings.length > 1 && invitation.id !== profile.id && (
                            <Link
                              href={`/portal/${org.slug}/${invitation.id}`}
                              className="block text-center text-[9px] font-label-md uppercase tracking-widest text-[#6b6259] underline"
                            >
                              Buka detail undangan ini
                            </Link>
                          )}
                        </div>
                      </div>
                    ),
                  )}
                </div>
              ) : (
                <>
                  <p className="mt-2 text-sm text-[#6b6259]">
                    Undangan digital belum aktif untuk proyek ini. Hubungi organizer Anda untuk menambahkannya.
                  </p>
                  {org.whatsapp && (
                    <a
                      href={`https://wa.me/${String(org.whatsapp).replace(/\D/g, "").replace(/^0/, "62")}?text=${encodeURIComponent(`Halo ${org.name}, saya ingin menambahkan undangan digital untuk proyek kami.`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 block text-center px-4 py-2.5 text-[10px] font-label-md uppercase tracking-[0.14em] text-white"
                      style={{ backgroundColor: accent }}
                    >
                      Hubungi organizer
                    </a>
                  )}
                </>
              )}
            </section>

          </div>
        </div>

        <section id="tasks" className="scroll-mt-24 border border-black/10 bg-white">
          <div className="px-5 py-4 border-b border-black/10">
            <h2 className="font-headline-sm text-xl">Hal yang perlu Anda siapkan</h2>
          </div>
          <div className="p-5">
            <PortalTaskList profileId={profile.id} tasks={(tasks.data || []) as any} accent={accent} />
          </div>
        </section>

        <p className="text-center text-[10px] uppercase tracking-[0.14em] text-[#9a9188]">© {new Date().getFullYear()} {org.name} · Portal klien</p>
      </div>

      <PortalInstallPrompt profileId={profile.id} accent={accent} orgKey={slug} />

      <PortalProjectNav />
    </main>
  )
}
