"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { formatIdDate } from "@/lib/formatDate"

type DayProject = {
  id: string
  couple: string
  slug: string
  date: string
  stage_label: string
  progress: number
  payment_status: string
  package_name: string
  total_amount: number
  paid_amount: number
  remaining_amount: number
}

type Schedule = {
  month: string
  today: string
  days: Record<string, DayProject[]>
  summary: { projects: number; unpaid: number; days: number }
}

const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"]
const MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
]

function pad(n: number): string {
  return String(n).padStart(2, "0")
}

function wibToday(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date())
}

function currentMonth(): string {
  return wibToday().slice(0, 7)
}

function shiftMonth(month: string, delta: number): string {
  const [year, index] = month.split("-").map(Number)
  const date = new Date(Date.UTC(year, index - 1 + delta, 1))
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}`
}

function monthLabel(month: string): string {
  const [year, index] = month.split("-").map(Number)
  return `${MONTHS[index - 1]} ${year}`
}

/** Monday-first cells for a month, padded so every row has seven days. */
function buildCells(month: string): (string | null)[] {
  const [year, index] = month.split("-").map(Number)
  const offset = (new Date(Date.UTC(year, index - 1, 1)).getUTCDay() + 6) % 7
  const total = new Date(Date.UTC(year, index, 0)).getUTCDate()
  const cells: (string | null)[] = Array.from({ length: offset }, () => null)
  for (let day = 1; day <= total; day += 1) cells.push(`${year}-${pad(index)}-${pad(day)}`)
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}

function rupiah(value: number | null | undefined): string {
  const amount = Number(value) || 0
  if (!amount) return "Rp0"
  return `Rp${amount.toLocaleString("id-ID")}`
}

function paymentBadge(status: string): { label: string; className: string } {
  if (status === "FULLY_PAID") return { label: "Lunas", className: "bg-emerald-50 text-emerald-700 border-emerald-200" }
  if (status === "PARTIAL_DP") return { label: "DP", className: "bg-amber-50 text-amber-700 border-amber-200" }
  return { label: "Belum bayar", className: "bg-rose-50 text-rose-700 border-rose-200" }
}

export default function OrganizerSchedulePage() {
  const [month, setMonth] = useState(currentMonth)
  const [data, setData] = useState<Schedule | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [selected, setSelected] = useState<string | null>(null)

  const load = useCallback(async (target: string) => {
    setLoading(true)
    setError("")
    try {
      const res = await fetch(`/api/organizer/schedule?month=${target}`, { cache: "no-store" })
      const body = await res.json()
      if (!res.ok) {
        setError(body.error || "Gagal memuat jadwal.")
        setData(null)
        return
      }
      setData(body)
    } catch {
      setError("Gagal memuat jadwal.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load(month)
  }, [load, month])

  const cells = useMemo(() => buildCells(month), [month])
  const today = data?.today || wibToday()
  const selectedProjects = selected ? data?.days[selected] || [] : []
  const isCurrentMonth = month === today.slice(0, 7)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mb-1 font-label-md text-[10px] uppercase tracking-[0.2em] text-brand-terracotta">Jadwal</p>
          <h1 className="font-headline-md text-2xl md:text-3xl">Kalender acara</h1>
          <p className="mt-1 text-[12px] text-brand-slate md:text-sm">
            Tanggal pernikahan, progres proyek, dan status pembayaran dalam satu bulan.
          </p>
        </div>
        <Link
          href="/organizer/app/projects"
          className="rounded-full bg-brand-terracotta px-4 py-2.5 text-[10px] font-label-md uppercase tracking-[0.14em] text-white"
        >
          Kelola proyek
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-2 md:gap-3">
        {[
          { label: "Proyek bulan ini", value: data?.summary.projects ?? 0 },
          { label: "Hari acara", value: data?.summary.days ?? 0 },
          { label: "Belum lunas", value: data?.summary.unpaid ?? 0 },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-brand-border bg-white p-3 md:p-4">
            <p className="text-[9px] font-label-md uppercase tracking-[0.14em] text-brand-slate md:text-[10px]">{stat.label}</p>
            <p className="mt-1 font-headline-sm text-xl md:text-2xl">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-brand-border bg-white">
        <div className="flex items-center justify-between gap-2 border-b border-brand-border p-3 md:p-4">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setMonth((current) => shiftMonth(current, -1))}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-border hover:bg-brand-cream"
              aria-label="Bulan sebelumnya"
            >
              <span className="material-symbols-outlined text-[20px]">chevron_left</span>
            </button>
            <button
              onClick={() => setMonth((current) => shiftMonth(current, 1))}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-border hover:bg-brand-cream"
              aria-label="Bulan berikutnya"
            >
              <span className="material-symbols-outlined text-[20px]">chevron_right</span>
            </button>
          </div>
          <p className="font-headline-sm text-base md:text-lg">{monthLabel(month)}</p>
          <button
            onClick={() => setMonth(currentMonth())}
            disabled={isCurrentMonth}
            className="rounded-full border border-brand-border px-3 py-2 text-[9px] font-label-md uppercase tracking-[0.12em] disabled:opacity-40 md:text-[10px]"
          >
            Bulan ini
          </button>
        </div>

        <div className="grid grid-cols-7 border-b border-brand-border bg-brand-cream/60">
          {WEEKDAYS.map((day) => (
            <div
              key={day}
              className="py-2 text-center text-[9px] font-label-md uppercase tracking-[0.1em] text-brand-slate md:text-[10px]"
            >
              {day}
            </div>
          ))}
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-brand-slate">Memuat jadwal…</div>
        ) : error ? (
          <div className="p-10 text-center text-sm text-rose-600">{error}</div>
        ) : (
          <div className="grid grid-cols-7">
            {cells.map((date, index) => {
              const entries = date ? data?.days[date] || [] : []
              const isToday = date === today
              const hasEvents = entries.length > 0
              return (
                <button
                  key={date || `blank-${index}`}
                  data-date={date || undefined}
                  onClick={() => date && hasEvents && setSelected(date)}
                  disabled={!date || !hasEvents}
                  className={`relative flex min-h-[68px] flex-col items-start justify-start border-b border-r border-brand-border p-1.5 text-left transition-colors md:min-h-[104px] md:p-2.5 ${
                    hasEvents ? "bg-[#FBEFEA] hover:bg-[#F7E4DC]" : "bg-white"
                  } ${!date ? "bg-brand-cream/40" : ""} ${isToday ? "ring-1 ring-inset ring-brand-terracotta" : ""}`}
                >
                  {date && (
                    <>
                      <span
                        className={`text-[11px] font-semibold md:text-[12px] ${
                          isToday ? "text-brand-terracotta" : "text-brand-charcoal"
                        }`}
                      >
                        {Number(date.slice(8))}
                      </span>
                      {hasEvents && (
                        <>
                          <span className="mt-1 flex h-5 w-5 items-center justify-center rounded-full bg-brand-terracotta text-[9px] font-semibold text-white md:hidden">
                            {entries.length}
                          </span>
                          <span className="mt-1 hidden w-fit rounded-full bg-brand-terracotta px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] text-white md:block">
                            {entries.length} proyek
                          </span>
                          <span className="mt-1 hidden truncate text-[10px] text-brand-slate md:block">
                            {entries[0].couple}
                            {entries.length > 1 ? ` +${entries.length - 1}` : ""}
                          </span>
                        </>
                      )}
                    </>
                  )}
                </button>
              )
            })}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-4 p-3 text-[9px] uppercase tracking-[0.12em] text-brand-slate md:p-4 md:text-[10px]">
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-brand-terracotta" aria-hidden /> Hari pernikahan
          </span>
          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-sm ring-1 ring-inset ring-brand-terracotta" aria-hidden /> Hari ini
          </span>
          <span className="ml-auto normal-case tracking-normal">Ketuk tanggal untuk melihat detail</span>
        </div>
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 md:items-center md:p-6"
          onClick={() => setSelected(null)}
          role="presentation"
        >
          <div
            className="flex max-h-[84vh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl md:max-w-lg md:rounded-3xl"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={`Acara ${formatIdDate(selected)}`}
          >
            <div className="border-b border-brand-border p-4 pb-3 md:p-5">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-brand-border md:hidden" aria-hidden />
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-label-md text-[9px] uppercase tracking-[0.16em] text-brand-terracotta">Acara</p>
                  <h2 className="mt-1 font-headline-sm text-xl">{formatIdDate(selected)}</h2>
                  <p className="mt-0.5 text-[11px] text-brand-slate">
                    {selectedProjects.length} proyek pada hari ini
                  </p>
                </div>
                <button
                  onClick={() => setSelected(null)}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-brand-border hover:bg-brand-cream"
                  aria-label="Tutup"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>
            </div>

            <div className="space-y-3 overflow-y-auto p-4 md:p-5" style={{ paddingBottom: "calc(1rem + env(safe-area-inset-bottom))" }}>
              {selectedProjects.map((project) => {
                const badge = paymentBadge(project.payment_status)
                return (
                  <Link
                    key={project.id}
                    href={`/organizer/app/projects/${project.id}`}
                    className="block rounded-2xl border border-brand-border p-4 hover:border-brand-terracotta/40 hover:bg-brand-cream/40"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{project.couple}</p>
                        <p className="mt-0.5 text-[10px] uppercase tracking-[0.12em] text-brand-slate">
                          {project.package_name}
                        </p>
                      </div>
                      <span className={`shrink-0 rounded-full border px-2 py-1 text-[9px] font-label-md uppercase tracking-[0.1em] ${badge.className}`}>
                        {badge.label}
                      </span>
                    </div>

                    <div className="mt-3">
                      <div className="flex items-center justify-between text-[10px] text-brand-slate">
                        <span>{project.stage_label}</span>
                        <span>{project.progress}%</span>
                      </div>
                      <div className="mt-1 h-1.5 rounded-full bg-brand-goldMuted/35">
                        <div className="h-full rounded-full bg-brand-terracotta" style={{ width: `${Math.min(100, Math.max(0, project.progress))}%` }} />
                      </div>
                    </div>

                    <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-brand-border pt-3 text-[10px] text-brand-slate">
                      <div>
                        <dt className="uppercase tracking-[0.1em]">Total</dt>
                        <dd className="mt-0.5 font-semibold text-brand-charcoal">{rupiah(project.total_amount)}</dd>
                      </div>
                      <div>
                        <dt className="uppercase tracking-[0.1em]">Dibayar</dt>
                        <dd className="mt-0.5 font-semibold text-brand-charcoal">{rupiah(project.paid_amount)}</dd>
                      </div>
                      <div>
                        <dt className="uppercase tracking-[0.1em]">Sisa</dt>
                        <dd className="mt-0.5 font-semibold text-brand-charcoal">{rupiah(project.remaining_amount)}</dd>
                      </div>
                    </dl>

                    <span className="mt-3 inline-flex items-center gap-1 text-[10px] font-label-md uppercase tracking-[0.12em] text-brand-terracotta">
                      Buka proyek
                      <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                    </span>
                  </Link>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
