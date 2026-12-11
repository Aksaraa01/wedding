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
const MONTHS_SHORT = ["JAN", "FEB", "MAR", "APR", "MEI", "JUN", "JUL", "AGU", "SEP", "OKT", "NOV", "DES"]

const PAYMENT = {
  FULLY_PAID: { label: "Lunas", dot: "bg-emerald-500", chip: "bg-emerald-50 text-emerald-700 border-emerald-200", accent: "border-l-emerald-500" },
  PARTIAL_DP: { label: "DP", dot: "bg-amber-400", chip: "bg-amber-50 text-amber-700 border-amber-200", accent: "border-l-amber-400" },
  UNPAID: { label: "Belum bayar", dot: "bg-rose-400", chip: "bg-rose-50 text-rose-700 border-rose-200", accent: "border-l-rose-400" },
} as const

function paymentOf(status: string) {
  return PAYMENT[status as keyof typeof PAYMENT] || PAYMENT.UNPAID
}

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

function initials(couple: string): string {
  const parts = couple.split("&").map((part) => part.trim()).filter(Boolean)
  if (parts.length >= 2) return `${parts[0][0] || ""}${parts[1][0] || ""}`.toUpperCase()
  return couple.slice(0, 2).toUpperCase()
}

const AVATAR = [
  "bg-[#B34E3F]",
  "bg-[#8C6A3F]",
  "bg-[#3F6A5C]",
  "bg-[#4C5B7A]",
  "bg-[#7A4C63]",
]

function avatarColor(seed: string): string {
  let total = 0
  for (let i = 0; i < seed.length; i += 1) total += seed.charCodeAt(i)
  return AVATAR[total % AVATAR.length]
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
  const [year, monthIndex] = month.split("-").map(Number)

  const upcoming = useMemo(() => {
    const entries = Object.entries(data?.days || {}).flatMap(([date, projects]) =>
      projects.map((project) => ({ ...project, date })),
    )
    const ordered = entries.sort((a, b) => a.date.localeCompare(b.date))
    const fromToday = ordered.filter((project) => project.date >= today)
    return (fromToday.length ? fromToday : ordered).slice(0, 6)
  }, [data, today])

  return (
    <div className="space-y-4 md:space-y-5">
      <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#C05A48] via-[#A94737] to-[#6E2A22] p-5 text-white shadow-[0_24px_60px_-28px_rgba(140,50,38,0.8)] md:p-7">
        <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/10 blur-2xl" aria-hidden />
        <div className="pointer-events-none absolute -bottom-20 left-10 h-40 w-40 rounded-full bg-black/10 blur-2xl" aria-hidden />
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-10 right-3 hidden font-display-lg text-[150px] leading-none text-white/10 md:block"
        >
          {pad(monthIndex)}
        </span>
        <div className="relative">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[9px] font-label-md uppercase tracking-[0.22em] text-white/65 md:text-[10px]">Jadwal</p>
              <h1 className="mt-1.5 font-headline-md text-[28px] leading-none md:text-4xl">
                {MONTHS[monthIndex - 1]} {year}
              </h1>
              <p className="mt-2 text-[12px] text-white/75">
                {data?.summary.days ?? 0} hari acara · {data?.summary.projects ?? 0} proyek
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setMonth(currentMonth())}
                disabled={isCurrentMonth}
                className="whitespace-nowrap rounded-full border border-white/30 px-3 py-1.5 text-[9px] font-label-md uppercase tracking-[0.12em] text-white/90 disabled:opacity-40"
              >
                Hari ini
              </button>
              <button
                onClick={() => setMonth((current) => shiftMonth(current, -1))}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 backdrop-blur transition-colors hover:bg-white/25"
                aria-label="Bulan sebelumnya"
              >
                <span className="material-symbols-outlined text-[20px]">chevron_left</span>
              </button>
              <button
                onClick={() => setMonth((current) => shiftMonth(current, 1))}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 backdrop-blur transition-colors hover:bg-white/25"
                aria-label="Bulan berikutnya"
              >
                <span className="material-symbols-outlined text-[20px]">chevron_right</span>
              </button>
            </div>
          </div>

          <div className="mt-5 grid max-w-md grid-cols-3 gap-2">
            {[
              { label: "Proyek", value: data?.summary.projects ?? 0 },
              { label: "Hari acara", value: data?.summary.days ?? 0 },
              { label: "Belum lunas", value: data?.summary.unpaid ?? 0 },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl bg-white/12 p-3 backdrop-blur">
                <p className="text-[8px] font-label-md uppercase tracking-[0.14em] text-white/65 md:text-[9px]">{stat.label}</p>
                <p className="mt-1 font-headline-sm text-xl leading-none md:text-2xl">{stat.value}</p>
              </div>
            ))}
          </div>

          <p className="mt-4 text-[10px] text-white/60">Ketuk tanggal berwarna untuk melihat detail acara.</p>
        </div>
      </section>

      {upcoming.length > 0 && (
        <section className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
          {upcoming.map((project) => {
            const payment = paymentOf(project.payment_status)
            const [dateYear, dateMonth, dateDay] = project.date.split("-").map(Number)
            return (
              <button
                key={`${project.id}-${project.date}`}
                onClick={() => setSelected(project.date)}
                className="w-[76vw] shrink-0 snap-start rounded-2xl border border-brand-border bg-white p-3 text-left shadow-sm transition-shadow hover:shadow-md sm:w-[46vw] md:w-[260px]"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-brand-terracotta/10 text-brand-terracotta">
                    <span className="text-[8px] font-label-md uppercase tracking-widest">{MONTHS_SHORT[dateMonth - 1]}</span>
                    <span className="text-[15px] font-semibold leading-none">{dateDay}</span>
                    <span className="sr-only">{dateYear}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold">{project.couple}</p>
                    <p className="mt-0.5 truncate text-[10px] text-brand-slate">
                      {project.stage_label} · {project.progress}%
                    </p>
                  </div>
                  <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[8px] font-label-md uppercase tracking-[0.08em] ${payment.chip}`}>
                    {payment.label}
                  </span>
                </div>
              </button>
            )
          })}
        </section>
      )}

      <section className="rounded-[26px] border border-brand-border bg-white p-3 shadow-sm md:p-5">
        <div className="grid grid-cols-7 pb-1">
          {WEEKDAYS.map((day, index) => (
            <div
              key={day}
              className={`pb-2 text-center text-[9px] font-label-md uppercase tracking-[0.1em] md:text-[10px] ${
                index >= 5 ? "text-brand-terracotta/70" : "text-brand-slate"
              }`}
            >
              {day}
            </div>
          ))}
        </div>

        {loading ? (
          <div className="flex min-h-[280px] items-center justify-center text-sm text-brand-slate">Memuat jadwal…</div>
        ) : error ? (
          <div className="flex min-h-[280px] items-center justify-center text-sm text-rose-600">{error}</div>
        ) : (
          <div className="grid grid-cols-7 gap-y-1">
            {cells.map((date, index) => {
              const entries = date ? data?.days[date] || [] : []
              const isToday = date === today
              const hasEvents = entries.length > 0
              const dayNumber = date ? Number(date.slice(8)) : null
              return (
                <button
                  key={date || `blank-${index}`}
                  data-date={date || undefined}
                  onClick={() => date && hasEvents && setSelected(date)}
                  disabled={!date || !hasEvents}
                  className={`flex flex-col items-center gap-1 rounded-2xl px-0.5 py-1.5 transition-colors md:py-2 ${
                    hasEvents ? "hover:bg-brand-terracotta/[0.06]" : ""
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-[12px] md:h-10 md:w-10 md:text-[14px] ${
                      hasEvents
                        ? "bg-brand-terracotta font-semibold text-white shadow-[0_6px_14px_-6px_rgba(179,78,63,0.9)]"
                        : isToday
                          ? "font-semibold text-brand-terracotta ring-2 ring-inset ring-brand-terracotta"
                          : date
                            ? "text-brand-charcoal"
                            : ""
                    }`}
                  >
                    {dayNumber ?? ""}
                  </span>
                  {hasEvents ? (
                    <span className="flex items-center gap-0.5">
                      {entries.slice(0, 3).map((project) => (
                        <span key={project.id} className={`h-1.5 w-1.5 rounded-full ${paymentOf(project.payment_status).dot}`} />
                      ))}
                    </span>
                  ) : (
                    <span className="h-1.5" aria-hidden />
                  )}
                  {hasEvents && (
                    <span className="hidden max-w-full truncate text-[9px] text-brand-slate md:block">
                      {entries[0].couple}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        )}

        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-brand-border px-1 pt-3 text-[9px] text-brand-slate">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-brand-terracotta" aria-hidden />
            Hari acara
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden />
            Lunas
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-400" aria-hidden />
            DP
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-400" aria-hidden />
            Belum bayar
          </span>
          <Link href="/organizer/app/projects" className="ml-auto text-[9px] font-label-md uppercase tracking-[0.1em] text-brand-terracotta">
            Semua proyek
          </Link>
        </div>
      </section>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 md:items-center md:p-6"
          onClick={() => setSelected(null)}
          role="presentation"
        >
          <div
            className="flex max-h-[88vh] w-full flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl md:max-w-lg md:rounded-3xl"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={`Acara ${formatIdDate(selected)}`}
          >
            <div className="relative bg-gradient-to-br from-[#C05A48] via-[#A94737] to-[#6E2A22] p-4 pb-5 text-white md:p-5">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/40 md:hidden" aria-hidden />
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[9px] font-label-md uppercase tracking-[0.18em] text-white/65">Acara</p>
                  <h2 className="mt-1 font-headline-sm text-xl">{formatIdDate(selected)}</h2>
                  <p className="mt-0.5 text-[11px] text-white/70">{selectedProjects.length} proyek pada hari ini</p>
                </div>
                <button
                  onClick={() => setSelected(null)}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 transition-colors hover:bg-white/25"
                  aria-label="Tutup"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>
            </div>

            <div
              className="space-y-3 overflow-y-auto bg-brand-cream/40 p-4 md:p-5"
              style={{ paddingBottom: "calc(1rem + env(safe-area-inset-bottom))" }}
            >
              {selectedProjects.map((project) => {
                const payment = paymentOf(project.payment_status)
                return (
                  <Link
                    key={project.id}
                    href={`/organizer/app/projects/${project.id}`}
                    className={`block rounded-2xl border border-brand-border border-l-4 bg-white p-4 transition-shadow hover:shadow-md ${payment.accent}`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold text-white ${avatarColor(project.id)}`}
                      >
                        {initials(project.couple)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[14px] font-semibold">{project.couple}</p>
                        <p className="mt-0.5 truncate text-[10px] uppercase tracking-[0.1em] text-brand-slate">
                          {project.package_name}
                        </p>
                      </div>
                      <span className={`shrink-0 rounded-full border px-2 py-1 text-[9px] font-label-md uppercase tracking-[0.08em] ${payment.chip}`}>
                        {payment.label}
                      </span>
                    </div>

                    <div className="mt-3">
                      <div className="flex items-center justify-between text-[10px] text-brand-slate">
                        <span>{project.stage_label}</span>
                        <span className="font-semibold text-brand-charcoal">{project.progress}%</span>
                      </div>
                      <div className="mt-1 h-1.5 rounded-full bg-brand-goldMuted/30">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#C05A48] to-[#B34E3F]"
                          style={{ width: `${Math.min(100, Math.max(0, project.progress))}%` }}
                        />
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-brand-cream/70 p-2.5 text-[10px] text-brand-slate">
                      <div>
                        <p className="uppercase tracking-[0.1em]">Total</p>
                        <p className="mt-0.5 text-[11px] font-semibold text-brand-charcoal">{rupiah(project.total_amount)}</p>
                      </div>
                      <div>
                        <p className="uppercase tracking-[0.1em]">Dibayar</p>
                        <p className="mt-0.5 text-[11px] font-semibold text-brand-charcoal">{rupiah(project.paid_amount)}</p>
                      </div>
                      <div>
                        <p className="uppercase tracking-[0.1em]">Sisa</p>
                        <p className="mt-0.5 text-[11px] font-semibold text-brand-charcoal">{rupiah(project.remaining_amount)}</p>
                      </div>
                    </div>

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
