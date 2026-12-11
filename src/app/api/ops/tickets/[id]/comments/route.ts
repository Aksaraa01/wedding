import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { requireOpsEmployee } from "@/lib/ops-auth"
import { attachmentKind, type TicketAttachmentInput } from "@/lib/opsTickets"

function one<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null
  return value ?? null
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireOpsEmployee(req)
  if (!auth.ok) return auth.res

  try {
    const { id } = await params
    const body = await req.json().catch(() => ({}))
    const text = String(body.body || "").trim()
    const attachments = Array.isArray(body.attachments) ? body.attachments.slice(0, 6) : []

    if (!text && attachments.length === 0) {
      return NextResponse.json({ error: "Komentar tidak boleh kosong." }, { status: 400 })
    }

    const { data: ticket } = await supabaseAdmin
      .from("ops_tickets")
      .select("id")
      .eq("id", id)
      .maybeSingle()
    if (!ticket) return NextResponse.json({ error: "Tiket tidak ditemukan." }, { status: 404 })

    const { data: comment, error } = await supabaseAdmin
      .from("ops_ticket_comments")
      .insert({
        ticket_id: id,
        author_id: auth.employee.id,
        body: text.slice(0, 5000),
      })
      .select("id, ticket_id, author_id, body, created_at, author:employees!ops_ticket_comments_author_fkey (id, name, role)")
      .single()

    if (error || !comment) {
      return NextResponse.json({ error: error?.message || "Komentar gagal disimpan." }, { status: 500 })
    }

    const rows = attachments
      .map((raw: TicketAttachmentInput) => {
        const url = String(raw?.url || "").trim()
        if (!url || !/^https?:\/\//i.test(url)) return null
        const mime = String(raw?.mime || "")
        return {
          ticket_id: id,
          comment_id: comment.id,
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
    }

    await supabaseAdmin.from("ops_ticket_events").insert({
      ticket_id: id,
      actor_id: auth.employee.id,
      kind: "comment",
    })

    return NextResponse.json({
      comment: { ...comment, author: one(comment.author) },
      attachments: rows,
    })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
