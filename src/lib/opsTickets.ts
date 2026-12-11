// Internal ops tickets — pure, client-safe helpers shared by the board UI and
// the API routes. Keep this module free of server imports: the "Internal"
// page imports it in a client component.

export const TICKET_STATUSES = [
  "backlog",
  "todo",
  "in_progress",
  "review",
  "done",
  "cancelled",
] as const

export type TicketStatus = (typeof TICKET_STATUSES)[number]

export type TicketColumn = {
  key: TicketStatus
  label: string
  icon: string
  /** Terminal columns are visually muted (done/cancelled). */
  terminal?: boolean
  hint: string
}

export const TICKET_COLUMNS: TicketColumn[] = [
  { key: "backlog", label: "Backlog", icon: "inventory_2", hint: "Belum dijadwalkan" },
  { key: "todo", label: "Todo", icon: "checklist", hint: "Siap dikerjakan" },
  { key: "in_progress", label: "Dikerjakan", icon: "hourglass_top", hint: "Sedang berjalan" },
  { key: "review", label: "Review", icon: "rate_review", hint: "Menunggu pengecekan" },
  { key: "done", label: "Selesai", icon: "task_alt", terminal: true, hint: "Sudah beres" },
  { key: "cancelled", label: "Dibatalkan", icon: "do_not_disturb_on", terminal: true, hint: "Tidak perlu di-pickup" },
]

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = Object.fromEntries(
  TICKET_COLUMNS.map((c) => [c.key, c.label]),
) as Record<TicketStatus, string>

export function isTicketStatus(value: unknown): value is TicketStatus {
  return typeof value === "string" && (TICKET_STATUSES as readonly string[]).includes(value)
}

export const TICKET_PRIORITIES = ["low", "normal", "high", "urgent"] as const
export type TicketPriority = (typeof TICKET_PRIORITIES)[number]

type PriorityMeta = {
  label: string
  rank: number
  icon: string
  /** Chip classes for the form/detail controls. */
  chip: string
  /** Dot colour on the card. */
  dot: string
}

// Rank drives the default sort inside a column: urgent first, then high.
export const TICKET_PRIORITY_META: Record<TicketPriority, PriorityMeta> = {
  urgent: {
    label: "Urgent",
    rank: 4,
    icon: "priority_high",
    chip: "border-red-300 bg-red-50 text-red-800",
    dot: "bg-red-500",
  },
  high: {
    label: "Tinggi",
    rank: 3,
    icon: "flag",
    chip: "border-amber-300 bg-amber-50 text-amber-800",
    dot: "bg-amber-500",
  },
  normal: {
    label: "Normal",
    rank: 2,
    icon: "flag",
    chip: "border-slate-300 bg-slate-50 text-slate-700",
    dot: "bg-slate-400",
  },
  low: {
    label: "Rendah",
    rank: 1,
    icon: "flag",
    chip: "border-slate-200 bg-white text-slate-500",
    dot: "bg-slate-300",
  },
}

export function isTicketPriority(value: unknown): value is TicketPriority {
  return typeof value === "string" && (TICKET_PRIORITIES as readonly string[]).includes(value)
}

export const TICKET_CATEGORIES = ["bug", "design", "content", "data", "feature", "admin", "other"] as const
export type TicketCategory = (typeof TICKET_CATEGORIES)[number]

export const TICKET_CATEGORY_META: Record<TicketCategory, { label: string; chip: string }> = {
  bug: { label: "Bug", chip: "border-red-200 bg-red-50 text-red-700" },
  design: { label: "Desain", chip: "border-violet-200 bg-violet-50 text-violet-700" },
  content: { label: "Konten", chip: "border-sky-200 bg-sky-50 text-sky-700" },
  data: { label: "Data", chip: "border-teal-200 bg-teal-50 text-teal-700" },
  feature: { label: "Fitur", chip: "border-emerald-200 bg-emerald-50 text-emerald-700" },
  admin: { label: "Administrasi", chip: "border-amber-200 bg-amber-50 text-amber-800" },
  other: { label: "Lainnya", chip: "border-slate-200 bg-slate-50 text-slate-600" },
}

export function isTicketCategory(value: unknown): value is TicketCategory {
  return typeof value === "string" && (TICKET_CATEGORIES as readonly string[]).includes(value)
}

export function ticketCode(number: number | string | null | undefined): string {
  const n = Number(number)
  return Number.isFinite(n) && n > 0 ? `OPS-${n}` : "OPS-?"
}

export type TicketLike = {
  created_by: string
  assigned_to: string | null
  status: TicketStatus
}

export type OpsActor = { id: string; role: string }

/** Creator, assignee or admin may edit a ticket. */
export function canEditTicket(ticket: TicketLike, me: OpsActor): boolean {
  if (me.role === "admin") return true
  if (ticket.created_by === me.id) return true
  return ticket.assigned_to === me.id
}

/** Roles that triage tickets: they may set any employee as the assignee. */
export const TICKET_ASSIGNER_ROLES = ["admin", "sales"] as const

export function canAssignAnyone(role: string): boolean {
  return (TICKET_ASSIGNER_ROLES as readonly string[]).includes(role)
}

/**
 * Admin and sales may assign anyone (and reassign a ticket they do not own).
 * Everyone else may only claim the ticket for themselves, or release it when
 * it is theirs.
 */
export function canAssignTicket(ticket: TicketLike, me: OpsActor, targetId: string | null): boolean {
  if (canAssignAnyone(me.role)) return true
  if (targetId === me.id) return true
  return targetId === null && ticket.assigned_to === me.id
}

export function priorityRank(priority: string): number {
  return (TICKET_PRIORITY_META as Record<string, PriorityMeta>)[priority]?.rank ?? 0
}

/** Urgent first; then due date (soonest, empty last); then oldest first. */
export function sortTickets<T extends { priority: string; due_date: string | null; created_at: string; updated_at?: string | null }>(
  a: T,
  b: T,
): number {
  const pr = priorityRank(b.priority) - priorityRank(a.priority)
  if (pr !== 0) return pr
  const da = a.due_date ? new Date(a.due_date).getTime() : Number.POSITIVE_INFINITY
  const db = b.due_date ? new Date(b.due_date).getTime() : Number.POSITIVE_INFINITY
  if (da !== db) return da - db
  return new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
}

export function isOverdue(dueDate: string | null, status: string): boolean {
  if (!dueDate || status === "done" || status === "cancelled") return false
  const end = new Date(`${dueDate}T23:59:59`)
  return end.getTime() < Date.now()
}

export function initials(name: string | null | undefined): string {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (parts.length === 0) return "?"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

const UNITS: Array<[number, string]> = [
  [60, "detik"],
  [60, "menit"],
  [24, "jam"],
  [7, "hari"],
  [4.345, "minggu"],
  [12, "bulan"],
]

/** Compact Indonesian relative time ("3 menit lalu"). */
export function relativeTime(iso: string | null | undefined): string {
  if (!iso) return "—"
  const t = new Date(iso).getTime()
  if (!Number.isFinite(t)) return "—"
  let delta = Math.max(0, Math.floor((Date.now() - t) / 1000))
  if (delta < 45) return "baru saja"
  let value = delta
  let unit = "detik"
  for (const [step, nextUnit] of UNITS) {
    if (value < step) break
    value = Math.round(value / step)
    unit = nextUnit
  }
  return `${value} ${unit} lalu`
}

export function formatTicketDate(value: string | null | undefined): string {
  if (!value) return "—"
  const d = new Date(value.length === 10 ? `${value}T00:00:00` : value)
  if (Number.isNaN(d.getTime())) return "—"
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
}

export function formatTicketDateTime(value: string | null | undefined): string {
  if (!value) return "—"
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return "—"
  return d.toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export type TicketAttachmentInput = {
  url: string
  name?: string
  mime?: string
  size?: number
  kind?: "image" | "document"
}

export function attachmentKind(mime: string): "image" | "document" {
  return mime.startsWith("image/") ? "image" : "document"
}

/** Rendered activity line for the ticket timeline. */
export function eventLabel(event: {
  kind: string
  from_value: string | null
  to_value: string | null
  actor_name?: string | null
}): string {
  const actor = event.actor_name || "Sistem"
  const from = event.from_value || ""
  const to = event.to_value || ""
  switch (event.kind) {
    case "created":
      return `${actor} membuat tiket ini`
    case "status":
      return `${actor} memindahkan status ${statusLabel(from)} → ${statusLabel(to)}`
    case "assignee":
      if (!to) return `${actor} melepas penugasan`
      if (!from) return `${actor} menugaskan ke ${to}`
      return `${actor} mengubah penanggung jawab ${from} → ${to}`
    case "priority":
      return `${actor} mengubah prioritas ${priorityLabel(from)} → ${priorityLabel(to)}`
    case "edited":
      return `${actor} memperbarui detail tiket`
    case "comment":
      return `${actor} menambahkan komentar`
    case "attachment":
      return `${actor} melampirkan file`
    default:
      return `${actor} memperbarui tiket`
  }
}

function statusLabel(value: string): string {
  return isTicketStatus(value) ? TICKET_STATUS_LABELS[value] : value || "—"
}

function priorityLabel(value: string): string {
  return isTicketPriority(value) ? TICKET_PRIORITY_META[value].label : value || "—"
}
