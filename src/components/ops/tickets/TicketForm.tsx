"use client"

import { useRef, useState } from "react"
import {
  TICKET_CATEGORIES,
  TICKET_CATEGORY_META,
  TICKET_COLUMNS,
  TICKET_PRIORITIES,
  TICKET_PRIORITY_META,
  isTicketCategory,
  isTicketPriority,
  isTicketStatus,
  ticketCode,
  type TicketCategory,
  type TicketPriority,
  type TicketStatus,
} from "@/lib/opsTickets"
import type { Ticket, TicketEmployee, TicketPrefill } from "./types"
import { uploadTicketAttachment } from "./upload"

type DraftAttachment = {
  url: string
  name: string
  mime: string
  size: number
  kind: "image" | "document"
}

export default function TicketForm({
  mode,
  ticket,
  prefill,
  employees,
  me,
  onClose,
  onSaved,
}: {
  mode: "create" | "edit"
  ticket?: Ticket | null
  prefill?: TicketPrefill | null
  employees: TicketEmployee[]
  me: TicketEmployee
  onClose: () => void
  onSaved: (ticket: Ticket) => void
}) {
  const [title, setTitle] = useState(ticket?.title || "")
  const [description, setDescription] = useState(ticket?.description || "")
  const [category, setCategory] = useState<TicketCategory>(
    ticket?.category && isTicketCategory(ticket.category) ? ticket.category : "other",
  )
  const [priority, setPriority] = useState<TicketPriority>(
    ticket?.priority && isTicketPriority(ticket.priority) ? ticket.priority : "normal",
  )
  const [status, setStatus] = useState<TicketStatus>(
    ticket?.status || (prefill?.status && isTicketStatus(prefill.status) ? prefill.status : "backlog"),
  )
  const [assignedTo, setAssignedTo] = useState<string>(ticket?.assigned_to || "")
  const [dueDate, setDueDate] = useState<string>(ticket?.due_date || "")
  const [attachments, setAttachments] = useState<DraftAttachment[]>([])
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const fileRef = useRef<HTMLInputElement>(null)

  const couple = ticket?.wedding_profile
    ? [ticket.wedding_profile.groom_name, ticket.wedding_profile.bride_name].filter(Boolean).join(" & ")
    : prefill?.couple || ""
  const profileId = ticket?.wedding_profile_id || prefill?.profileId || null

  // Non-admin can only assign themselves (server enforces this too).
  const assignableEmployees =
    me.role === "admin" ? employees : employees.filter((e) => e.id === me.id)

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    setUploading(true)
    setError("")
    try {
      const uploaded: DraftAttachment[] = []
      for (const file of Array.from(files).slice(0, 5)) {
        const attachment = await uploadTicketAttachment(file)
        uploaded.push({
          url: attachment.url,
          name: attachment.name,
          mime: attachment.mime,
          size: attachment.size,
          kind: attachment.kind,
        })
      }
      setAttachments((prev) => [...prev, ...uploaded].slice(0, 10))
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload gagal.")
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ""
    }
  }

  const submit = async () => {
    if (!title.trim()) {
      setError("Judul tiket wajib diisi.")
      return
    }
    setSaving(true)
    setError("")
    try {
      const payload = {
        title: title.trim(),
        description,
        category,
        priority,
        status,
        assigned_to: assignedTo || null,
        due_date: dueDate || null,
        attachments,
      }
      const res = await fetch(
        mode === "edit" && ticket ? `/api/ops/tickets/${ticket.id}` : "/api/ops/tickets",
        {
          method: mode === "edit" ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...payload,
            wedding_profile_id: mode === "create" ? profileId : undefined,
          }),
        },
      )
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error || "Tiket gagal disimpan.")
      onSaved(data.ticket as Ticket)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Tiket gagal disimpan.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/50 sm:items-center sm:p-6">
      <div className="flex h-[100dvh] w-full flex-col border-outline-variant bg-white shadow-2xl sm:h-auto sm:max-h-[92vh] sm:max-w-xl sm:border">
        <div className="flex items-center justify-between gap-3 border-b border-outline-variant px-4 py-3 sm:px-6 sm:py-4">
          <div className="min-w-0">
            <p className="font-label-md text-[10px] uppercase tracking-widest text-on-surface-variant">
              {mode === "edit" ? ticketCode(ticket?.number || 0) : "Tiket baru"}
            </p>
            <h2 className="truncate font-display-lg text-lg leading-tight">
              {mode === "edit" ? "Edit Tiket" : "Buat Tiket Internal"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="flex h-10 w-10 shrink-0 items-center justify-center border border-outline-variant hover:bg-surface-container-low"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-6">
          <div>
            <label className="mb-1 block font-label-md text-[10px] uppercase tracking-widest text-on-surface-variant">
              Judul *
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Foto cover pecah di template Noir"
              className="w-full border border-outline-variant px-3 py-2.5 font-body-md text-sm outline-none focus:border-primary"
              autoFocus
            />
          </div>

          <div>
            <label className="mb-1 block font-label-md text-[10px] uppercase tracking-widest text-on-surface-variant">
              Deskripsi
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder="Detail masalah, langkah reproduksi, link, atau catatan untuk yang mengerjakan…"
              className="w-full resize-y border border-outline-variant px-3 py-2.5 font-body-md text-sm outline-none focus:border-primary"
            />
          </div>

          <div>
            <p className="mb-1.5 font-label-md text-[10px] uppercase tracking-widest text-on-surface-variant">
              Prioritas
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {TICKET_PRIORITIES.map((key) => {
                const meta = TICKET_PRIORITY_META[key]
                const active = priority === key
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setPriority(key)}
                    className={`flex items-center justify-center gap-1.5 border px-2 py-2.5 text-[11px] font-bold uppercase tracking-wider transition-colors ${
                      active ? `${meta.chip} border-primary ring-1 ring-primary` : "border-outline-variant bg-white text-on-surface-variant"
                    }`}
                  >
                    <span className={`material-symbols-outlined text-[15px] ${active ? "" : "opacity-50"}`}>
                      {meta.icon}
                    </span>
                    {meta.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <p className="mb-1.5 font-label-md text-[10px] uppercase tracking-widest text-on-surface-variant">
              Kategori
            </p>
            <div className="flex flex-wrap gap-1.5">
              {TICKET_CATEGORIES.map((key) => {
                const meta = TICKET_CATEGORY_META[key]
                const active = category === key
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setCategory(key)}
                    className={`border px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider transition-colors ${
                      active ? `${meta.chip} border-primary ring-1 ring-primary` : "border-outline-variant bg-white text-on-surface-variant"
                    }`}
                  >
                    {meta.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-label-md text-[10px] uppercase tracking-widest text-on-surface-variant">
                Kolom / Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TicketStatus)}
                className="w-full border border-outline-variant bg-white px-3 py-2.5 font-body-md text-sm outline-none focus:border-primary"
              >
                {TICKET_COLUMNS.map((col) => (
                  <option key={col.key} value={col.key}>
                    {col.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-label-md text-[10px] uppercase tracking-widest text-on-surface-variant">
                Penanggung jawab
              </label>
              <select
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                className="w-full border border-outline-variant bg-white px-3 py-2.5 font-body-md text-sm outline-none focus:border-primary"
              >
                <option value="">Belum di-assign</option>
                {assignedTo && !assignableEmployees.some((emp) => emp.id === assignedTo) && (
                  <option value={assignedTo}>{ticket?.assignee?.name || "Petugas"}</option>
                )}
                {assignableEmployees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} ({emp.role})
                  </option>
                ))}
              </select>
              {me.role !== "admin" && (
                <p className="mt-1 text-[10px] text-on-surface-variant/70">
                  Hanya admin yang bisa menugaskan ke petugas lain.
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="mb-1 block font-label-md text-[10px] uppercase tracking-widest text-on-surface-variant">
              Tenggat
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full border border-outline-variant px-3 py-2.5 font-body-md text-sm outline-none focus:border-primary"
            />
          </div>

          {couple && (
            <div className="flex items-center gap-2 border border-outline-variant bg-surface-container-low px-3 py-2.5">
              <span className="material-symbols-outlined text-[16px] text-secondary">diamond</span>
              <div className="min-w-0">
                <p className="font-label-md text-[9px] uppercase tracking-widest text-on-surface-variant">
                  Tertaut ke couple
                </p>
                <p className="truncate font-body-md text-sm font-semibold">{couple}</p>
              </div>
            </div>
          )}

          <div>
            <div className="mb-1 flex items-center justify-between">
              <p className="font-label-md text-[10px] uppercase tracking-widest text-on-surface-variant">
                Lampiran
              </p>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="inline-flex items-center gap-1 border border-outline-variant px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider hover:bg-surface-container-low disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[14px]">attach_file</span>
                {uploading ? "Mengunggah…" : "Tambah file"}
              </button>
              <input
                ref={fileRef}
                type="file"
                multiple
                accept="image/*,application/pdf,.doc,.docx"
                className="hidden"
                onChange={(e) => handleFiles(e.target.files)}
              />
            </div>
            {attachments.length === 0 ? (
              <p className="text-[11px] italic text-on-surface-variant/60">
                Gambar (maks 2MB, otomatis dikompres) atau PDF/DOC (maks 20MB).
              </p>
            ) : (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {attachments.map((att, index) => (
                  <div key={`${att.url}-${index}`} className="relative border border-outline-variant">
                    {att.kind === "image" ? (
                      <img src={att.url} alt={att.name} className="h-20 w-full object-cover" />
                    ) : (
                      <div className="flex h-20 flex-col items-center justify-center gap-1 bg-surface-container-low px-1">
                        <span className="material-symbols-outlined text-[20px] text-on-surface-variant">description</span>
                        <span className="line-clamp-2 text-center text-[9px] leading-tight">{att.name}</span>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => setAttachments((prev) => prev.filter((_, i) => i !== index))}
                      aria-label="Hapus lampiran"
                      className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-white"
                    >
                      <span className="material-symbols-outlined text-[12px]">close</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {error && (
            <p className="border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">{error}</p>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-outline-variant px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 font-label-md text-[11px] uppercase tracking-widest text-on-surface-variant hover:text-on-surface"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={saving || uploading}
            className="inline-flex items-center gap-1.5 bg-primary px-4 py-2.5 font-label-md text-[11px] font-semibold uppercase tracking-widest text-white hover:opacity-90 disabled:opacity-50"
          >
            {saving ? (
              <span className="material-symbols-outlined animate-spin text-[16px]">sync</span>
            ) : (
              <span className="material-symbols-outlined text-[16px]">
                {mode === "edit" ? "save" : "add_task"}
              </span>
            )}
            {saving ? "Menyimpan…" : mode === "edit" ? "Simpan" : "Buat Tiket"}
          </button>
        </div>
      </div>
    </div>
  )
}
