"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  TICKET_CATEGORY_META,
  TICKET_COLUMNS,
  TICKET_PRIORITIES,
  TICKET_PRIORITY_META,
  TICKET_STATUS_LABELS,
  canAssignAnyone,
  canEditTicket,
  eventLabel,
  formatTicketDate,
  formatTicketDateTime,
  initials,
  isOverdue,
  relativeTime,
  ticketCode,
} from "@/lib/opsTickets"
import type { Ticket, TicketAttachment, TicketDetailData, TicketEmployee } from "./types"
import { uploadTicketAttachment } from "./upload"

type Tab = "comments" | "activity"

export default function TicketDetail({
  ticketId,
  me,
  employees,
  onClose,
  onChanged,
  onEdit,
  onDeleted,
}: {
  ticketId: string
  me: TicketEmployee
  employees: TicketEmployee[]
  onClose: () => void
  onChanged: (ticket?: Ticket) => void
  onEdit: (ticket: Ticket) => void
  onDeleted: () => void
}) {
  const [data, setData] = useState<TicketDetailData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [tab, setTab] = useState<Tab>("comments")
  const [comment, setComment] = useState("")
  const [pending, setPending] = useState<TicketAttachment[]>([])
  const [uploading, setUploading] = useState(false)
  const [sending, setSending] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/ops/tickets/${ticketId}`)
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json?.error || "Tiket gagal dimuat.")
      setData(json as TicketDetailData)
      setError("")
    } catch (e) {
      setError(e instanceof Error ? e.message : "Tiket gagal dimuat.")
    } finally {
      setLoading(false)
    }
  }, [ticketId])

  useEffect(() => {
    setLoading(true)
    load()
  }, [load])

  const ticket = data?.ticket || null
  const editable = ticket ? canEditTicket(ticket, me) : false
  const canDelete = me.role === "admin"
  const canAssign = canAssignAnyone(me.role)
  const assignable = canAssign ? employees : employees.filter((e) => e.id === me.id)

  const ticketAttachments = useMemo(
    () => (data?.attachments || []).filter((a) => !a.comment_id),
    [data?.attachments],
  )

  const attachmentsForComment = useCallback(
    (commentId: string) => (data?.attachments || []).filter((a) => a.comment_id === commentId),
    [data?.attachments],
  )

  const patch = async (payload: Record<string, unknown>) => {
    if (!ticket) return
    setBusy(true)
    setError("")
    try {
      const res = await fetch(`/api/ops/tickets/${ticket.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json?.error || "Perubahan gagal disimpan.")
      setData((prev) => (prev ? { ...prev, ticket: json.ticket as Ticket } : prev))
      onChanged(json.ticket as Ticket)
      load()
    } catch (e) {
      setError(e instanceof Error ? e.message : "Perubahan gagal disimpan.")
    } finally {
      setBusy(false)
    }
  }

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    setUploading(true)
    setError("")
    try {
      const uploaded: TicketAttachment[] = []
      for (const file of Array.from(files).slice(0, 5)) {
        uploaded.push(await uploadTicketAttachment(file))
      }
      setPending((prev) => [...prev, ...uploaded].slice(0, 6))
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload gagal.")
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ""
    }
  }

  const sendComment = async () => {
    if (!ticket) return
    if (!comment.trim() && pending.length === 0) return
    setSending(true)
    setError("")
    try {
      const res = await fetch(`/api/ops/tickets/${ticket.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          body: comment,
          attachments: pending.map((a) => ({
            url: a.url,
            name: a.name,
            mime: a.mime,
            size: a.size,
            kind: a.kind,
          })),
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json?.error || "Komentar gagal dikirim.")
      setComment("")
      setPending([])
      await load()
      onChanged()
    } catch (e) {
      setError(e instanceof Error ? e.message : "Komentar gagal dikirim.")
    } finally {
      setSending(false)
    }
  }

  const removeTicket = async () => {
    if (!ticket) return
    if (!confirmDelete) {
      setConfirmDelete(true)
      return
    }
    setBusy(true)
    try {
      const res = await fetch(`/api/ops/tickets/${ticket.id}`, { method: "DELETE" })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json?.error || "Tiket gagal dihapus.")
      onDeleted()
    } catch (e) {
      setError(e instanceof Error ? e.message : "Tiket gagal dihapus.")
      setConfirmDelete(false)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[70] flex flex-col bg-white md:inset-y-20 md:left-auto md:right-0 md:w-[480px] md:border-l md:border-outline-variant">
      <div className="flex items-center justify-between gap-2 border-b border-outline-variant bg-surface-container-low px-3 py-2.5 md:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail"
            className="flex h-9 w-9 shrink-0 items-center justify-center border border-outline-variant bg-white hover:bg-surface-container-high"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          </button>
          <div className="min-w-0">
            <p className="font-label-md text-[10px] uppercase tracking-widest text-on-surface-variant">
              {ticket ? ticketCode(ticket.number) : "Tiket"}
              {ticket ? ` • ${relativeTime(ticket.updated_at)}` : ""}
            </p>
            <p className="truncate font-body-md text-[13px] font-semibold">
              {ticket ? TICKET_STATUS_LABELS[ticket.status] : "Memuat…"}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {ticket && editable && (
            <button
              type="button"
              onClick={() => onEdit(ticket)}
              className="flex h-9 items-center gap-1 border border-outline-variant bg-white px-2.5 text-[10px] font-bold uppercase tracking-wider hover:bg-surface-container-high"
            >
              <span className="material-symbols-outlined text-[15px]">edit</span>
              Edit
            </button>
          )}
          {ticket && canDelete && (
            <button
              type="button"
              onClick={removeTicket}
              disabled={busy}
              className={`flex h-9 items-center gap-1 border px-2.5 text-[10px] font-bold uppercase tracking-wider disabled:opacity-50 ${
                confirmDelete
                  ? "border-red-500 bg-red-600 text-white"
                  : "border-outline-variant bg-white text-red-600 hover:bg-red-50"
              }`}
            >
              <span className="material-symbols-outlined text-[15px]">delete</span>
              {confirmDelete ? "Yakin?" : "Hapus"}
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex h-40 items-center justify-center">
            <span className="material-symbols-outlined animate-spin text-3xl text-primary">sync</span>
          </div>
        ) : !ticket ? (
          <p className="p-6 text-sm text-on-surface-variant">{error || "Tiket tidak ditemukan."}</p>
        ) : (
          <div className="space-y-5 p-4 pb-6">
            <div>
              <h1 className="font-display-lg text-xl leading-tight">{ticket.title}</h1>
              <p className="mt-1 text-[11px] text-on-surface-variant">
                Dibuat oleh <span className="font-semibold">{ticket.creator?.name || "—"}</span> •{" "}
                {formatTicketDateTime(ticket.created_at)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className={`inline-flex items-center gap-1 border px-2 py-1 text-[10px] font-bold uppercase tracking-wider ${TICKET_CATEGORY_META[ticket.category].chip}`}>
                {TICKET_CATEGORY_META[ticket.category].label}
              </span>
              <span className={`inline-flex items-center gap-1 border px-2 py-1 text-[10px] font-bold uppercase tracking-wider ${TICKET_PRIORITY_META[ticket.priority].chip}`}>
                <span className="material-symbols-outlined text-[13px]">{TICKET_PRIORITY_META[ticket.priority].icon}</span>
                {TICKET_PRIORITY_META[ticket.priority].label}
              </span>
              {ticket.due_date && (
                <span
                  className={`inline-flex items-center gap-1 border px-2 py-1 text-[10px] font-bold uppercase tracking-wider ${
                    isOverdue(ticket.due_date, ticket.status)
                      ? "border-red-300 bg-red-50 text-red-700"
                      : "border-outline-variant bg-white text-on-surface-variant"
                  }`}
                >
                  <span className="material-symbols-outlined text-[13px]">calendar_month</span>
                  {formatTicketDate(ticket.due_date)}
                </span>
              )}
              {ticket.wedding_profile && (
                <span className="inline-flex max-w-full items-center gap-1 border border-secondary/30 bg-secondary/5 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-secondary">
                  <span className="material-symbols-outlined text-[13px]">diamond</span>
                  <span className="truncate">
                    {[ticket.wedding_profile.groom_name, ticket.wedding_profile.bride_name]
                      .filter(Boolean)
                      .join(" & ")}
                  </span>
                </span>
              )}
            </div>

            <div>
              <p className="mb-1.5 font-label-md text-[10px] uppercase tracking-widest text-on-surface-variant">
                Pindah kolom
              </p>
              <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
                {TICKET_COLUMNS.map((col) => {
                  const active = ticket.status === col.key
                  return (
                    <button
                      key={col.key}
                      type="button"
                      disabled={busy || !editable}
                      onClick={() => !active && patch({ status: col.key })}
                      className={`shrink-0 whitespace-nowrap border px-2.5 py-2 text-[10px] font-bold uppercase tracking-wider transition-colors disabled:opacity-50 ${
                        active
                          ? col.key === "cancelled"
                            ? "border-outline-variant bg-on-surface-variant text-white"
                            : "border-primary bg-primary text-white"
                          : "border-outline-variant bg-white text-on-surface-variant"
                      }`}
                    >
                      {col.label}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <p className="mb-1 font-label-md text-[10px] uppercase tracking-widest text-on-surface-variant">
                  Penanggung jawab
                </p>
                {canAssign ? (
                  <select
                    value={ticket.assigned_to || ""}
                    disabled={busy}
                    onChange={(e) => patch({ assigned_to: e.target.value || null })}
                    className="w-full border border-outline-variant bg-white px-2.5 py-2 font-body-md text-[13px] outline-none focus:border-primary disabled:opacity-60"
                  >
                    <option value="">Belum di-assign</option>
                    {assignable.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name} ({emp.role})
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="flex items-center gap-2">
                    <div className="flex min-w-0 flex-1 items-center gap-2 border border-outline-variant bg-white px-2.5 py-2">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-container-high text-[9px] font-bold">
                        {initials(ticket.assignee?.name)}
                      </span>
                      <span className="truncate text-[13px]">{ticket.assignee?.name || "Belum di-assign"}</span>
                    </div>
                    {(!ticket.assigned_to || ticket.assigned_to === me.id) && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => patch({ assigned_to: ticket.assigned_to ? null : me.id })}
                        className="shrink-0 border border-outline-variant px-2 py-2 text-[10px] font-bold uppercase tracking-wider hover:bg-surface-container-low disabled:opacity-50"
                      >
                        {ticket.assigned_to ? "Lepas" : "Ambil"}
                      </button>
                    )}
                  </div>
                )}
              </div>
              <div>
                <p className="mb-1 font-label-md text-[10px] uppercase tracking-widest text-on-surface-variant">
                  Tenggat
                </p>
                <input
                  type="date"
                  value={ticket.due_date || ""}
                  disabled={busy || !editable}
                  onChange={(e) => patch({ due_date: e.target.value || null })}
                  className="w-full border border-outline-variant px-2.5 py-2 font-body-md text-[13px] outline-none focus:border-primary disabled:opacity-60"
                />
              </div>
              {ticket.assigned_to && ticket.assigned_to === me.id && ticket.status === "backlog" && (
                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={() => patch({ status: "todo" })}
                    disabled={busy}
                    className="w-full border border-primary bg-white px-2 py-2 text-[10px] font-bold uppercase tracking-wider text-primary hover:bg-primary hover:text-white disabled:opacity-50"
                  >
                    Mulai kerjakan
                  </button>
                </div>
              )}
              <div className="sm:col-span-2">
                <p className="mb-1 font-label-md text-[10px] uppercase tracking-widest text-on-surface-variant">
                  Prioritas
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {TICKET_PRIORITIES.map((key) => {
                    const meta = TICKET_PRIORITY_META[key]
                    const active = ticket.priority === key
                    return (
                      <button
                        key={key}
                        type="button"
                        disabled={busy || !editable}
                        onClick={() => !active && patch({ priority: key })}
                        className={`border px-2.5 py-2 text-[10px] font-bold uppercase tracking-wider transition-colors ${meta.chip} ${
                          active ? "border-primary ring-1 ring-primary" : "opacity-65 hover:opacity-100"
                        } disabled:cursor-not-allowed`}
                      >
                        {meta.label}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            <div>
              <p className="mb-1 font-label-md text-[10px] uppercase tracking-widest text-on-surface-variant">
                Deskripsi
              </p>
              {ticket.description ? (
                <p className="whitespace-pre-wrap break-words border border-outline-variant bg-surface-container-low px-3 py-2.5 font-body-md text-[13px] leading-relaxed">
                  {ticket.description}
                </p>
              ) : (
                <p className="border border-dashed border-outline-variant px-3 py-2.5 text-[12px] italic text-on-surface-variant/60">
                  Tanpa deskripsi.
                </p>
              )}
            </div>

            {ticketAttachments.length > 0 && (
              <div>
                <p className="mb-1.5 font-label-md text-[10px] uppercase tracking-widest text-on-surface-variant">
                  Lampiran ({ticketAttachments.length})
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {ticketAttachments.map((att) => (
                    <a
                      key={att.id || att.url}
                      href={att.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group block border border-outline-variant"
                    >
                      {att.kind === "image" ? (
                        <img src={att.url} alt={att.name} className="h-20 w-full object-cover" />
                      ) : (
                        <div className="flex h-20 flex-col items-center justify-center gap-1 bg-surface-container-low px-1">
                          <span className="material-symbols-outlined text-[20px] text-on-surface-variant">description</span>
                          <span className="line-clamp-2 text-center text-[9px] leading-tight">{att.name}</span>
                        </div>
                      )}
                    </a>
                  ))}
                </div>
              </div>
            )}

            <div>
              <div className="flex border-b border-outline-variant">
                <button
                  type="button"
                  onClick={() => setTab("comments")}
                  className={`px-3 py-2 text-[11px] font-bold uppercase tracking-wider ${
                    tab === "comments" ? "border-b-2 border-primary text-primary" : "text-on-surface-variant"
                  }`}
                >
                  Komentar ({data?.comments.length || 0})
                </button>
                <button
                  type="button"
                  onClick={() => setTab("activity")}
                  className={`px-3 py-2 text-[11px] font-bold uppercase tracking-wider ${
                    tab === "activity" ? "border-b-2 border-primary text-primary" : "text-on-surface-variant"
                  }`}
                >
                  Aktivitas ({data?.events.length || 0})
                </button>
              </div>

              {tab === "comments" ? (
                <div className="space-y-3 pt-3">
                  {(data?.comments.length || 0) === 0 ? (
                    <p className="text-[12px] italic text-on-surface-variant/70">Belum ada komentar.</p>
                  ) : (
                    data?.comments.map((c) => (
                      <div key={c.id} className="flex gap-2">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-container-high text-[9px] font-bold">
                          {initials(c.author?.name)}
                        </span>
                        <div className="min-w-0 flex-1 border border-outline-variant bg-surface-container-low/60 px-3 py-2">
                          <p className="flex flex-wrap items-center gap-x-2 text-[11px]">
                            <span className="font-semibold">{c.author?.name || "—"}</span>
                            <span className="text-on-surface-variant/70">{relativeTime(c.created_at)}</span>
                          </p>
                          {c.body && (
                            <p className="mt-1 whitespace-pre-wrap break-words font-body-md text-[13px] leading-relaxed">
                              {c.body}
                            </p>
                          )}
                          {attachmentsForComment(c.id).length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {attachmentsForComment(c.id).map((att) => (
                                <a
                                  key={att.id || att.url}
                                  href={att.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="block border border-outline-variant"
                                >
                                  {att.kind === "image" ? (
                                    <img src={att.url} alt={att.name} className="h-16 w-16 object-cover" />
                                  ) : (
                                    <span className="flex h-16 w-24 items-center justify-center gap-1 px-1 text-[9px]">
                                      <span className="material-symbols-outlined text-[16px]">description</span>
                                      <span className="line-clamp-2">{att.name}</span>
                                    </span>
                                  )}
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  )}

                  <div className="border border-outline-variant">
                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      rows={2}
                      placeholder="Tulis komentar atau update progres…"
                      className="w-full resize-y border-0 px-3 py-2.5 font-body-md text-[13px] outline-none focus:ring-0"
                    />
                    {pending.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 border-t border-outline-variant px-2 py-2">
                        {pending.map((att, index) => (
                          <div key={`${att.url}-${index}`} className="relative border border-outline-variant">
                            {att.kind === "image" ? (
                              <img src={att.url} alt={att.name} className="h-12 w-12 object-cover" />
                            ) : (
                              <span className="flex h-12 w-16 items-center justify-center">
                                <span className="material-symbols-outlined text-[16px]">description</span>
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => setPending((prev) => prev.filter((_, i) => i !== index))}
                              aria-label="Hapus lampiran"
                              className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white"
                            >
                              <span className="material-symbols-outlined text-[12px]">close</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="flex items-center justify-between border-t border-outline-variant px-2 py-1.5">
                      <button
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        disabled={uploading || sending}
                        className="inline-flex items-center gap-1 px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider text-on-surface-variant hover:text-on-surface disabled:opacity-50"
                      >
                        <span className="material-symbols-outlined text-[16px]">attach_file</span>
                        {uploading ? "Mengunggah…" : "Lampiran"}
                      </button>
                      <input
                        ref={fileRef}
                        type="file"
                        multiple
                        accept="image/*,application/pdf,.doc,.docx"
                        className="hidden"
                        onChange={(e) => handleFiles(e.target.files)}
                      />
                      <button
                        type="button"
                        onClick={sendComment}
                        disabled={sending || uploading || (!comment.trim() && pending.length === 0)}
                        className="inline-flex items-center gap-1 bg-primary px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white hover:opacity-90 disabled:opacity-40"
                      >
                        <span className={`material-symbols-outlined text-[15px] ${sending ? "animate-spin" : ""}`}>
                          {sending ? "sync" : "send"}
                        </span>
                        Kirim
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <ol className="space-y-3 pt-3">
                  {(data?.events || []).map((event) => (
                    <li key={event.id} className="flex gap-2.5">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-container-high">
                        <span className="material-symbols-outlined text-[13px] text-on-surface-variant">
                          {event.kind === "status"
                            ? "swap_horiz"
                            : event.kind === "assignee"
                              ? "person_add"
                              : event.kind === "priority"
                                ? "flag"
                                : event.kind === "comment"
                                  ? "chat_bubble"
                                  : event.kind === "attachment"
                                    ? "attach_file"
                                    : event.kind === "created"
                                      ? "add_task"
                                      : "edit"}
                        </span>
                      </span>
                      <div className="min-w-0">
                        <p className="text-[12px] leading-snug">
                          {eventLabel({
                            kind: event.kind,
                            from_value: event.from_value,
                            to_value: event.to_value,
                            actor_name: event.actor?.name || null,
                          })}
                        </p>
                        <p className="text-[10px] text-on-surface-variant/70">
                          {formatTicketDateTime(event.created_at)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </div>

            {error && (
              <p className="border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">{error}</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
