"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { formatIdDate } from "@/lib/formatDate"

type Me = {
  member: { name: string | null; email: string; role: string }
  organization: { slug: string; name: string }
  counts: { active_projects: number; new_leads: number; active_packages: number }
}
type Dashboard = {
  kpis: {
    active_projects: number
    upcoming_30: number
    overdue_tasks: number
    pending_tasks: number
    new_leads: number
    pipeline_value: number
    draft_invitations: number
    unpaid_projects: number
    tasks_done: number
    tasks_total: number
  }
  upcoming: { id: string; couple: string; date: string; days_left: number; stage: string; progress: number; package_name: string; payment_status: string; is_published: boolean }[]
  leads: { id: string; name: string; phone: string; wedding_date: string | null; status: string; package_interest: string | null }[]
  attention: { kind: string; title: string; detail: string; href: string }[]
  package_mix: { name: string; count: number }[]
  payments: { unpaid: number; partial: number; paid: number }
  financials?: { total: number; paid: number; remaining: number }
}
type Site = { status: string; theme_id: string }

type DashboardFilters = { dateField: "project" | "wedding"; from: string; to: string }

function isoDay(date: Date): string {
  // Local calendar day: toISOString() would shift WIB midnight to the previous
  // UTC day and make "Bulan ini" start on the last day of the previous month.
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

function startOfMonth(): string {
  const now = new Date()
  return isoDay(new Date(now.getFullYear(), now.getMonth(), 1))
}

function dashboardQuery(filters: DashboardFilters): string {
  const params = new URLSearchParams()
  if (filters.from) params.set("from", filters.from)
  if (filters.to) params.set("to", filters.to)
  if (filters.dateField === "wedding") params.set("date_field", "wedding")
  return params.toString()
}

function rupiah(n: number | null | undefined): string {
  return `Rp${Math.round(Number(n) || 0).toLocaleString("id-ID")}`
}

/** Compact value for the three totals on a phone (Rp50 jt, Rp1,5 jt, Rp500 rb). */
function rupiahShort(n: number | null | undefined): string {
  const value = Math.round(Number(n) || 0)
  const compact = (divisor: number, suffix: string, digits: number) =>
    `Rp${(value / divisor).toLocaleString("id-ID", { maximumFractionDigits: digits })} ${suffix}`
  if (Math.abs(value) >= 1_000_000_000) return compact(1_000_000_000, "M", 1)
  if (Math.abs(value) >= 1_000_000) return compact(1_000_000, "jt", 1)
  if (Math.abs(value) >= 1_000) return compact(1_000, "rb", 0)
  return `Rp${value}`
}

const KPI_ICON: Record<string, string> = {
  active: "view_timeline",
  upcoming: "event",
  overdue: "warning",
  leads: "forum",
  pipeline: "payments",
  draft: "public",
}

export default function OrganizerDashboardPage() {
  const [me, setMe] = useState<Me | null>(null)
  const [data, setData] = useState<Dashboard | null>(null)
  const [site, setSite] = useState<Site | null>(null)
  const [loading, setLoading] = useState(true)
  const [applied, setApplied] = useState<DashboardFilters>({ dateField: "project", from: startOfMonth(), to: isoDay(new Date()) })
  const [dateField, setDateField] = useState<"project" | "wedding">("project")
  const [dateFrom, setDateFrom] = useState(startOfMonth())
  const [dateTo, setDateTo] = useState(isoDay(new Date()))
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    let alive = true
    Promise.all([
      fetch("/api/organizer/me", { cache: "no-store" }).then((r) => r.json()),
      fetch(`/api/organizer/dashboard?${dashboardQuery({ dateField: "project", from: startOfMonth(), to: isoDay(new Date()) })}`, { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/organizer/site", { cache: "no-store" }).then((r) => r.json()),
    ])
      .then(([meData, dashData, siteData]) => {
        if (!alive) return
        setMe(meData)
        setData(dashData)
        setSite(siteData.site || null)
      })
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [])

  async function applyFilters(next: DashboardFilters) {
    setRefreshing(true)
    try {
      const res = await fetch(`/api/organizer/dashboard?${dashboardQuery(next)}`, { cache: "no-store" })
      const nextData = await res.json()
      if (res.ok) {
        setData(nextData)
        setApplied(next)
      }
    } finally {
      setRefreshing(false)
    }
  }

  const checklist = useMemo(() => {
    if (!me) return []
    return [
      { done: site?.status === "published", label: "Publikasikan website", href: "/organizer/app/site" },
      { done: me.counts.active_packages > 0, label: "Buat paket pertama", href: "/organizer/app/packages" },
      { done: me.counts.active_projects > 0, label: "Tambah klien pertama", href: "/organizer/app/projects" },
      { done: (me.counts.active_projects || 0) > 0, label: "Bagikan link portal ke klien", href: "/organizer/app/projects" },
    ]
  }, [me, site])

  if (loading || !me || !data) return <p className="text-sm text-brand-slate">Memuat dashboard…</p>

  const kpis = [
    { key: "active", label: "Proyek aktif", value: data.kpis.active_projects, hint: "klien berjalan" },
    { key: "upcoming", label: "Acara 30 hari", value: data.kpis.upcoming_30, hint: "perlu persiapan" },
    { key: "overdue", label: "Task terlambat", value: data.kpis.overdue_tasks, hint: "ikuti tindakan", danger: data.kpis.overdue_tasks > 0 },
    { key: "leads", label: "Lead baru", value: data.kpis.new_leads, hint: "belum dihubungi" },
    { key: "pipeline", label: "Nilai pipeline", value: rupiah(data.kpis.pipeline_value), hint: "total harga proyek" },
    { key: "draft", label: "Undangan draft", value: data.kpis.draft_invitations, hint: "belum publish" },
  ]

  const totalPayments = data.payments.unpaid + data.payments.partial + data.payments.paid || 1
  const financials = data.financials || { total: data.kpis.pipeline_value, paid: 0, remaining: data.kpis.pipeline_value }
  const todayIso = isoDay(new Date())
  const isThisMonth = applied.from === startOfMonth() && applied.to === todayIso && applied.dateField === "project"
  const isAllTime = !applied.from && !applied.to

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-label-md text-[10px] uppercase tracking-[0.2em] text-brand-terracotta mb-2">Dashboard</p>
          <h1 className="font-headline-md text-3xl md:text-4xl">Halo, {me.member.name || me.member.email.split("@")[0]}.</h1>
          <p className="mt-2 text-sm text-brand-slate">Insight proyek, lead, dan pembayaran {me.organization.name}.</p>
        </div>
        <div className="cta-stack sm:flex sm:flex-wrap">
          <Link href="/organizer/app/projects" className="bg-brand-terracotta text-white px-4 py-2.5 text-[10px] font-label-md uppercase tracking-[0.14em]">+ Proyek baru</Link>
          <Link href="/organizer/app/site" className="border border-brand-border px-4 py-2.5 text-[10px] font-label-md uppercase tracking-[0.14em] hover:bg-white">Edit website</Link>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        {kpis.map((kpi) => (
          <div key={kpi.key} className={`border bg-white p-4 ${kpi.danger ? "border-red-200" : "border-brand-border"}`}>
            <div className="flex items-center justify-between gap-2">
              <p className="font-label-md text-[9px] uppercase tracking-[0.14em] text-brand-slate">{kpi.label}</p>
              <span className={`material-symbols-outlined text-[17px] ${kpi.danger ? "text-red-600" : "text-brand-terracotta"}`}>{KPI_ICON[kpi.key]}</span>
            </div>
            <p className={`font-headline-md text-xl md:text-2xl mt-2 truncate ${kpi.danger ? "text-red-700" : ""}`}>{kpi.value}</p>
            <p className="text-[10px] text-brand-slate mt-0.5">{kpi.hint}</p>
          </div>
        ))}
      </div>

      {checklist.some((c) => !c.done) && (
        <section className="border border-brand-border bg-white p-4 md:p-5">
          <div className="flex items-center justify-between gap-3 mb-3">
            <h2 className="font-headline-sm text-lg md:text-xl">Siapkan organizer Anda</h2>
            <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">{checklist.filter((c) => c.done).length}/{checklist.length}</span>
          </div>
          <div className="grid gap-2 md:grid-cols-2">
            {checklist.map((item) => (
              <Link key={item.label} href={item.href} className={`flex items-center gap-3 border px-3 py-3 text-sm ${item.done ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-brand-border hover:bg-brand-cream"}`}>
                <span className="material-symbols-outlined text-[18px]">{item.done ? "check_circle" : "schedule"}</span>
                <span className="flex-1">{item.label}</span>
                {!item.done && <span className="material-symbols-outlined text-[16px] text-brand-slate">arrow_forward</span>}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="overflow-hidden border border-brand-border bg-white">
        <div className="p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-label-md text-[10px] uppercase tracking-[0.2em] text-brand-slate">Ringkasan</p>
              <h2 className="mt-1 font-headline-sm text-lg md:text-xl">Total, dibayar, dan sisa</h2>
              <p className="mt-1 text-[11px] leading-5 text-brand-slate">
                {isThisMonth
                  ? "Bulan ini"
                  : applied.from || applied.to
                    ? `${applied.dateField === "wedding" ? "Tanggal acara" : "Tanggal proyek"}${applied.from ? ` dari ${formatIdDate(applied.from)}` : ""}${applied.to ? ` sampai ${formatIdDate(applied.to)}` : ""}`
                    : "Semua waktu"}
                {" · "}filter ini juga dipakai untuk Excel.
              </p>
            </div>
            <a
              href={`/api/organizer/projects/export${dashboardQuery(applied) ? `?${dashboardQuery(applied)}` : ""}`}
              className="hidden shrink-0 items-center gap-2 border border-brand-border px-4 py-2.5 text-[10px] font-label-md uppercase tracking-[0.14em] hover:bg-brand-cream sm:inline-flex"
            >
              <span className="material-symbols-outlined text-[15px]">download</span>
              Unduh Excel
            </a>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-end">
            <label className="col-span-2 block sm:w-[200px]">
              <span className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">Jenis tanggal</span>
              <select
                value={dateField}
                onChange={(e) => setDateField(e.target.value === "wedding" ? "wedding" : "project")}
                className="mt-1 w-full border border-brand-border bg-white px-3 py-2.5 text-sm focus:border-brand-terracotta focus:ring-0"
              >
                <option value="project">Tanggal proyek</option>
                <option value="wedding">Tanggal acara / deadline</option>
              </select>
            </label>
            <label className="block min-w-0">
              <span className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">Dari</span>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="mt-1 w-full min-w-0 border border-brand-border bg-white px-2.5 py-2.5 text-[13px] focus:border-brand-terracotta focus:ring-0 sm:w-[160px] sm:text-sm"
              />
            </label>
            <label className="block min-w-0">
              <span className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">Sampai</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="mt-1 w-full min-w-0 border border-brand-border bg-white px-2.5 py-2.5 text-[13px] focus:border-brand-terracotta focus:ring-0 sm:w-[160px] sm:text-sm"
              />
            </label>
            <button
              type="button"
              onClick={() => applyFilters({ dateField, from: dateFrom, to: dateTo })}
              disabled={refreshing}
              className="col-span-2 bg-brand-terracotta px-4 py-2.5 text-[10px] font-label-md uppercase tracking-[0.14em] text-white disabled:opacity-50 sm:col-span-1"
            >
              {refreshing ? "Memuat…" : "Terapkan"}
            </button>
            <div className="col-span-2 grid grid-cols-2 gap-2 sm:col-span-1 sm:flex">
              <button
                type="button"
                onClick={() => {
                  const from = startOfMonth()
                  const to = isoDay(new Date())
                  setDateField("project")
                  setDateFrom(from)
                  setDateTo(to)
                  applyFilters({ dateField: "project", from, to })
                }}
                className={`px-3 py-2.5 text-[10px] font-label-md uppercase tracking-[0.14em] ${
                  isThisMonth ? "border border-brand-terracotta bg-brand-terracotta/5 text-brand-terracotta" : "border border-brand-border hover:bg-brand-cream"
                }`}
              >
                Bulan ini
              </button>
              <button
                type="button"
                onClick={() => {
                  setDateFrom("")
                  setDateTo("")
                  applyFilters({ dateField, from: "", to: "" })
                }}
                className={`px-3 py-2.5 text-[10px] font-label-md uppercase tracking-[0.14em] ${
                  isAllTime ? "border border-brand-terracotta bg-brand-terracotta/5 text-brand-terracotta" : "border border-brand-border hover:bg-brand-cream"
                }`}
              >
                Semua waktu
              </button>
            </div>
            <a
              href={`/api/organizer/projects/export${dashboardQuery(applied) ? `?${dashboardQuery(applied)}` : ""}`}
              className="col-span-2 inline-flex items-center justify-center gap-2 border border-brand-border px-4 py-2.5 text-[10px] font-label-md uppercase tracking-[0.14em] hover:bg-brand-cream sm:hidden"
            >
              <span className="material-symbols-outlined text-[15px]">download</span>
              Unduh Excel
            </a>
          </div>
        </div>

        <div className="grid grid-cols-3 divide-x divide-brand-border border-t border-brand-border">
          {[
            { label: "Total", value: financials.total },
            { label: "Dibayar", value: financials.paid },
            { label: "Sisa", value: financials.remaining },
          ].map((item) => (
            <div key={item.label} className="min-w-0 p-3 sm:p-4">
              <p className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">{item.label}</p>
              <p className="mt-1 break-words font-headline-sm text-[15px] leading-tight tabular-nums sm:text-xl">
                <span className="sm:hidden">{rupiahShort(item.value)}</span>
                <span className="hidden sm:inline">{rupiah(item.value)}</span>
              </p>
            </div>
          ))}
        </div>

        <div className="grid gap-4 border-t border-brand-border p-4 md:grid-cols-2 sm:p-5">
          <div>
            <p className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Pembayaran</p>
            <div className="mt-2 flex h-3 overflow-hidden rounded-full bg-brand-goldMuted/20">
              <div className="bg-emerald-600" style={{ width: `${(data.payments.paid / totalPayments) * 100}%` }} />
              <div className="bg-amber-500" style={{ width: `${(data.payments.partial / totalPayments) * 100}%` }} />
              <div className="bg-red-400" style={{ width: `${(data.payments.unpaid / totalPayments) * 100}%` }} />
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2 text-[10px] text-brand-slate">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-600" aria-hidden />
                Lunas {data.payments.paid}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 shrink-0 rounded-full bg-amber-500" aria-hidden />
                DP {data.payments.partial}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 shrink-0 rounded-full bg-red-400" aria-hidden />
                Belum bayar {data.payments.unpaid}
              </span>
            </div>
          </div>
          {data.package_mix.length > 0 && (
            <div className="mt-5 border-t border-brand-border pt-4">
              <p className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Paket terlaris</p>
              <div className="mt-2 space-y-2">
                {data.package_mix.map((pkg) => {
                  const max = data.package_mix[0]?.count || 1
                  return (
                    <div key={pkg.name}>
                      <div className="flex items-center justify-between gap-2 text-[11px]"><span className="truncate">{pkg.name}</span><span className="text-brand-slate">{pkg.count}</span></div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-brand-goldMuted/30"><div className="h-full rounded-full bg-brand-terracotta" style={{ width: `${(pkg.count / max) * 100}%` }} /></div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      <div className="grid gap-5">
        <section className="border border-brand-border bg-white">
          <div className="flex items-center justify-between px-4 py-3 border-b border-brand-border">
            <h2 className="font-headline-sm text-lg">Butuh perhatian</h2>
            <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">{data.attention.length}</span>
          </div>
          {data.attention.length === 0 ? (
            <p className="p-5 text-sm text-brand-slate">Tidak ada hal mendesak. Semua proyek terlihat terkendali.</p>
          ) : (
            <div className="divide-y divide-brand-border">
              {data.attention.map((item, i) => (
                <Link key={`${item.kind}-${i}`} href={item.href} className="flex items-center gap-3 px-4 py-3 hover:bg-brand-cream">
                  <span className={`w-8 h-8 shrink-0 flex items-center justify-center ${item.kind === "overdue" || item.kind === "payment" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"}`}>
                    <span className="material-symbols-outlined text-[17px]">{item.kind === "payment" ? "payments" : item.kind === "invitation" ? "public" : item.kind === "stale" ? "schedule" : "warning"}</span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] font-semibold">{item.title}</p>
                    <p className="text-[11px] text-brand-slate truncate">{item.detail}</p>
                  </div>
                  <span className="material-symbols-outlined text-[16px] text-brand-slate">chevron_right</span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="border border-brand-border bg-white">
        <div className="flex items-center justify-between px-4 py-3 border-b border-brand-border">
          <h2 className="font-headline-sm text-lg">Acara terdekat</h2>
          <Link href="/organizer/app/projects" className="text-[10px] font-label-md uppercase tracking-widest text-brand-terracotta">Semua proyek</Link>
        </div>
        {data.upcoming.length === 0 ? (
          <div className="p-5 text-sm text-brand-slate">Belum ada acara mendatang. <Link href="/organizer/app/projects" className="text-brand-terracotta underline">Tambah klien</Link>.</div>
        ) : (
          <div className="grid gap-3 p-3 sm:grid-cols-2 xl:grid-cols-3">
            {data.upcoming.map((p) => (
              <Link key={p.id} href={`/organizer/app/projects/${p.id}`} className="border border-brand-border p-4 hover:bg-brand-cream">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-body-md font-semibold text-sm truncate">{p.couple}</p>
                    <p className="text-[11px] text-brand-slate">{formatIdDate(p.date)}</p>
                  </div>
                  <span className="shrink-0 border border-brand-terracotta/30 bg-brand-terracotta/5 px-2 py-1 text-[10px] font-label-md uppercase tracking-widest text-brand-terracotta">
                    {p.days_left === 0 ? "Hari-H" : `H-${p.days_left}`}
                  </span>
                </div>
                <p className="mt-2 text-[11px] text-brand-slate truncate">{p.package_name}</p>
                <div className="mt-2 flex items-center justify-between text-[10px] uppercase tracking-widest text-brand-slate">
                  <span>{p.stage}</span><span>{p.progress}%</span>
                </div>
                <div className="mt-1 h-1.5 bg-brand-goldMuted/30"><div className="h-full bg-brand-terracotta" style={{ width: `${p.progress}%` }} /></div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="border border-brand-border bg-white">
        <div className="flex items-center justify-between px-4 py-3 border-b border-brand-border">
          <h2 className="font-headline-sm text-lg">Lead terbaru</h2>
          <Link href="/organizer/app/leads" className="text-[10px] font-label-md uppercase tracking-widest text-brand-terracotta">Semua lead</Link>
        </div>
        {data.leads.length === 0 ? (
          <p className="p-5 text-sm text-brand-slate">Belum ada inquiry dari website.</p>
        ) : (
          <div className="divide-y divide-brand-border">
            {data.leads.map((lead) => (
              <Link key={lead.id} href={`/organizer/app/leads`} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-brand-cream">
                <div className="min-w-0">
                  <p className="font-body-md font-semibold text-sm truncate">{lead.name}</p>
                  <p className="text-[11px] text-brand-slate truncate">{lead.phone}{lead.wedding_date ? ` · ${formatIdDate(lead.wedding_date)}` : ""}{lead.package_interest ? ` · ${lead.package_interest}` : ""}</p>
                </div>
                <span className={`shrink-0 border px-2 py-1 text-[9px] font-label-md uppercase tracking-widest ${lead.status === "new" ? "border-brand-terracotta/30 bg-brand-terracotta/5 text-brand-terracotta" : "border-brand-border text-brand-slate"}`}>{lead.status}</span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
