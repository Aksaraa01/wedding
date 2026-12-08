import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { canEditProjects, requireWoProject } from "@/lib/woAuth"
import { isWoStageCode, woStageProgress } from "@/lib/woStages"
import { getOrganizationStages } from "@/lib/woStagesServer"
import { normalizeAttachments } from "@/lib/attachments"
import { notifyOrganization } from "@/lib/organizerNotifications"
import { notifyClient } from "@/lib/clientNotifications"

export async function POST(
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

  const title = String(body.title || "").trim().slice(0, 200)
  if (!title) return NextResponse.json({ error: "Judul update wajib diisi." }, { status: 400 })

  const visibility = body.visibility === "internal" ? "internal" : "client"
  const stages = await getOrganizationStages(guard.member.organization_id)
  const stage = body.stage_code !== undefined ? String(body.stage_code) : null
  if (stage && !isWoStageCode(stage, stages)) {
    return NextResponse.json({ error: "Tahap tidak valid." }, { status: 400 })
  }
  const progress =
    body.progress !== undefined
      ? Math.max(0, Math.min(100, Number(body.progress) || 0))
      : stage
        ? woStageProgress(stage, stages)
        : null
  const attachments = normalizeAttachments(body.attachments)

  const { data, error } = await supabaseAdmin
    .from("project_updates")
    .insert({
      organization_id: guard.member.organization_id,
      wedding_profile_id: id,
      stage_code: stage,
      title,
      body: String(body.body || "").trim() || null,
      progress,
      visibility,
      attachments,
      created_by: guard.member.id,
    })
    .select("*")
    .single()

  if (error || !data) {
    return NextResponse.json({ error: error?.message || "Gagal menyimpan update." }, { status: 500 })
  }

  if (stage) {
    await supabaseAdmin
      .from("wedding_profiles")
      .update({
        wo_stage: stage,
        wo_progress: progress ?? woStageProgress(stage, stages),
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("organization_id", guard.member.organization_id)
  }

  await notifyOrganization({
    organizationId: guard.member.organization_id,
    excludeMemberId: guard.member.id,
    type: "project_update",
    title: "Update proyek baru",
    body: title,
    href: `/organizer/app/projects/${id}`,
    metadata: { visibility },
  })

  if (visibility === "client") {
    const hasAttachments = attachments.length > 0
    await notifyClient({
      organizationId: guard.member.organization_id,
      profileId: id,
      type: "update",
      title,
      body: String(body.body || "").trim() || (hasAttachments ? "Ada lampiran baru dari organizer." : undefined),
      href: "#updates",
      metadata: { attachments: attachments.length },
    })
  }

  return NextResponse.json({ update: data })
}
