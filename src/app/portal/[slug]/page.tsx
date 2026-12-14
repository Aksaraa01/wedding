import { projectNumber } from "@/lib/referenceNumbers"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Link from "next/link"
import { cookies } from "next/headers"
import { supabaseAdmin } from "@/lib/supabase"
import PortalLoginForm from "@/components/portal/PortalLoginForm"
import PortalLogoutButton from "@/components/portal/PortalLogoutButton"
import PortalInstallPrompt from "@/components/portal/PortalInstallPrompt"
import PortalAccountTabs from "@/components/portal/PortalAccountTabs"
import PortalTabBar from "@/components/portal/PortalTabBar"
import PortalNotificationsBell from "@/components/portal/PortalNotificationsBell"
import { getOrganizationOg } from "@/lib/orgOg"
import { resolveCoupleUser } from "@/lib/portalAuth"
import { listClientOrders, listClientProjects } from "@/lib/orderService"
import { woStageLabel } from "@/lib/woStages"
import { getOrganizationStages } from "@/lib/woStagesServer"
import { ORDER_STATUS_LABEL, PAYMENT_STATUS_LABEL } from "@/lib/orderFlow"
import { formatIdDate } from "@/lib/formatDate"

export const dynamic = "force-dynamic"

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const brand = await getOrganizationOg(slug)
  const title = `Portal Klien | ${brand?.name || "Organizer"}`
  const description = `Pantau pesanan, persiapan, pembayaran, dan undangan Anda bersama ${brand?.name || "organizer"}.`
  return {
    title: { absolute: title },
    description,
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: brand?.image ? [brand.image] : undefined,
    },
    openGraph: {
      title,
      description,
      siteName: brand?.name,
      images: brand?.image ? [{ url: brand.image }] : undefined,
    },
  }
}

function rupiah(n: number) {
  return `Rp${Math.round(Number(n) || 0).toLocaleString("id-ID")}`
}

function orderNumber(id: string) {
  return `#${String(id).replace(/-/g, "").slice(0, 8).toUpperCase()}`
}

function percent(n: number | null | undefined) {
  return Math.max(0, Math.min(100, Number(n) || 0))
}

export default async function PortalHomePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ tab?: string }>
}) {
  const { slug } = await params
  const { tab: tabParam } = await searchParams
  const initialTab: "orders" | "projects" = tabParam === "projects" ? "projects" : "orders"
  const { data: org } = await supabaseAdmin
    .from("organizations")
    .select("id, slug, name, logo_url, primary_color, accent_color, whatsapp, status, is_active")
    .eq("slug", slug)
    .maybeSingle()

  if (!org || !org.is_active || org.status === "suspended") notFound()
  const accent = org.primary_color || "#8D4D39"

  const store = await cookies()
  const cookieHeader = store.getAll().map((c) => `${c.name}=${c.value}`).join("; ")
  const session = await resolveCoupleUser(new Request("http://internal/portal", { headers: { cookie: cookieHeader } }))
  const couple = session && (!session.org || session.org === org.id) ? session : null

  const orders = couple ? await listClientOrders(org.id, couple.userId) : []
  const projects = couple ? await listClientProjects(org.id, couple.userId) : []

  // No session, or a session that belongs to another organizer: show login.
  // A signed-in client always gets the portal, even with no orders yet; the
  // login sheet belongs only to visitors without a session.
  if (!couple) {
    return (
      <main className="min-h-screen bg-[#FBF8F3] text-[#1A1817] px-4 pb-10 pt-8">
        <div className="w-full max-w-md mx-auto">
          <Link href={`/o/${org.slug}`} className="inline-flex items-center gap-2 mb-6">
            {org.logo_url ? (
              <img src={org.logo_url} alt="" className="h-8 w-8 object-cover" />
            ) : (
              <span className="w-8 h-8 flex items-center justify-center text-white text-[12px]" style={{ backgroundColor: accent }}>{org.name.slice(0, 1)}</span>
            )}
            <span className="font-label-md text-[10px] uppercase tracking-[0.16em]">{org.name}</span>
          </Link>

          <p className="font-label-md text-[9px] uppercase tracking-[0.18em] mb-1.5" style={{ color: accent }}>Portal klien</p>
          <h1 className="text-[22px] font-semibold leading-tight">Pantau pesanan dan persiapan Anda.</h1>
          <p className="mt-1.5 text-[12px] leading-5 text-[#6b6259]">Masuk dengan nomor WhatsApp dan PIN yang Anda buat saat klaim.</p>

          <div className="mt-5 bg-white border border-black/10 p-4">
            <PortalLoginForm slug={org.slug} orgName={org.name} accent={accent} />
          </div>

          <PortalInstallPrompt profileId="" accent={accent} orgKey={org.slug} />

          <p className="mt-4 text-[10px] leading-4 text-[#6b6259]">
            Lupa PIN? Hubungi organizer Anda. Halaman ini hanya untuk klien {org.name}.
          </p>
          <Link href={`/o/${org.slug}`} className="mt-4 inline-block text-[9px] font-label-md uppercase tracking-[0.12em] text-[#6b6259]">← Kembali ke website</Link>
        </div>
      </main>
    )
  }

  const stages = await getOrganizationStages(org.id)
  const waDigits = String(org.whatsapp || "").replace(/\D/g, "").replace(/^0/, "62")
  // The portal card greets the account (order contact), not the project label.
  const displayName =
    String(orders[0]?.contact_name || "").trim() ||
    "Klien" ||
    (projects[0]?.bride_name
      ? `${projects[0].bride_name}${projects[0].groom_name ? ` & ${projects[0].groom_name}` : ""}`
      : "Klien")

  // Project payment text mirrors the order that produced it, never the
  // product payment that only ops controls.
  const projectOrderStatus = new Map<string, string>()
  const projectIds = projects.map((project) => String(project.id))
  if (projectIds.length > 0) {
    const { data: links } = await supabaseAdmin
      .from("client_order_items")
      .select("wedding_profile_id, client_orders (payment_status)")
      .in("wedding_profile_id", projectIds)
    for (const link of links || []) {
      const joined = Array.isArray(link.client_orders) ? link.client_orders[0] : link.client_orders
      const status = (joined as { payment_status?: string } | null)?.payment_status
      if (link.wedding_profile_id && status) projectOrderStatus.set(String(link.wedding_profile_id), status)
    }
  }

  const orderViews = orders.map((order) => ({
    id: order.id,
    number: orderNumber(order.id),
    statusLabel: ORDER_STATUS_LABEL[order.status] || order.status,
    total: rupiah(order.total),
    paidLabel: PAYMENT_STATUS_LABEL[order.payment_status] || order.payment_status,
    dateLabel: order.first_event_date ? formatIdDate(order.first_event_date) : "Tanggal menyusul",
    itemsCount: order.items_count,
    projectsCount: order.projects_count,
  }))

  // Several invitations can belong to one organizer project.
  const groups = new Map<string, typeof projects>()
  for (const project of projects) {
    const key = String((project as { project_group_id?: string | null }).project_group_id || project.id)
    const bucket = groups.get(key) || []
    bucket.push(project)
    groups.set(key, bucket)
  }
  const groupedProjects = [...groups.values()]

  const projectViews = groupedProjects.map((group) => {
    const project = group[0]
    const pkg = Array.isArray(project.wo_packages) ? project.wo_packages[0] : project.wo_packages
    return {
      id: project.id,
      number: projectNumber(project),
      cancelled: group.every((row) => Boolean((row as { cancelled_at?: string | null }).cancelled_at)),
      invitations: group.length,
      name: `${project.bride_name}${project.groom_name ? ` & ${project.groom_name}` : ""}`,
      dateLabel: formatIdDate(project.estimated_wedding_date),
      packageName: pkg?.name || "Paket organizer",
      stageLabel: woStageLabel(project.wo_stage, stages),
      progress: percent(project.wo_progress),
      paymentLabel: (() => {
        const status = projectOrderStatus.get(String(project.id))
        return status ? PAYMENT_STATUS_LABEL[status] || status : "Belum ada pesanan"
      })(),
      published: Boolean(project.is_published),
    }
  })

  return (
    <main className="min-h-screen bg-[#FBF8F3] text-[#1A1817]">
      <header className="border-b border-black/10 bg-[#FBF8F3]/95 backdrop-blur sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-5 h-14 flex items-center justify-between gap-2">
          <Link href={`/o/${org.slug}`} className="flex items-center gap-2 min-w-0 flex-1">
            {org.logo_url ? (
              <img src={org.logo_url} alt="" className="h-7 w-7 object-cover shrink-0" />
            ) : (
              <span className="w-7 h-7 flex items-center justify-center text-white text-[11px] shrink-0" style={{ backgroundColor: accent }}>{org.name.slice(0, 1)}</span>
            )}
            <span className="font-label-md text-[9px] sm:text-[10px] uppercase tracking-[0.1em] leading-tight line-clamp-2 max-w-[150px] sm:max-w-none">{org.name}</span>
          </Link>
          <div className="flex items-center gap-1.5 shrink-0">
            {projects[0]?.id && <PortalNotificationsBell profileId={String(projects[0].id)} accent={accent} />}
            <PortalLogoutButton slug={org.slug} />
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-5 py-4 pb-24 sm:py-8 sm:pb-24 space-y-5 sm:space-y-8">
        <section className="relative overflow-hidden rounded-3xl bg-[radial-gradient(circle_at_top_right,#3d5a4a,#1b1b19_62%)] p-5 text-white shadow-[0_20px_50px_rgba(0,0,0,0.25)]">
          <div className="pointer-events-none absolute -right-14 -top-20 h-60 w-60 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute right-4 top-8 h-36 w-36 rounded-full border border-white/10" />
          <div className="relative">
            <p className="text-[8px] font-label-md uppercase tracking-[0.22em] text-white/50">Portal klien</p>
            <h1 className="mt-2 font-headline-md text-[28px] leading-[1.1]">Halo, {displayName}.</h1>
            <p className="mt-1.5 text-[11px] leading-5 text-white/60">Semua pesanan dan proyek Anda di {org.name} ada di sini.</p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Link
                href={`/portal/${org.slug}/paket`}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-4 text-[9px] font-label-md uppercase tracking-[0.12em] text-[#1A1817]"
              >
                <span className="material-symbols-outlined text-[15px]">shopping_bag</span>
                Pesan paket
              </Link>
              <span className="text-[10px] text-white/50">{orders.length} pesanan · {projects.length} proyek</span>
            </div>
          </div>
        </section>

        <PortalAccountTabs slug={org.slug} accent={accent} orders={orderViews} projects={projectViews} initialTab={initialTab} />

        <p className="text-center text-[9px] uppercase tracking-[0.12em] text-[#9a9188]">© {new Date().getFullYear()} {org.name} · Portal klien</p>
      </div>

      <PortalInstallPrompt profileId={projects[0]?.id ? String(projects[0].id) : ""} accent={accent} orgKey={org.slug} />

      <PortalTabBar
        items={[
          { href: `/portal/${org.slug}?tab=orders`, label: "Pesanan", icon: "payments", active: initialTab === "orders" },
          { href: `/portal/${org.slug}?tab=projects`, label: "Proyek", icon: "favorite", active: initialTab === "projects" },
          { href: `/portal/${org.slug}/paket`, label: "Paket", icon: "shopping_bag" },
          waDigits
            ? { href: `https://wa.me/${waDigits}`, label: "Kontak", icon: "chat", external: true }
            : { href: `/o/${org.slug}`, label: "Kontak", icon: "chat" },
        ]}
      />
    </main>
  )
}
