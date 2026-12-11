"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import PageTheme from "@/components/PageTheme"
import OpsHeader from "@/components/ops/OpsHeader"
import { useVisiblePoll } from "@/lib/useVisiblePoll"
import {
  TICKET_CATEGORIES,
  TICKET_CATEGORY_META,
  TICKET_COLUMNS,
  TICKET_PRIORITIES,
  TICKET_PRIORITY_META,
  canEditTicket,
  isTicketStatus,
  sortTickets,
  type TicketStatus,
} from "@/lib/opsTickets"
import TicketCard from "./TicketCard"
import TicketDetail from "./TicketDetail"
import TicketForm from "./TicketForm"
import type { Ticket, TicketEmployee, TicketPrefill } from "./types"

const POLL_MS = 20000

type FormState = { mode: "create" | "edit"; ticket?: Ticket | null; prefill?: TicketPrefill | null }

export default function TicketsApp({
  employee,
}: {
  employee: { id: string; name: string; role: string; phone_number?: string }
}) {
  const router = useRouter()

  const [tickets, setTickets] = useState<Ticket[]>([])
  const [employees, setEmployees] = useState<TicketEmployee[]>([])
  const [me, setMe] = useState<TicketEmployee>({ id: employee.id, name: employee.name, role: employee.role })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const [searchInput, setSearchInput] = useState("")
  const [search, setSearch] = useState("")
  const [filterAssignee, setFilterAssignee] = useState("all")
  const [filterCreator, setFilterCreator] = useState("all")
  const [filterCategory, setFilterCategory] = useState("all")
  const [filterPriority, setFilterPriority] = useState("all")

  const [mobileColumn, setMobileColumn] = useState<TicketStatus>("backlog")
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [detailId, setDetailId] = useState<string | null>(null)
  const [detailVersion, setDetailVersion] = useState(0)
  const [form, setForm] = useState<FormState | null>(null)
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState<TicketStatus | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput.trim()), 300)
    return () => clearTimeout(timer)
  }, [searchInput])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 3500)
    return () => clearTimeout(timer)
  }, [toast])

  const fetchTickets = useCallback(async () => {
    try {
      const params = new URLSearchParams()
      if (search) params.set("q", search)
      if (filterAssignee !== "all") params.set("assigned_to", filterAssignee)
      if (filterCreator !== "all") params.set("created_by", filterCreator)
      if (filterCategory !== "all") params.set("category", filterCategory)
      if (filterPriority !== "all") params.set("priority", filterPriority)

      const res = await fetch(`/api/ops/tickets?${params.toString()}`, { cache: "no-store" })
      if (res.status === 401) {
        router.replace("/ops/login")
        return
      }
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json?.error || "Board gagal dimuat.")
      setTickets((json.tickets as Ticket[]) || [])
      setEmployees((json.employees as TicketEmployee[]) || [])
      if (json.me) setMe(json.me as TicketEmployee)
      setError("")
    } catch (e) {
      setError(e instanceof Error ? e.message : "Board gagal dimuat.")
    } finally {
      setLoading(false)
    }
  }, [search, filterAssignee, filterCreator, filterCategory, filterPriority, router])

  useEffect(() => {
    fetchTickets()
  }, [fetchTickets])

  useVisiblePoll(fetchTickets, POLL_MS, true)

  // Deep links: ?ticket=<id> opens the detail, ?new=1&profile=&couple= opens the
  // create form prefilled from the antrian detail button.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const ticketParam = params.get("ticket")
    if (ticketParam) setDetailId(ticketParam)
    if (params.get("new") === "1") {
      const status = params.get("status")
      setForm({
        mode: "create",
        prefill: {
          status: isTicketStatus(status) ? status : "backlog",
          profileId: params.get("profile") || undefined,
          couple: params.get("couple") || undefined,
        },
      })
      window.history.replaceState(null, "", "/ops/internal")
    }
  }, [])

  const openDetail = (id: string) => {
    setDetailId(id)
    window.history.replaceState(null, "", `/ops/internal?ticket=${id}`)
  }

  const closeDetail = () => {
    setDetailId(null)
    window.history.replaceState(null, "", "/ops/internal")
  }

  const counts = useMemo(() => {
    const map: Record<string, number> = {}
    for (const col of TICKET_COLUMNS) map[col.key] = 0
    for (const ticket of tickets) map[ticket.status] = (map[ticket.status] || 0) + 1
    return map
  }, [tickets])

  const columns = useMemo(
    () =>
      TICKET_COLUMNS.map((col) => ({
        ...col,
        items: tickets.filter((t) => t.status === col.key).sort(sortTickets),
      })),
    [tickets],
  )

  const activeMobile = columns.find((c) => c.key === mobileColumn) || columns[0]

  const activeFilterCount = [
    filterAssignee !== "all",
    filterCreator !== "all",
    filterCategory !== "all",
    filterPriority !== "all",
  ].filter(Boolean).length

  const moveTicket = async (ticketId: string, status: TicketStatus) => {
    const ticket = tickets.find((t) => t.id === ticketId)
    if (!ticket || ticket.status === status) return
    if (!canEditTicket(ticket, me)) {
      setToast("Tiket ini bukan milik Anda — minta admin atau pemilik tiket memindahkannya.")
      return
    }

    const previous = ticket.status
    setTickets((prev) => prev.map((t) => (t.id === ticketId ? { ...t, status } : t)))
    try {
      const res = await fetch(`/api/ops/tickets/${ticketId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json?.error || "Gagal memindahkan tiket.")
      setTickets((prev) =>
        prev.map((t) => (t.id === ticketId ? { ...t, ...(json.ticket as Ticket) } : t)),
      )
      if (detailId === ticketId) setDetailVersion((v) => v + 1)
    } catch (e) {
      setTickets((prev) => prev.map((t) => (t.id === ticketId ? { ...t, status: previous } : t)))
      setToast(e instanceof Error ? e.message : "Gagal memindahkan tiket.")
    }
  }

  const closeForm = () => setForm(null)

  const handleSaved = (saved: Ticket) => {
    const created = form?.mode === "create"
    setForm(null)
    fetchTickets()
    if (created) {
      openDetail(saved.id)
    } else {
      setDetailVersion((v) => v + 1)
    }
  }

  const renderCard = (ticket: Ticket, draggable = false) => (
    <TicketCard
      key={ticket.id}
      ticket={ticket}
      onOpen={openDetail}
      draggable={draggable}
      dragging={draggingId === ticket.id}
      onDragStart={() => setDraggingId(ticket.id)}
      onDragEnd={() => {
        setDraggingId(null)
        setDragOver(null)
      }}
    />
  )

  return (
    <>
      <PageTheme mode="light" />
      <div className="flex h-[100dvh] flex-col bg-background font-body-md text-on-surface antialiased">
        <OpsHeader employee={employee} activeKey="internal" />

        <main className="flex flex-1 flex-col overflow-hidden pt-20">
          <div className="border-b border-outline-variant bg-surface-container-low px-4 py-3 md:px-10 md:py-5">
            <div className="flex flex-col gap-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h1 className="font-headline-md text-xl leading-tight text-primary md:text-2xl">
                    Internal Feedback
                  </h1>
                  <p className="mt-0.5 text-[11px] text-on-surface-variant md:text-xs">
                    {tickets.length} tiket • auto 20s
                    {filterAssignee === "me" ? " • tugas saya" : ""}
                  </p>
                </div>
                <div className="hidden shrink-0 items-center gap-2 lg:flex">
                  <button
                    type="button"
                    onClick={() => {
                      setFilterAssignee(filterAssignee === "me" ? "all" : "me")
                    }}
                    className={`inline-flex items-center gap-1 border px-3 py-2 text-[10px] font-bold uppercase tracking-wider ${
                      filterAssignee === "me"
                        ? "border-primary bg-primary text-white"
                        : "border-outline-variant bg-white text-on-surface-variant hover:border-primary"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[15px]">person</span>
                    Tugas saya
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLoading(true)
                      fetchTickets()
                    }}
                    aria-label="Muat ulang"
                    className="flex h-9 w-9 items-center justify-center border border-outline-variant bg-white hover:bg-surface-container-high"
                  >
                    <span className="material-symbols-outlined text-[18px]">refresh</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm({ mode: "create", prefill: { status: "backlog" } })}
                    className="inline-flex items-center gap-1.5 bg-primary px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-white hover:opacity-90"
                  >
                    <span className="material-symbols-outlined text-[16px]">add_task</span>
                    Tiket Baru
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-[18px] opacity-40">
                    search
                  </span>
                  <input
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Cari judul atau OPS-12…"
                    className="w-full border border-outline-variant bg-white py-2.5 pl-9 pr-3 font-body-md text-[13px] outline-none focus:border-primary"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setFiltersOpen(true)}
                  className="relative flex h-10 w-10 shrink-0 items-center justify-center border border-outline-variant bg-white hover:bg-surface-container-high lg:hidden"
                  aria-label="Filter"
                >
                  <span className="material-symbols-outlined text-[19px]">filter_list</span>
                  {activeFilterCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-white">
                      {activeFilterCount}
                    </span>
                  )}
                </button>
              </div>

              <div className="hidden flex-wrap items-center gap-2 lg:flex">
                <select
                  value={filterAssignee}
                  onChange={(e) => setFilterAssignee(e.target.value)}
                  className="border border-outline-variant bg-white px-2.5 py-2 font-body-md text-[12px] outline-none focus:border-primary"
                >
                  <option value="all">Semua petugas</option>
                  <option value="me">Ditugaskan ke saya</option>
                  <option value="none">Belum di-assign</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name}
                    </option>
                  ))}
                </select>
                <select
                  value={filterCreator}
                  onChange={(e) => setFilterCreator(e.target.value)}
                  className="border border-outline-variant bg-white px-2.5 py-2 font-body-md text-[12px] outline-none focus:border-primary"
                >
                  <option value="all">Semua pelapor</option>
                  <option value="me">Dibuat oleh saya</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name}
                    </option>
                  ))}
                </select>
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="border border-outline-variant bg-white px-2.5 py-2 font-body-md text-[12px] outline-none focus:border-primary"
                >
                  <option value="all">Semua kategori</option>
                  {TICKET_CATEGORIES.map((key) => (
                    <option key={key} value={key}>
                      {TICKET_CATEGORY_META[key].label}
                    </option>
                  ))}
                </select>
                <select
                  value={filterPriority}
                  onChange={(e) => setFilterPriority(e.target.value)}
                  className="border border-outline-variant bg-white px-2.5 py-2 font-body-md text-[12px] outline-none focus:border-primary"
                >
                  <option value="all">Semua prioritas</option>
                  {TICKET_PRIORITIES.map((key) => (
                    <option key={key} value={key}>
                      {TICKET_PRIORITY_META[key].label}
                    </option>
                  ))}
                </select>
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setFilterAssignee("all")
                      setFilterCreator("all")
                      setFilterCategory("all")
                      setFilterPriority("all")
                    }}
                    className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-on-surface-variant hover:text-primary"
                  >
                    <span className="material-symbols-outlined text-[14px]">close</span>
                    Reset filter
                  </button>
                )}
              </div>

              <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 lg:hidden">
                {columns.map((col) => (
                  <button
                    key={col.key}
                    type="button"
                    onClick={() => setMobileColumn(col.key)}
                    className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-2 text-[10px] font-bold uppercase tracking-wider transition-colors ${
                      mobileColumn === col.key
                        ? "border-primary bg-primary text-white"
                        : "border-outline-variant bg-white text-on-surface-variant"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[14px]">{col.icon}</span>
                    {col.label}
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[9px] ${
                        mobileColumn === col.key
                          ? "bg-white/20 text-white"
                          : "bg-surface-container-high text-on-surface-variant"
                      }`}
                    >
                      {col.items.length}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {error && (
            <div className="mx-4 mt-3 flex items-center justify-between gap-2 border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700 md:mx-10">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => {
                  setLoading(true)
                  fetchTickets()
                }}
                className="shrink-0 font-bold uppercase tracking-wider underline"
              >
                Coba lagi
              </button>
            </div>
          )}

          {/* Desktop board */}
          <div className="hidden flex-1 overflow-x-auto lg:flex">
            <div className="flex h-full min-w-max items-stretch gap-3 p-6 md:p-8">
              {columns.map((col) => (
                <section
                  key={col.key}
                  onDragOver={(e) => {
                    e.preventDefault()
                    e.dataTransfer.dropEffect = "move"
                    setDragOver(col.key)
                  }}
                  onDragLeave={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                      setDragOver((current) => (current === col.key ? null : current))
                    }
                  }}
                  onDrop={(e) => {
                    e.preventDefault()
                    const id = e.dataTransfer.getData("text/plain") || draggingId
                    setDragOver(null)
                    setDraggingId(null)
                    if (id) moveTicket(id, col.key)
                  }}
                  className={`flex w-80 flex-col rounded-lg border shadow-sm transition-colors ${
                    dragOver === col.key
                      ? "border-primary bg-primary/5"
                      : col.terminal
                        ? "border-outline-variant bg-surface-container-low/60"
                        : "border-outline-variant bg-surface-container-low"
                  }`}
                >
                  <div className="flex items-center justify-between border-b border-outline-variant bg-white/60 px-3.5 py-2.5">
                    <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-on-surface">
                      <span className={`material-symbols-outlined text-[16px] ${col.key === "cancelled" ? "text-on-surface-variant" : "text-secondary"}`}>
                        {col.icon}
                      </span>
                      {col.label}
                      <span className="rounded-full border border-outline-variant bg-white px-1.5 py-0.5 text-[10px] text-on-surface-variant">
                        {col.items.length}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setForm({ mode: "create", prefill: { status: col.key } })}
                      aria-label={`Tambah tiket di ${col.label}`}
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-outline-variant bg-white text-on-surface-variant hover:border-primary hover:text-primary"
                    >
                      <span className="material-symbols-outlined text-[16px]">add</span>
                    </button>
                  </div>
                  <div className="flex-1 space-y-2.5 overflow-y-auto p-2.5">
                    {loading && tickets.length === 0 ? (
                      <p className="py-8 text-center text-[11px] italic text-on-surface-variant/60">Memuat…</p>
                    ) : col.items.length === 0 ? (
                      <p className="py-8 text-center text-[11px] italic text-on-surface-variant/50">
                        {col.hint}
                      </p>
                    ) : (
                      col.items.map((ticket) => renderCard(ticket, true))
                    )}
                  </div>
                </section>
              ))}
            </div>
          </div>

          {/* Mobile single column */}
          <div className="flex-1 overflow-y-auto lg:hidden">
            <div className="space-y-2.5 p-4 pb-28">
              {loading && tickets.length === 0 ? (
                <p className="py-12 text-center text-[12px] italic text-on-surface-variant/60">Memuat…</p>
              ) : activeMobile && activeMobile.items.length > 0 ? (
                activeMobile.items.map((ticket) => renderCard(ticket))
              ) : (
                <div className="rounded-lg border border-dashed border-outline-variant bg-surface-container-low px-4 py-12 text-center text-[12px] italic text-on-surface-variant/60">
                  {activeMobile?.hint || "Tidak ada tiket di kolom ini"}
                </div>
              )}
            </div>
          </div>
        </main>

        <button
          type="button"
          onClick={() =>
            setForm({ mode: "create", prefill: { status: activeMobile?.key || "backlog" } })
          }
          aria-label="Buat tiket baru"
          className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-4 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-lg active:scale-95 lg:hidden"
        >
          <span className="material-symbols-outlined text-[26px]">add_task</span>
        </button>

        {filtersOpen && (
          <div
            className="fixed inset-0 z-[60] flex items-end bg-black/50 lg:hidden"
            onClick={() => setFiltersOpen(false)}
          >
            <div
              className="w-full space-y-3 border-t border-outline-variant bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <p className="font-display-lg text-lg">Filter</p>
                <button
                  type="button"
                  onClick={() => setFiltersOpen(false)}
                  aria-label="Tutup filter"
                  className="flex h-9 w-9 items-center justify-center border border-outline-variant"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>
              <label className="block">
                <span className="mb-1 block text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
                  Petugas
                </span>
                <select
                  value={filterAssignee}
                  onChange={(e) => setFilterAssignee(e.target.value)}
                  className="w-full border border-outline-variant bg-white px-3 py-2.5 font-body-md text-sm"
                >
                  <option value="all">Semua petugas</option>
                  <option value="me">Ditugaskan ke saya</option>
                  <option value="none">Belum di-assign</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name}
                    </option>
                  ))}
                </select>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="mb-1 block text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
                    Pelapor
                  </span>
                  <select
                    value={filterCreator}
                    onChange={(e) => setFilterCreator(e.target.value)}
                    className="w-full border border-outline-variant bg-white px-2 py-2.5 font-body-md text-[13px]"
                  >
                    <option value="all">Semua</option>
                    <option value="me">Saya</option>
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
                    Prioritas
                  </span>
                  <select
                    value={filterPriority}
                    onChange={(e) => setFilterPriority(e.target.value)}
                    className="w-full border border-outline-variant bg-white px-2 py-2.5 font-body-md text-[13px]"
                  >
                    <option value="all">Semua</option>
                    {TICKET_PRIORITIES.map((key) => (
                      <option key={key} value={key}>
                        {TICKET_PRIORITY_META[key].label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="block">
                <span className="mb-1 block text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
                  Kategori
                </span>
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="w-full border border-outline-variant bg-white px-3 py-2.5 font-body-md text-sm"
                >
                  <option value="all">Semua kategori</option>
                  {TICKET_CATEGORIES.map((key) => (
                    <option key={key} value={key}>
                      {TICKET_CATEGORY_META[key].label}
                    </option>
                  ))}
                </select>
              </label>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setFilterAssignee("all")
                    setFilterCreator("all")
                    setFilterCategory("all")
                    setFilterPriority("all")
                  }}
                  className="flex-1 border border-outline-variant px-3 py-2.5 text-[11px] font-bold uppercase tracking-wider"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setFiltersOpen(false)}
                  className="flex-1 bg-primary px-3 py-2.5 text-[11px] font-bold uppercase tracking-wider text-white"
                >
                  Terapkan
                </button>
              </div>
            </div>
          </div>
        )}

        {detailId && (
          <TicketDetail
            key={`${detailId}-${detailVersion}`}
            ticketId={detailId}
            me={me}
            employees={employees}
            onClose={closeDetail}
            onChanged={() => fetchTickets()}
            onEdit={(ticket) => setForm({ mode: "edit", ticket })}
            onDeleted={() => {
              closeDetail()
              fetchTickets()
              setToast("Tiket dihapus.")
            }}
          />
        )}

        {form && (
          <TicketForm
            mode={form.mode}
            ticket={form.ticket || null}
            prefill={form.prefill || null}
            employees={employees}
            me={me}
            onClose={closeForm}
            onSaved={handleSaved}
          />
        )}

        {toast && (
          <div className="fixed bottom-[max(5.5rem,calc(env(safe-area-inset-bottom)+4.5rem))] left-1/2 z-[90] w-[min(92vw,26rem)] -translate-x-1/2 border border-on-surface/20 bg-on-surface px-3.5 py-2.5 text-center text-[12px] font-medium text-white shadow-lg lg:bottom-8">
            {toast}
          </div>
        )}
      </div>
    </>
  )
}
