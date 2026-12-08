import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { requireCoupleProfile } from "@/lib/portalAuth"
import { normalizeAttachments } from "@/lib/attachments"
import { notifyOrganization } from "@/lib/organizerNotifications"

export const dynamic = "force-dynamic"

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const auth = await requireCoupleProfile(req, id)
  if (!auth.ok) return auth.res

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }

  const taskId = String(body.task_id || "")
  const status = String(body.status || "")
  if (!taskId || !["todo", "done"].includes(status)) {
    return NextResponse.json({ error: "Task atau status tidak valid." }, { status: 400 })
  }

  const { data: task } = await supabaseAdmin
    .from("project_tasks")
    .select("id, title, status, requires_attachment, attachment_prompt, client_attachments, client_visible, client_can_complete")
    .eq("id", taskId)
    .eq("wedding_profile_id", id)
    .maybeSingle()

  if (!task || !task.client_visible || !task.client_can_complete) {
    return NextResponse.json({ error: "Task ini tidak dapat diubah dari portal." }, { status: 403 })
  }

  const attachments = normalizeAttachments(body.attachments)
  const existing = normalizeAttachments(task.client_attachments)
  if (status === "done" && task.requires_attachment && attachments.length + existing.length === 0) {
    return NextResponse.json(
      { error: task.attachment_prompt || "Lampiran wajib diunggah sebelum task ini diselesaikan." },
      { status: 400 },
    )
  }

  const note = body.note === undefined ? undefined : String(body.note || "").trim().slice(0, 1000)
  const patch: Record<string, unknown> = {
    status,
    completed_at: status === "done" ? new Date().toISOString() : null,
    client_completed_at: status === "done" ? new Date().toISOString() : null,
    completed_by: status === "done" ? "client" : null,
    updated_at: new Date().toISOString(),
  }
  if (note !== undefined) patch.client_note = note || null
  if (attachments.length > 0) patch.client_attachments = [...existing, ...attachments]

  const { data, error } = await supabaseAdmin
    .from("project_tasks")
    .update(patch)
    .eq("id", taskId)
    .eq("wedding_profile_id", id)
    .select("*")
    .single()

  if (error || !data) return NextResponse.json({ error: "Gagal memperbarui task." }, { status: 500 })

  if (status === "done" && auth.profile.organization_id) {
    await notifyOrganization({
      organizationId: auth.profile.organization_id,
      type: "client_task_done",
      title: "Klien menyelesaikan task",
      body: task.title,
      href: `/organizer/app/projects/${id}`,
      metadata: { task_id: taskId, has_attachments: (attachments.length + existing.length) > 0 },
    })
  }

  return NextResponse.json({ task: data })
}
