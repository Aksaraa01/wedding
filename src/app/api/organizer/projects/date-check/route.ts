import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { requireWoMember } from "@/lib/woAuth"
import { woStageLabel } from "@/lib/woStages"
import { getOrganizationStages } from "@/lib/woStagesServer"

export const dynamic = "force-dynamic"

type RawRow = {
  id: string
  bride_name: string | null
  groom_name: string | null
  wo_stage: string | null
  wo_progress: number | null
  payment_status: string | null
  wo_packages: { name: string } | { name: string }[] | null
}

/**
 * Projects already scheduled on one calendar date. The create form calls this
 * as soon as a date is picked so the organizer sees a clash before saving.
 */
export async function GET(req: Request) {
  const guard = await requireWoMember(req)
  if (!guard.ok) return guard.res

  const date = String(new URL(req.url).searchParams.get("date") || "").trim()
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "Tanggal tidak valid." }, { status: 400 })
  }

  const [{ data, error }, stages] = await Promise.all([
    supabaseAdmin
      .from("wedding_profiles")
      .select("id, bride_name, groom_name, wo_stage, wo_progress, payment_status, wo_packages (name)")
      .eq("organization_id", guard.member.organization_id)
      .eq("wo_archived", false)
      .eq("estimated_wedding_date", date),
    getOrganizationStages(guard.member.organization_id),
  ])

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const projects = ((data || []) as unknown as RawRow[]).map((row) => {
    const pkg = Array.isArray(row.wo_packages) ? row.wo_packages[0] : row.wo_packages
    const couple = `${row.bride_name || ""} & ${row.groom_name || ""}`.replace(/^ & | & $/g, "").trim()
    return {
      id: row.id,
      couple: couple || "Tanpa nama",
      package_name: pkg?.name || "Tanpa paket",
      stage_label: woStageLabel(row.wo_stage, stages),
      progress: Number(row.wo_progress) || 0,
      payment_status: row.payment_status || "UNPAID",
    }
  })

  return NextResponse.json({ date, projects })
}
