import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { requireOpsEmployee } from "@/lib/ops-auth"
import {
  attachmentKind,
  canAssignTicket,
  canEditTicket,
  isTicketCategory,
  isTicketPriority,
  isTicketStatus,
  type TicketAttachmentInput,
} from "@/lib/opsTickets"

const TICKET_SELECT = `
  id, number, title, description, status, priority, category,
  created_by, assigned_to, wedding_profile_id, due_date, closed_at,
  created_at, updated_at,
  creator:employees!ops_tickets_created_by_fkey (id, name, role),
  assignee:employees!ops_tickets_assigned_to_fkey (id, name, role),
  wedding_profiles (id, bride_name, groom_name, event_type, slug)
`

function one<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null
  return value ?? null
}

function normalizeTicket(row: Record<string, any>) {
  return {
    ...row,
    creator: one(row.creator),
    assignee: one(row.assignee),
    wedding_profile: one(row.wedding_profiles),
    wedding_profiles: undefined,
  }
}

async function loadTicket(id: string) {
  const { data, error } = await supabaseAdmin
    .from("ops_tickets")
    .select(TICKET_SELECT)
    .eq("id", id)
    .maybeSingle()
  if (error || !data) return null
  return normalizeTicket(data)
}

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireOpsEmployee(req)
  if (!auth.ok) return auth.res

  try {
    const { id } = await params
    const ticket = await loadTicket(id)
    if (!ticket) return NextResponse.json({ error: "Tiket tidak ditemukan." }, { status: 404 })

    const [{ data: comments }, { data: attachments }, { data: events }] = await Promise.all([
      supabaseAdmin
        .from("ops_ticket_comments")
        .select("id, ticket_id, author_id, body, created_at, author:employees!ops_ticket_comments_author_fkey (id, name, role)")
        .eq("ticket_id", id)
        .order("created_at", { ascending: true }),
      supabaseAdmin
        .from("ops_ticket_attachments")
        .select("id, ticket_id, comment_id, uploaded_by, url, name, mime, size, kind, created_at")
        .eq("ticket_id", id)
        .order("created_at", { ascending: true }),
      supabaseAdmin
        .from("ops_ticket_events")
        .select("id, kind, from_value, to_value, created_at, actor:employees!ops_ticket_events_actor_fkey (id, name)")
        .eq("ticket_id", id)
        .order("created_at", { ascending: true }),
    ])

    return NextResponse.json({
      ticket,
      comments: (comments || []).map((c) => ({ ...c, author: one(c.author) })),
      attachments: attachments || [],
      events: (events || []).map((e) => ({ ...e, actor: one(e.actor) })),
      me: auth.employee,
    })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireOpsEmployee(req)
  if (!auth.ok) return auth.res

  try {
    const { id } = await params
    const { data: current } = await supabaseAdmin
      .from("ops_tickets")
      .select("id, number, title, status, priority, category, created_by, assigned_to, due_date, closed_at")
      .eq("id", id)
      .maybeSingle()

    if (!current) return NextResponse.json({ error: "Tiket tidak ditemukan." }, { status: 404 })

    const me = { id: auth.employee.id, role: auth.employee.role }
    const body = await req.json().catch(() => ({}))

    // Everyone may self-claim an unassigned ticket even when they are neither
    // its creator nor its assignee — that single change is enough to edit it
    // afterwards (canEditTicket sees them as the assignee).
    const bodyKeys = Object.keys(body || {})
    const claimOnly =
      bodyKeys.length > 0 &&
      bodyKeys.every((key) => key === "assigned_to") &&
      typeof body.assigned_to !== "undefined" &&
      canAssignTicket(current as any, me, body.assigned_to ? String(body.assigned_to) : null)

    if (!canEditTicket(current as any, me) && !claimOnly) {
      return NextResponse.json({ error: "Anda tidak punya akses untuk mengubah tiket ini." }, { status: 403 })
    }
    const update: Record<string, unknown> = {}
    const events: Array<{ kind: string; from_value: string | null; to_value: string | null }> = []

    if (typeof body.title === "string") {
      const title = body.title.trim()
      if (!title) return NextResponse.json({ error: "Judul tiket wajib diisi." }, { status: 400 })
      if (title.length > 200) return NextResponse.json({ error: "Judul maksimal 200 karakter." }, { status: 400 })
      if (title !== current.title) update.title = title
    }

    if (typeof body.description === "string" || body.description === null) {
      update.description = body.description ? String(body.description).slice(0, 5000) : null
    }

    if (isTicketStatus(body.status) && body.status !== current.status) {
      update.status = body.status
      update.closed_at = body.status === "done" || body.status === "cancelled" ? new Date().toISOString() : null
      events.push({ kind: "status", from_value: current.status, to_value: body.status })
    }

    if (isTicketPriority(body.priority) && body.priority !== current.priority) {
      update.priority = body.priority
      events.push({ kind: "priority", from_value: current.priority, to_value: body.priority })
    }

    if (isTicketCategory(body.category) && body.category !== current.category) {
      update.category = body.category
      events.push({ kind: "edited", from_value: "kategori", to_value: body.category })
    }

    if (typeof body.due_date !== "undefined") {
      const dueDate = body.due_date ? String(body.due_date) : null
      if (dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
        return NextResponse.json({ error: "Format tenggat tidak valid." }, { status: 400 })
      }
      if ((current.due_date || null) !== dueDate) {
        update.due_date = dueDate
        events.push({ kind: "edited", from_value: "tenggat", to_value: dueDate })
      }
    }

    if (typeof body.assigned_to !== "undefined") {
      const assignedTo = body.assigned_to ? String(body.assigned_to) : null
      if (assignedTo !== current.assigned_to) {
        if (!canAssignTicket(current as any, me, assignedTo)) {
          return NextResponse.json(
            { error: "Hanya admin yang bisa menugaskan tiket ke petugas lain." },
            { status: 403 },
          )
        }
        if (assignedTo) {
          const { data: emp } = await supabaseAdmin
            .from("employees")
            .select("id")
            .eq("id", assignedTo)
            .eq("is_active", true)
            .maybeSingle()
          if (!emp) return NextResponse.json({ error: "Petugas tidak ditemukan." }, { status: 400 })
        }

        const names = await Promise.all(
          [current.assigned_to, assignedTo].map(async (employeeId) => {
            if (!employeeId) return null
            const { data } = await supabaseAdmin
              .from("employees")
              .select("name")
              .eq("id", employeeId)
              .maybeSingle()
            return data?.name || employeeId
          }),
        )

        update.assigned_to = assignedTo
        events.push({ kind: "assignee", from_value: names[0], to_value: names[1] })
      }
    }

    if (Object.keys(update).length > 0) {
      update.updated_at = new Date().toISOString()
      const { error } = await supabaseAdmin.from("ops_tickets").update(update).eq("id", id)
      if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    }

    if (events.length > 0) {
      await supabaseAdmin.from("ops_ticket_events").insert(
        events.map((e) => ({ ticket_id: id, actor_id: auth.employee.id, ...e })),
      )
    }

    const attachments = Array.isArray(body.attachments) ? body.attachments.slice(0, 10) : []
    if (attachments.length > 0) {
      const rows = attachments
        .map((raw: TicketAttachmentInput) => {
          const url = String(raw?.url || "").trim()
          if (!url || !/^https?:\/\//i.test(url)) return null
          const mime = String(raw?.mime || "")
          return {
            ticket_id: id,
            uploaded_by: auth.employee.id,
            url,
            name: String(raw?.name || "Lampiran").slice(0, 200),
            mime: mime.slice(0, 120),
            size: Math.max(0, Math.min(Number(raw?.size) || 0, 100 * 1024 * 1024)),
            kind: raw?.kind === "image" || raw?.kind === "document" ? raw.kind : attachmentKind(mime),
          }
        })
        .filter(Boolean)
      if (rows.length > 0) {
        await supabaseAdmin.from("ops_ticket_attachments").insert(rows)
        await supabaseAdmin.from("ops_ticket_events").insert({
          ticket_id: id,
          actor_id: auth.employee.id,
          kind: "attachment",
          to_value: String(rows.length),
        })
      }
    }

    const ticket = await loadTicket(id)
    return NextResponse.json({ ticket })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireOpsEmployee(req, { allowedRoles: ["admin"] })
  if (!auth.ok) return auth.res

  try {
    const { id } = await params
    const { error } = await supabaseAdmin.from("ops_tickets").delete().eq("id", id)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ success: true })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
