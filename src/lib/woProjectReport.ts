import { supabaseAdmin } from "@/lib/supabase"
import { getOrganizationStages } from "@/lib/woStagesServer"
import { woStageLabel } from "@/lib/woStages"
import {
  applyReportDateFilter,
  isValidDateInput,
  parseDateField,
  projectAmounts,
  summarizeProjects,
  type ProjectReportDateField,
  type ProjectReportRow,
} from "@/lib/projectReport"

export type ProjectReportFilters = {
  dateField: ProjectReportDateField
  from: string
  to: string
}

export function reportFiltersFromRequest(req: Request): ProjectReportFilters {
  const url = new URL(req.url)
  const from = String(url.searchParams.get("from") || "").trim()
  const to = String(url.searchParams.get("to") || "").trim()
  return {
    dateField: parseDateField(url.searchParams.get("date_field")),
    from: isValidDateInput(from) ? from : "",
    to: isValidDateInput(to) ? to : "",
  }
}

type RawProjectRow = {
  id: string
  bride_name: string | null
  groom_name: string | null
  slug: string
  created_at: string
  estimated_wedding_date: string | null
  wo_stage: string | null
  wo_progress: number | null
  wo_project_price: number | null
  total_project_cost: number | null
  dp_amount: number | null
  payment_status: string | null
  wo_packages: { name: string; price: number } | { name: string; price: number }[] | null
}

function toReportRow(project: RawProjectRow, stages: Awaited<ReturnType<typeof getOrganizationStages>>): ProjectReportRow {
  const pkg = Array.isArray(project.wo_packages) ? project.wo_packages[0] : project.wo_packages
  const total = Number(project.wo_project_price ?? project.total_project_cost ?? pkg?.price ?? 0)
  const amounts = projectAmounts(total, project.dp_amount, project.payment_status)
  return {
    id: project.id,
    couple: `${project.bride_name || ""} & ${project.groom_name || ""}`.replace(/^ & | & $/g, "").trim(),
    slug: project.slug,
    project_date: project.created_at,
    wedding_date: project.estimated_wedding_date || "",
    stage_label: woStageLabel(project.wo_stage, stages),
    progress: Number(project.wo_progress) || 0,
    package_name: pkg?.name || "Tanpa paket",
    total_amount: amounts.total,
    paid_amount: amounts.paid,
    remaining_amount: amounts.remaining,
    payment_status: project.payment_status || "UNPAID",
  }
}

export async function loadProjectReport(organizationId: string, filters: ProjectReportFilters) {
  let query = supabaseAdmin
    .from("wedding_profiles")
    .select(
      "id, bride_name, groom_name, slug, created_at, estimated_wedding_date, wo_stage, wo_progress, wo_project_price, total_project_cost, dp_amount, payment_status, wo_packages (name, price)",
    )
    .eq("organization_id", organizationId)
    .eq("wo_archived", false)
    .order("created_at", { ascending: false })
    .limit(5001)

  const [{ data, error }, stages] = await Promise.all([
    applyReportDateFilter(query, filters),
    getOrganizationStages(organizationId),
  ])
  if (error) throw new Error(error.message)
  const rows = ((data || []) as unknown as RawProjectRow[]).map((project) => toReportRow(project, stages))
  return { rows, stages, summary: summarizeProjects(rows) }
}
