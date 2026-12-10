import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { requireWoMember } from "@/lib/woAuth"
import { woStageLabel } from "@/lib/woStages"
import { getOrganizationStages } from "@/lib/woStagesServer"
import { projectAmounts } from "@/lib/projectReport"

export const dynamic = "force-dynamic"

type RawProject = {
  id: string
  bride_name: string | null
  groom_name: string | null
  slug: string
  estimated_wedding_date: string | null
  wo_stage: string | null
  wo_progress: number | null
  wo_project_price: number | null
  total_project_cost: number | null
  dp_amount: number | null
  payment_status: string | null
  wo_packages: { name: string; price: number } | { name: string; price: number }[] | null
}

function parseMonth(value: string | null): { year: number; month: number } {
  const match = String(value || "").match(/^(\d{4})-(\d{2})$/)
  if (match) {
    const year = Number(match[1])
    const month = Number(match[2])
    if (month >= 1 && month <= 12) return { year, month }
  }
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Jakarta" }))
  return { year: now.getFullYear(), month: now.getMonth() + 1 }
}

/** YYYY-MM-DD for the first and last day of a month, as WIB calendar dates. */
function monthRange(year: number, month: number): { start: string; end: string } {
  const pad = (n: number) => String(n).padStart(2, "0")
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate()
  return { start: `${year}-${pad(month)}-01`, end: `${year}-${pad(month)}-${pad(lastDay)}` }
}

function todayWib(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date())
}

export async function GET(req: Request) {
  const guard = await requireWoMember(req)
  if (!guard.ok) return guard.res

  const url = new URL(req.url)
  const { year, month } = parseMonth(url.searchParams.get("month"))
  const range = monthRange(year, month)

  const [{ data, error }, stages] = await Promise.all([
    supabaseAdmin
      .from("wedding_profiles")
      .select(
        "id, bride_name, groom_name, slug, estimated_wedding_date, wo_stage, wo_progress, wo_project_price, total_project_cost, dp_amount, payment_status, wo_packages (name, price)",
      )
      .eq("organization_id", guard.member.organization_id)
      .eq("wo_archived", false)
      .gte("estimated_wedding_date", range.start)
      .lte("estimated_wedding_date", range.end)
      .order("estimated_wedding_date", { ascending: true }),
    getOrganizationStages(guard.member.organization_id),
  ])

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const days: Record<string, ReturnType<typeof toDayProject>[]> = {}
  for (const project of (data || []) as unknown as RawProject[]) {
    if (!project.estimated_wedding_date) continue
    const key = project.estimated_wedding_date.slice(0, 10)
    days[key] = days[key] || []
    days[key].push(toDayProject(project, stages))
  }

  const projects = Object.values(days).flat()

  return NextResponse.json({
    month: `${year}-${String(month).padStart(2, "0")}`,
    today: todayWib(),
    days,
    summary: {
      projects: projects.length,
      unpaid: projects.filter((p) => p.payment_status !== "FULLY_PAID").length,
      days: Object.keys(days).length,
    },
  })
}

function toDayProject(project: RawProject, stages: Awaited<ReturnType<typeof getOrganizationStages>>) {
  const pkg = Array.isArray(project.wo_packages) ? project.wo_packages[0] : project.wo_packages
  const total = Number(project.wo_project_price ?? project.total_project_cost ?? pkg?.price ?? 0)
  const amounts = projectAmounts(total, project.dp_amount, project.payment_status)
  const couple = `${project.bride_name || ""} & ${project.groom_name || ""}`.replace(/^ & | & $/g, "").trim()
  return {
    id: project.id,
    couple: couple || "Tanpa nama",
    slug: project.slug,
    date: (project.estimated_wedding_date || "").slice(0, 10),
    stage_label: woStageLabel(project.wo_stage, stages),
    progress: Number(project.wo_progress) || 0,
    payment_status: project.payment_status || "UNPAID",
    package_name: pkg?.name || "Tanpa paket",
    total_amount: amounts.total,
    paid_amount: amounts.paid,
    remaining_amount: amounts.remaining,
  }
}
