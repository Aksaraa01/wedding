"use client"

import {
  TICKET_CATEGORY_META,
  TICKET_PRIORITY_META,
  formatTicketDate,
  initials,
  isOverdue,
  ticketCode,
} from "@/lib/opsTickets"
import type { Ticket } from "./types"

export default function TicketCard({
  ticket,
  onOpen,
  draggable = false,
  dragging = false,
  onDragStart,
  onDragEnd,
}: {
  ticket: Ticket
  onOpen: (id: string) => void
  draggable?: boolean
  dragging?: boolean
  onDragStart?: () => void
  onDragEnd?: () => void
}) {
  const priority = TICKET_PRIORITY_META[ticket.priority]
  const category = TICKET_CATEGORY_META[ticket.category]
  const couple = ticket.wedding_profile
    ? [ticket.wedding_profile.groom_name, ticket.wedding_profile.bride_name].filter(Boolean).join(" & ")
    : ""
  const overdue = isOverdue(ticket.due_date, ticket.status)
  const cancelled = ticket.status === "cancelled"
  const done = ticket.status === "done"

  return (
    <article
      role="button"
      tabIndex={0}
      aria-label={`${ticketCode(ticket.number)} ${ticket.title}`}
      draggable={draggable}
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", ticket.id)
        e.dataTransfer.effectAllowed = "move"
        onDragStart?.()
      }}
      onDragEnd={() => onDragEnd?.()}
      onClick={() => onOpen(ticket.id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          onOpen(ticket.id)
        }
      }}
      className={`group relative flex cursor-pointer flex-col gap-2 border bg-white p-3.5 text-left shadow-sm transition-all duration-150 active:scale-[0.995] ${
        dragging ? "opacity-40" : "hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
      } ${cancelled ? "border-dashed border-outline-variant bg-surface-container-low/60" : "border-outline-variant"} ${
        done ? "border-emerald-200" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className={`h-2 w-2 shrink-0 rounded-full ${priority.dot}`} title={`Prioritas ${priority.label}`} />
          <span className="shrink-0 font-label-md text-[10px] font-semibold uppercase tracking-widest text-on-surface-variant">
            {ticketCode(ticket.number)}
          </span>
          {done && <span className="material-symbols-outlined text-[14px] text-emerald-600">task_alt</span>}
        </div>
        {ticket.assignee ? (
          <span
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-outline-variant bg-surface-container-high text-[9px] font-bold uppercase text-on-surface-variant"
            title={`Ditugaskan ke ${ticket.assignee.name}`}
          >
            {initials(ticket.assignee.name)}
          </span>
        ) : (
          <span
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-dashed border-outline-variant text-on-surface-variant/60"
            title="Belum di-assign"
          >
            <span className="material-symbols-outlined text-[13px]">person_add</span>
          </span>
        )}
      </div>

      <p
        className={`line-clamp-2 font-body-md text-[13px] font-semibold leading-snug text-on-surface ${
          cancelled ? "line-through decoration-on-surface-variant/40" : ""
        }`}
      >
        {ticket.title}
      </p>

      <div className="flex flex-wrap items-center gap-1">
        <span className={`inline-flex items-center border px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${category.chip}`}>
          {category.label}
        </span>
        {couple && (
          <span className="inline-flex max-w-full items-center gap-1 truncate border border-outline-variant bg-surface-container-low px-1.5 py-0.5 text-[9px] font-semibold text-on-surface-variant">
            <span className="material-symbols-outlined text-[11px]">diamond</span>
            <span className="truncate">{couple}</span>
          </span>
        )}
      </div>

      <div className="mt-0.5 flex items-center justify-between gap-2 border-t border-outline-variant/60 pt-2">
        <div className="flex min-w-0 items-center gap-2.5 text-[10px] text-on-surface-variant">
          {ticket.due_date && (
            <span className={`inline-flex items-center gap-0.5 ${overdue ? "font-bold text-red-600" : ""}`}>
              <span className="material-symbols-outlined text-[13px]">calendar_month</span>
              {formatTicketDate(ticket.due_date)}
            </span>
          )}
          {(ticket.comment_count || 0) > 0 && (
            <span className="inline-flex items-center gap-0.5">
              <span className="material-symbols-outlined text-[13px]">chat_bubble</span>
              {ticket.comment_count}
            </span>
          )}
          {(ticket.attachment_count || 0) > 0 && (
            <span className="inline-flex items-center gap-0.5">
              <span className="material-symbols-outlined text-[13px]">attach_file</span>
              {ticket.attachment_count}
            </span>
          )}
        </div>
        <span className="shrink-0 truncate text-[10px] text-on-surface-variant/70">
          {ticket.assignee ? ticket.assignee.name : "Belum di-assign"}
        </span>
      </div>
    </article>
  )
}
