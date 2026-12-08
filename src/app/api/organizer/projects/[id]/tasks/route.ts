import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { canEditProjects, requireWoProject } from "@/lib/woAuth"
import { notifyOrganization } from "@/lib/organizerNotifications"
import { notifyClient } from "@/lib/clientNotifications"

export const dynamic = "force-dynamic"

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const guard = await requireWoProject(req, id)
  if (!guard.ok) return guard.res

  const { data, error } = await supabaseAdmin
    .from("project_tasks")
    .select("id, title, notes, due_date, status, client_visible, client_can_complete, requires_attachment, attachment_prompt, client_completed_at, client_note, client_attachments, completed_by, sort_order, assignee_member_id, completed_at, created_at")
    .eq("wedding_profile_id", id)
    .eq("organization_id", guard.member.organization_id)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ tasks: data || [] })
}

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
  if (!title) return NextResponse.json({ error: "Judul task wajib diisi." }, { status: 400 })

  const { data, error } = await supabaseAdmin
    .from("project_tasks")
    .insert({
      organization_id: guard.member.organization_id,
      wedding_profile_id: id,
      title,
      notes: String(body.notes || "").trim() || null,
      due_date: body.due_date ? String(body.due_date) : null,
      assignee_member_id: body.assignee_member_id ? String(body.assignee_member_id) : null,
      client_visible: body.client_visible === true,
      client_can_complete: body.client_can_complete !== false,
      requires_attachment: body.requires_attachment === true,
      attachment_prompt: String(body.attachment_prompt || "").trim().slice(0, 300) || null,
      client_attachments: [],
      sort_order: Number(body.sort_order) || 0,
    })
    .select("*")
    .single()

  if (error || !data) {
    return NextResponse.json({ error: error?.message || "Gagal membuat task." }, { status: 500 })
  }

  if (data.assignee_member_id) {
    await notifyOrganization({
      organizationId: guard.member.organization_id,
      memberIds: [data.assignee_member_id],
      type: "task_assigned",
      title: "Task baru ditugaskan",
      body: data.title,
      href: `/organizer/app/projects/${id}`,
      metadata: { task_id: data.id },
    })
  }

  if (data.client_visible) {
    await notifyClient({
      organizationId: guard.member.organization_id,
      profileId: id,
      type: "task",
      title: "Task baru untuk Anda",
      body: data.requires_attachment && data.attachment_prompt ? `${data.title} · ${data.attachment_prompt}` : data.title,
      href: "#tasks",
      metadata: { task_id: data.id, requires_attachment: data.requires_attachment },
    })
  }

  return NextResponse.json({ task: data })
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

  const taskId = String(body.task_id || "")
  if (!taskId) return NextResponse.json({ error: "Task tidak valid." }, { status: 400 })

  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() }
  if (body.title !== undefined) patch.title = String(body.title).trim().slice(0, 200)
  if (body.notes !== undefined) patch.notes = String(body.notes).trim() || null
  if (body.due_date !== undefined) patch.due_date = body.due_date ? String(body.due_date) : null
  if (body.client_visible !== undefined) patch.client_visible = body.client_visible === true
  if (body.client_can_complete !== undefined) patch.client_can_complete = body.client_can_complete !== false
  if (body.requires_attachment !== undefined) patch.requires_attachment = body.requires_attachment === true
  if (body.attachment_prompt !== undefined) patch.attachment_prompt = String(body.attachment_prompt || "").trim().slice(0, 300) || null
  if (body.status !== undefined) {
    const status = String(body.status)
    if (!["todo", "doing", "done"].includes(status)) {
      return NextResponse.json({ error: "Status task tidak valid." }, { status: 400 })
    }
    patch.status = status
    patch.completed_at = status === "done" ? new Date().toISOString() : null
  }

  const { data, error } = await supabaseAdmin
    .from("project_tasks")
    .update(patch)
    .eq("id", taskId)
    .eq("wedding_profile_id", id)
    .eq("organization_id", guard.member.organization_id)
    .select("*")
    .single()

  if (error || !data) {
    return NextResponse.json({ error: error?.message || "Gagal memperbarui task." }, { status: 500 })
  }

  const clientRelevant =
    body.title !== undefined ||
    body.due_date !== undefined ||
    body.status !== undefined ||
    body.requires_attachment !== undefined ||
    body.attachment_prompt !== undefined

  if (data.client_visible && clientRelevant) {
    await notifyClient({
      organizationId: guard.member.organization_id,
      profileId: id,
      type: "task",
      title: data.status === "done" ? "Task diselesaikan organizer" : "Task Anda diperbarui",
      body: data.due_date ? `${data.title} · jatuh tempo ${data.due_date}` : data.title,
      href: "#tasks",
      metadata: { task_id: data.id, status: data.status },
    })
  }

  return NextResponse.json({ task: data })
}
