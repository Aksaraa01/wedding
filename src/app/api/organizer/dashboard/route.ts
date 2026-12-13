import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { requireWoMember } from "@/lib/woAuth"
import { getOrganizationStages } from "@/lib/woStagesServer"
import { woStageLabel } from "@/lib/woStages"
import { applyReportDateFilter, projectAmounts } from "@/lib/projectReport"
import { reportFiltersFromRequest } from "@/lib/woProjectReport"
import { coupleLabel } from "@/lib/projectName"

export const dynamic = "force-dynamic"

function iso(d = new Date()): string {
  return d.toISOString().slice(0, 10)
}

function daysBetween(fromIso: string, toIso: string): number {
  const a = Date.parse(`${fromIso}T00:00:00Z`)
  const b = Date.parse(`${toIso}T00:00:00Z`)
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0
  return Math.round((b - a) / 86_400_000)
}

export async function GET(req: Request) {
  const guard = await requireWoMember(req)
  if (!guard.ok) return guard.res
  const orgId = guard.member.organization_id
  const filters = reportFiltersFromRequest(req)

  const [projectsRes, tasksRes, leadsRes, stages] = await Promise.all([
    applyReportDateFilter(
      supabaseAdmin
        .from("wedding_profiles")
        .select(
          "id, bride_name, groom_name, estimated_wedding_date, wo_stage, wo_progress, wo_project_price, total_project_cost, dp_amount, payment_status, is_published, package_type, updated_at, created_at, wo_packages (name, price)",
        )
        .eq("organization_id", orgId)
        .eq("wo_archived", false)
        .order("estimated_wedding_date", { ascending: true }),
      filters,
    ),
    supabaseAdmin
      .from("project_tasks")
      .select("id, wedding_profile_id, title, status, due_date, client_visible")
      .eq("organization_id", orgId),
    supabaseAdmin
      .from("organization_leads")
      .select("id, name, phone, wedding_date, guest_count, package_interest, status, created_at")
      .eq("organization_id", orgId)
      .order("created_at", { ascending: false })
      .limit(20),
    getOrganizationStages(orgId),
  ])

  const projects = projectsRes.data || []
  const tasks = tasksRes.data || []
  const leads = leadsRes.data || []

  // Client → organizer money lives on the order, never on the profile.
  const profileIds = projects.map((p) => String(p.id))
  const clientPaymentByProfile = new Map<string, { status: string; paid: number; total: number }>()
  if (profileIds.length > 0) {
    const { data: links } = await supabaseAdmin
      .from("client_order_items")
      .select("wedding_profile_id, order_id, subtotal")
      .in("wedding_profile_id", profileIds)
      .not("wedding_profile_id", "is", null)
    const orderIds = [...new Set((links || []).map((row) => String(row.order_id)))]
    const { data: orders } = orderIds.length
      ? await supabaseAdmin
          .from("client_orders")
          .select("id, payment_status, dp_amount, total")
          .in("id", orderIds)
      : { data: [] as { id: string; payment_status: string; dp_amount: number; total: number }[] }
    const orderMap = new Map((orders || []).map((order) => [String(order.id), order]))
    for (const link of links || []) {
      const profileId = String(link.wedding_profile_id)
      if (clientPaymentByProfile.has(profileId)) continue
      const order = orderMap.get(String(link.order_id))
      if (!order) continue
      const subtotal = Number(link.subtotal) || 0
      const ratio = Number(order.total) > 0 ? subtotal / Number(order.total) : 0
      const paid = order.payment_status === "FULLY_PAID" ? subtotal : Math.round((Number(order.dp_amount) || 0) * ratio)
      clientPaymentByProfile.set(profileId, { status: order.payment_status, paid, total: subtotal })
    }
  }
  const clientStatus = (p: { id: string }) => clientPaymentByProfile.get(String(p.id))?.status || "UNPAID"
  const today = iso()
  const in30 = iso(new Date(Date.now() + 30 * 86_400_000))
  const weekAgo = new Date(Date.now() - 7 * 86_400_000).toISOString()

  const packageName = (p: (typeof projects)[number]) => {
    const row = Array.isArray(p.wo_packages) ? p.wo_packages[0] : p.wo_packages
    return row?.name || "Tanpa paket"
  }

  const upcoming = projects
    .filter((p) => p.estimated_wedding_date && p.estimated_wedding_date >= today)
    .map((p) => ({
      id: p.id,
      couple: coupleLabel(p.bride_name, p.groom_name),
      date: p.estimated_wedding_date,
      days_left: daysBetween(today, p.estimated_wedding_date),
      stage: woStageLabel(p.wo_stage, stages),
      progress: p.wo_progress || 0,
      package_name: packageName(p),
      payment_status: clientStatus(p),
      is_published: p.is_published,
    }))

  const pendingTasks = tasks.filter((t) => t.status !== "done")
  const overdueTasks = pendingTasks.filter((t) => t.due_date && t.due_date < today)
  const unpaid = projects.filter((p) => clientStatus(p) === "UNPAID")
  // A project without an invitation package has nothing to publish; it must
  // not show up as a draft invitation in the attention list.
  const draftInvitations = projects.filter((p) => p.package_type && !p.is_published)
  const staleProjects = projects.filter((p) => p.updated_at && p.updated_at < weekAgo)
  const newLeads = leads.filter((l) => l.status === "new")
  const pipeline = projects.reduce((sum, p) => sum + (Number(p.wo_project_price) || 0), 0)
  const financials = projects.reduce(
    (sum, project) => {
      const pkg = Array.isArray(project.wo_packages) ? project.wo_packages[0] : project.wo_packages
      const total = Number(project.wo_project_price ?? project.total_project_cost ?? pkg?.price ?? 0)
      const client = clientPaymentByProfile.get(String(project.id))
      const amounts = projectAmounts(total, client?.paid ?? 0, client?.status || "UNPAID")
      return {
        total: sum.total + amounts.total,
        paid: sum.paid + amounts.paid,
        remaining: sum.remaining + amounts.remaining,
      }
    },
    { total: 0, paid: 0, remaining: 0 },
  )

  const projectName = new Map(projects.map((p) => [p.id, coupleLabel(p.bride_name, p.groom_name)]))
  const overdueByProject = new Map<string, number>()
  for (const task of overdueTasks) {
    if (!task.wedding_profile_id) continue
    overdueByProject.set(task.wedding_profile_id, (overdueByProject.get(task.wedding_profile_id) || 0) + 1)
  }

  // Five items at most, and never a wall of invitations: money and late work
  // come first, one nudge per other kind.
  const attention: { kind: string; title: string; detail: string; href: string }[] = []
  for (const project of unpaid.slice(0, 2)) {
    attention.push({
      kind: "payment",
      title: "Pembayaran belum masuk",
      detail: `${project.bride_name} & ${project.groom_name} · ${packageName(project)}`,
      href: `/organizer/app/projects/${project.id}`,
    })
  }
  let overdueAdded = 0
  for (const [projectId, count] of overdueByProject) {
    if (overdueAdded >= 2) break
    attention.push({
      kind: "overdue",
      title: `${count} task terlambat`,
      detail: projectName.get(projectId) || "Proyek",
      href: `/organizer/app/projects/${projectId}`,
    })
    overdueAdded += 1
  }
  for (const project of staleProjects.slice(0, 1)) {
    attention.push({
      kind: "stale",
      title: "Belum ada update 7+ hari",
      detail: coupleLabel(project.bride_name, project.groom_name),
      href: `/organizer/app/projects/${project.id}`,
    })
  }
  for (const project of draftInvitations.slice(0, 1)) {
    attention.push({
      kind: "invitation",
      title: "Undangan belum dipublish",
      detail: coupleLabel(project.bride_name, project.groom_name),
      href: `/organizer/app/projects/${project.id}`,
    })
  }

  const packageCounts = new Map<string, number>()
  for (const project of projects) {
    const name = packageName(project)
    packageCounts.set(name, (packageCounts.get(name) || 0) + 1)
  }
  const packageMix = [...packageCounts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 4)

  const tasksDone = tasks.filter((t) => t.status === "done").length

  return NextResponse.json({
    kpis: {
      active_projects: projects.length,
      upcoming_30: upcoming.filter((p) => p.date <= in30).length,
      overdue_tasks: overdueTasks.length,
      pending_tasks: pendingTasks.length,
      new_leads: newLeads.length,
      pipeline_value: pipeline,
      draft_invitations: draftInvitations.length,
      unpaid_projects: unpaid.length,
      tasks_done: tasksDone,
      tasks_total: tasks.length,
    },
    upcoming: upcoming.slice(0, 6),
    leads: leads.slice(0, 5),
    attention: attention.slice(0, 5),
    package_mix: packageMix,
    financials,
    payments: {
      unpaid: unpaid.length,
      partial: projects.filter((p) => clientStatus(p) === "PARTIAL_DP").length,
      paid: projects.filter((p) => clientStatus(p) === "FULLY_PAID").length,
    },
  })
}
