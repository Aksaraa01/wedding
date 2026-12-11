import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { requireOpsEmployee } from "@/lib/ops-auth"
import { checkRateLimit, rateLimited } from "@/lib/rateLimit"
import {
  TICKET_CATEGORY_META,
  TICKET_PRIORITY_META,
  attachmentKind,
  canAssignAnyone,
  isTicketCategory,
  isTicketPriority,
  isTicketStatus,
  ticketCode,
  type TicketAttachmentInput,
} from "@/lib/opsTickets"
import { notifyInternalTicketGroup } from "@/lib/notifyGroup"

// Columns the board needs. The two employee joins must be hinted by FK name
// because ops_tickets points at employees twice (creator + assignee).
const TICKET_SELECT = `
  id, number, title, description, status, priority, category,
  created_by, assigned_to, wedding_profile_id, due_date, closed_at,
  created_at, updated_at,
  creator:employees!ops_tickets_created_by_fkey (id, name, role),
  assignee:employees!ops_tickets_assigned_to_fkey (id, name, role),
  wedding_profiles (bride_name, groom_name, event_type, slug),
  ops_ticket_comments (count),
  ops_ticket_attachments (count)
`

function sanitizeSearch(value: string): string {
  // PostgREST `or` / `ilike` treat these as syntax or wildcards.
  return value.replace(/[%,()*\\]/g, " ").trim().slice(0, 80)
}

function one<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null
  return value ?? null
}

function countOf(value: unknown): number {
  const row = one(value as { count?: number }[] | { count?: number } | null)
  return Number(row?.count) || 0
}

function normalizeTicket(row: Record<string, any>) {
  return {
    ...row,
    creator: one(row.creator),
    assignee: one(row.assignee),
    wedding_profile: one(row.wedding_profiles),
    comment_count: countOf(row.ops_ticket_comments),
    attachment_count: countOf(row.ops_ticket_attachments),
    ops_ticket_comments: undefined,
    ops_ticket_attachments: undefined,
    wedding_profiles: undefined,
  }
}

export async function GET(req: Request) {
  const auth = await requireOpsEmployee(req)
  if (!auth.ok) return auth.res

  try {
    const { searchParams } = new URL(req.url)
    const q = sanitizeSearch(searchParams.get("q") || "")
    const status = searchParams.get("status") || ""
    const assigned = searchParams.get("assigned_to") || ""
    const createdBy = searchParams.get("created_by") || ""
    const category = searchParams.get("category") || ""
    const priority = searchParams.get("priority") || ""

    let query = supabaseAdmin.from("ops_tickets").select(TICKET_SELECT)

    if (status && isTicketStatus(status)) query = query.eq("status", status)
    if (category && isTicketCategory(category)) query = query.eq("category", category)
    if (priority && isTicketPriority(priority)) query = query.eq("priority", priority)

    if (assigned === "me") query = query.eq("assigned_to", auth.employee.id)
    else if (assigned === "none" || assigned === "unassigned") query = query.is("assigned_to", null)
    else if (assigned && assigned !== "all") query = query.eq("assigned_to", assigned)

    if (createdBy === "me") query = query.eq("created_by", auth.employee.id)
    else if (createdBy && createdBy !== "all") query = query.eq("created_by", createdBy)

    if (q) {
      const digits = q.replace(/\D/g, "")
      const clauses = [`title.ilike.%${q}%`, `description.ilike.%${q}%`]
      if (digits) clauses.push(`number.eq.${Number(digits)}`)
      query = query.or(clauses.join(","))
    }

    const { data, error } = await query.order("updated_at", { ascending: false }).limit(500)
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    const { data: employees } = await supabaseAdmin
      .from("employees")
      .select("id, name, role")
      .eq("is_active", true)
      .order("name", { ascending: true })

    return NextResponse.json({
      tickets: (data || []).map(normalizeTicket),
      employees: employees || [],
      me: auth.employee,
    })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function POST(req: Request) {
  const auth = await requireOpsEmployee(req)
  if (!auth.ok) return auth.res

  const rl = checkRateLimit(`ops-ticket-create:${auth.employee.id}`, 30, 60 * 60_000)
  if (!rl.ok) return rateLimited(rl.retryAfterMs!)

  try {
    const body = await req.json().catch(() => ({}))
    const title = String(body.title || "").trim()
    if (!title) {
      return NextResponse.json({ error: "Judul tiket wajib diisi." }, { status: 400 })
    }
    if (title.length > 200) {
      return NextResponse.json({ error: "Judul maksimal 200 karakter." }, { status: 400 })
    }

    const description = body.description ? String(body.description).slice(0, 5000) : null
    const status = isTicketStatus(body.status) ? body.status : "backlog"
    const priority = isTicketPriority(body.priority) ? body.priority : "normal"
    const category = isTicketCategory(body.category) ? body.category : "other"
    const assignedTo = body.assigned_to ? String(body.assigned_to) : null
    const profileId = body.wedding_profile_id ? String(body.wedding_profile_id) : null
    const dueDate = body.due_date ? String(body.due_date) : null

    if (dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
      return NextResponse.json({ error: "Format tenggat tidak valid." }, { status: 400 })
    }

    if (assignedTo) {
      if (!canAssignAnyone(auth.employee.role) && assignedTo !== auth.employee.id) {
        return NextResponse.json(
          { error: "Anda tidak bisa menugaskan tiket ini ke petugas lain." },
          { status: 403 },
        )
      }
      const { data: emp } = await supabaseAdmin
        .from("employees")
        .select("id")
        .eq("id", assignedTo)
        .eq("is_active", true)
        .maybeSingle()
      if (!emp) return NextResponse.json({ error: "Petugas tidak ditemukan." }, { status: 400 })
    }

    let profile: { bride_name: string | null; groom_name: string | null; event_type?: string | null } | null = null
    if (profileId) {
      const { data } = await supabaseAdmin
        .from("wedding_profiles")
        .select("bride_name, groom_name, event_type")
        .eq("id", profileId)
        .maybeSingle()
      if (!data) return NextResponse.json({ error: "Profil couple tidak ditemukan." }, { status: 400 })
      profile = data
    }

    const { data: ticket, error } = await supabaseAdmin
      .from("ops_tickets")
      .insert({
        title,
        description,
        status,
        priority,
        category,
        created_by: auth.employee.id,
        assigned_to: assignedTo,
        wedding_profile_id: profileId,
        due_date: dueDate,
        closed_at: status === "done" || status === "cancelled" ? new Date().toISOString() : null,
      })
      .select("id, number, title, description, status, priority, category, created_by, assigned_to, wedding_profile_id, due_date, created_at")
      .single()

    if (error || !ticket) {
      return NextResponse.json({ error: error?.message || "Tiket gagal dibuat." }, { status: 500 })
    }

    await supabaseAdmin.from("ops_ticket_events").insert({
      ticket_id: ticket.id,
      actor_id: auth.employee.id,
      kind: "created",
    })

    const attachments = Array.isArray(body.attachments) ? body.attachments.slice(0, 10) : []
    if (attachments.length > 0) {
      const rows = attachments
        .map((raw: TicketAttachmentInput) => {
          const url = String(raw?.url || "").trim()
          if (!url || !/^https?:\/\//i.test(url)) return null
          const mime = String(raw?.mime || "")
          return {
            ticket_id: ticket.id,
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
          ticket_id: ticket.id,
          actor_id: auth.employee.id,
          kind: "attachment",
          to_value: String(rows.length),
        })
      }
    }

    // One WA message per ticket, at creation only (never on assignment).
    try {
      let assignedName: string | null = null
      if (assignedTo) {
        const { data: assignee } = await supabaseAdmin
          .from("employees")
          .select("name")
          .eq("id", assignedTo)
          .maybeSingle()
        assignedName = assignee?.name || null
      }
      const couple = profile
        ? [profile.groom_name, profile.bride_name].filter(Boolean).join(" & ")
        : null
      notifyInternalTicketGroup({
        ticket_id: ticket.id,
        number: ticket.number,
        title: ticket.title,
        description: ticket.description,
        category: ticket.category,
        category_label: TICKET_CATEGORY_META[ticket.category as keyof typeof TICKET_CATEGORY_META]?.label || ticket.category,
        priority: ticket.priority,
        priority_label: TICKET_PRIORITY_META[ticket.priority as keyof typeof TICKET_PRIORITY_META]?.label || ticket.priority,
        created_by_name: auth.employee.name || auth.employee.id,
        created_by_role: auth.employee.role,
        assigned_to_name: assignedName,
        couple,
      }).catch((e) => console.error("[ops-ticket-notify] failed", e))
    } catch (e) {
      console.error("[ops-ticket-notify] failed", e)
    }

    return NextResponse.json({ ticket: { ...ticket, code: ticketCode(ticket.number) } })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
