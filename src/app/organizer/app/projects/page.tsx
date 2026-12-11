"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { copyPlainText } from "@/lib/clipboard"
import { formatIdDate } from "@/lib/formatDate"
import { coupleLabel } from "@/lib/projectName"
import { DEFAULT_WO_STAGES, woStageLabel, woStageProgress, type WoStage } from "@/lib/woStages"

type Project = {
  id: string
  bride_name: string
  groom_name: string
  slug: string
  estimated_wedding_date: string
  estimated_guest_count: number
  wo_stage: string
  wo_progress: number
  wo_project_price: number | null
  total_project_cost?: number | null
  dp_amount?: number | null
  payment_status: string
  is_published: boolean
  created_at: string
  package_name?: string
  total_amount?: number
  paid_amount?: number
  remaining_amount?: number
  stage_label?: string
  tasks_done?: number
  tasks_total?: number
  wo_packages: { id: string; name: string; price: number } | { id: string; name: string; price: number }[] | null
}
type Package = { id: string; name: string; price: number; is_active: boolean }
type DateConflict = {
  id: string
  couple: string
  package_name: string
  stage_label: string
  progress: number
  payment_status: string
}

type Lead = { id: string; bride_name: string | null; groom_name: string | null; name: string; phone: string; wedding_date: string | null; guest_count: number | null; package_interest: string | null }
type Created = {
  project: Project
  claim?: { path: string; expires_at: string }
  client: { phone: string; email: string | null; pin: string | null; is_new_user: boolean }
  links: { portal_path: string; invitation_path: string }
}

function pkgOf(p: Project) {
  return Array.isArray(p.wo_packages) ? p.wo_packages[0] : p.wo_packages
}

function rupiah(n: number | null | undefined) {
  return `Rp${Math.round(Number(n) || 0).toLocaleString("id-ID")}`
}

export default function OrganizerProjectsPage() {
  const searchParams = useSearchParams()
  const leadId = searchParams.get("lead") || ""
  const [projects, setProjects] = useState<Project[]>([])
  const [packages, setPackages] = useState<Package[]>([])
  const [stages, setStages] = useState<WoStage[]>(DEFAULT_WO_STAGES)
  const [leads, setLeads] = useState<Lead[]>([])
  const [prefillDone, setPrefillDone] = useState("")
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [filter, setFilter] = useState("all")
  const [dateField, setDateField] = useState<"project" | "wedding">("project")
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [applied, setApplied] = useState<{ dateField: "project" | "wedding"; from: string; to: string }>({
    dateField: "project",
    from: "",
    to: "",
  })
  const [open, setOpen] = useState(false)
  const [dateConflicts, setDateConflicts] = useState<{ date: string; projects: DateConflict[] } | null>(null)
  const [conflictSeen, setConflictSeen] = useState("")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [created, setCreated] = useState<Created | null>(null)
  const [form, setForm] = useState({
    name: "",
    wedding_date: "",
    guest_count: 200,
    whatsapp: "",
    wo_package_id: "",
    payment_status: "UNPAID",
    dp_amount: 0,
    payment_method: "",
    payment_note: "",
    paid_at: "",
  })

  async function loadMeta() {
    const [pkgRes, leadRes] = await Promise.all([
      fetch("/api/organizer/packages", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/organizer/leads", { cache: "no-store" }).then((r) => r.json()),
    ])
    setPackages((pkgRes.packages || []).filter((p: Package) => p.is_active))
    setLeads(leadRes.leads || [])
  }

  async function loadProjects(
    filters: { dateField: "project" | "wedding"; from: string; to: string },
    targetPage = 1,
    append = false,
  ) {
    if (append) setLoadingMore(true)
    else setLoading(true)
    const params = new URLSearchParams()
    if (filters.from) params.set("from", filters.from)
    if (filters.to) params.set("to", filters.to)
    if (filters.dateField === "wedding") params.set("date_field", "wedding")
    params.set("page", String(targetPage))
    params.set("limit", "50")
    const res = await fetch(`/api/organizer/projects?${params.toString()}`, { cache: "no-store" })
    const data = await res.json()
    if (!res.ok) {
      setError(data.error || "Gagal memuat proyek")
      setLoading(false)
      setLoadingMore(false)
      return
    }
    const incoming = data.projects || []
    setProjects((prev) => (append ? [...prev, ...incoming] : incoming))
    setStages(data.stages?.length ? data.stages : DEFAULT_WO_STAGES)
    setHasMore(Boolean(data.has_more))
    setPage(targetPage)
    setLoading(false)
    setLoadingMore(false)
  }

  useEffect(() => {
    loadMeta()
  }, [])

  useEffect(() => {
    loadProjects(applied)
  }, [applied])

  useEffect(() => {
    if (!leadId || loading || prefillDone === leadId) return
    const lead = leads.find((l) => l.id === leadId)
    if (!lead) return
    const pkg = packages.find((p) => p.name === lead.package_interest)
    setForm({
      name: lead.name,
      wedding_date: lead.wedding_date || "",
      guest_count: lead.guest_count || 200,
      whatsapp: lead.phone || "",
      wo_package_id: pkg?.id || "",
      payment_status: "UNPAID",
      dp_amount: 0,
      payment_method: "",
      payment_note: "",
      paid_at: "",
    })
    setPrefillDone(leadId)
    setOpen(true)
    if (lead.wedding_date) checkEventDate(lead.wedding_date)
  }, [leadId, leads, packages, loading, prefillDone])

  async function checkEventDate(value: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value === conflictSeen) return
    try {
      const res = await fetch(`/api/organizer/projects/date-check?date=${value}`, { cache: "no-store" })
      if (!res.ok) return
      const data = await res.json()
      if ((data.projects || []).length > 0) setDateConflicts({ date: value, projects: data.projects })
    } catch {
      // The date check is advisory; a failed lookup must never block creation.
    }
  }

  function dismissDateConflict() {
    if (dateConflicts) setConflictSeen(dateConflicts.date)
    setDateConflicts(null)
  }

  const filtered = useMemo(() => {
    if (filter === "all") return projects
    return projects.filter((p) => p.wo_stage === filter)
  }, [projects, filter])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    if (!form.wo_package_id) {
      setError("Pilih paket organizer terlebih dahulu.")
      return
    }
    setSaving(true)
    try {
      const res = await fetch("/api/organizer/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Gagal membuat proyek")
      setCreated(data)
      setOpen(false)
      setForm({
        name: "",
        wedding_date: "",
        guest_count: 200,
        whatsapp: "",
        wo_package_id: "",
        payment_status: "UNPAID",
        dp_amount: 0,
        payment_method: "",
        payment_note: "",
        paid_at: "",
      })
      await loadProjects(applied)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  async function copy(label: string, value: string) {
    await copyPlainText(value)
    alert(`${label} disalin.`)
  }

  const origin = typeof window !== "undefined" ? window.location.origin : ""
  const hasDateFilter = Boolean(applied.from || applied.to)
  function resetDateFilter() {
    setDateField("project")
    setDateFrom("")
    setDateTo("")
    setApplied({ dateField: "project", from: "", to: "" })
  }
  const exportParams = new URLSearchParams()
  if (applied.from) exportParams.set("from", applied.from)
  if (applied.to) exportParams.set("to", applied.to)
  if (applied.dateField === "wedding") exportParams.set("date_field", "wedding")
  const exportHref = `/api/organizer/projects/export${exportParams.toString() ? `?${exportParams}` : ""}`

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-label-md text-[10px] uppercase tracking-[0.2em] text-brand-terracotta mb-2">Proyek</p>
          <h1 className="font-headline-md text-3xl">Klien & pernikahan</h1>
          <p className="mt-2 text-sm text-brand-slate">{filtered.length} proyek. Setiap proyek punya portal klien dan link undangan sendiri.</p>
        </div>
        <button onClick={() => { setOpen(true); setError("") }} className="bg-brand-charcoal text-brand-cream px-4 py-2.5 text-[10px] font-label-md uppercase tracking-[0.14em]">
          + Proyek baru
        </button>
      </div>

      <div className="border border-brand-border bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-label-md text-[10px] uppercase tracking-[0.2em] text-brand-slate">Filter tanggal</p>
          <a
            href={exportHref}
            className="inline-flex items-center gap-2 border border-brand-border px-4 py-2.5 text-[10px] font-label-md uppercase tracking-[0.14em] hover:bg-brand-cream"
          >
            <span className="material-symbols-outlined text-[15px]">download</span>
            Unduh Excel
          </a>
        </div>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <label className="block">
            <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Jenis tanggal</span>
            <select
              value={dateField}
              onChange={(e) => setDateField(e.target.value === "wedding" ? "wedding" : "project")}
              className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm sm:w-[190px]"
            >
              <option value="project">Tanggal proyek</option>
              <option value="wedding">Tanggal pernikahan</option>
            </select>
          </label>
          <label className="block">
            <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Dari</span>
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm sm:w-[170px]" />
          </label>
          <label className="block">
            <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Sampai</span>
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm sm:w-[170px]" />
          </label>
          <button
            onClick={() => setApplied({ dateField, from: dateFrom, to: dateTo })}
            className="bg-brand-terracotta px-4 py-2.5 text-[10px] font-label-md uppercase tracking-[0.14em] text-white"
          >
            Terapkan
          </button>
          <button
            onClick={resetDateFilter}
            disabled={!hasDateFilter}
            className="border border-brand-border px-4 py-2.5 text-[10px] font-label-md uppercase tracking-[0.14em] disabled:opacity-40"
          >
            Reset
          </button>
        </div>
        <p className="mt-2 text-[10px] text-brand-slate">
          {hasDateFilter
            ? `Menampilkan ${applied.dateField === "wedding" ? "tanggal pernikahan" : "tanggal proyek"} ${applied.from ? `dari ${formatIdDate(applied.from)}` : ""}${applied.from && applied.to ? " " : ""}${applied.to ? `sampai ${formatIdDate(applied.to)}` : ""}. Unduhan Excel mengikuti filter ini.`
            : "Filter memakai tanggal proyek atau tanggal pernikahan. Unduhan Excel mengikuti filter yang diterapkan."}
        </p>
      </div>

      <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
        <button onClick={() => setFilter("all")} className={`shrink-0 px-3 py-1.5 text-[10px] font-label-md uppercase tracking-widest border ${filter === "all" ? "bg-brand-charcoal text-brand-cream border-brand-charcoal" : "border-brand-border"}`}>Semua</button>
        {stages.map((s) => (
          <button key={s.code} onClick={() => setFilter(s.code)} className={`shrink-0 px-3 py-1.5 text-[10px] font-label-md uppercase tracking-widest border ${filter === s.code ? "bg-brand-charcoal text-brand-cream border-brand-charcoal" : "border-brand-border"}`}>
            {s.short}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-brand-slate">Memuat proyek…</p>
      ) : filtered.length === 0 ? (
        <div className="border border-dashed border-brand-border p-10 text-center">
          <p className="font-headline-sm text-xl">{hasDateFilter ? "Tidak ada proyek pada rentang ini" : "Belum ada proyek"}</p>
          <p className="mt-2 text-sm text-brand-slate">
            {hasDateFilter
              ? "Ubah atau reset filter tanggal untuk melihat proyek lain."
              : "Tambah klien pertama untuk membuat portal dan undangan."}
          </p>
          {hasDateFilter ? (
            <button onClick={resetDateFilter} className="mt-4 border border-brand-border px-4 py-2 text-[10px] font-label-md uppercase tracking-widest">Reset filter</button>
          ) : (
            <button onClick={() => setOpen(true)} className="mt-4 bg-brand-charcoal text-brand-cream px-4 py-2 text-[10px] font-label-md uppercase tracking-widest">Tambah proyek</button>
          )}
        </div>
      ) : (
        <>
        <div className="md:hidden space-y-3">
          {filtered.map((p) => {
            const days = p.estimated_wedding_date ? Math.ceil((Date.parse(`${p.estimated_wedding_date}T00:00:00Z`) - Date.now()) / 86_400_000) : null
            return (
              <Link key={p.id} href={`/organizer/app/projects/${p.id}`} className="block border border-brand-border bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-body-md font-semibold text-sm">{coupleLabel(p.bride_name, p.groom_name)}</p>
                    <p className="text-[11px] text-brand-slate">{formatIdDate(p.estimated_wedding_date)} · {p.estimated_guest_count} tamu</p>
                  </div>
                  {days !== null && (
                    <span className="shrink-0 border border-brand-terracotta/30 bg-brand-terracotta/5 px-2 py-1 text-[10px] font-label-md uppercase tracking-widest text-brand-terracotta">
                      {days > 0 ? `H-${days}` : days === 0 ? "Hari-H" : "Selesai"}
                    </span>
                  )}
                </div>
                <div className="mt-3">
                  <div className="flex items-center justify-between text-[10px] font-label-md uppercase tracking-widest">
                    <span>{p.stage_label || woStageLabel(p.wo_stage, stages)}</span><span>{p.wo_progress ?? 0}%</span>
                  </div>
                  <div className="mt-1 h-1.5 bg-brand-goldMuted/30"><div className="h-full bg-brand-terracotta" style={{ width: `${p.wo_progress ?? 0}%` }} /></div>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2 text-[10px] text-brand-slate">
                  <span>Total <b className="block text-brand-charcoal">{rupiah(p.total_amount ?? p.wo_project_price)}</b></span>
                  <span>Dibayar <b className="block text-brand-charcoal">{rupiah(p.paid_amount)}</b></span>
                  <span>Sisa <b className="block text-brand-charcoal">{rupiah(p.remaining_amount)}</b></span>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-[10px] text-brand-slate">
                  <span className="border border-brand-border px-2 py-1">{p.package_name || pkgOf(p)?.name || "Tanpa paket"}</span>
                  <span className="border border-brand-border px-2 py-1">{p.tasks_done || 0}/{p.tasks_total || 0} task</span>
                  <span className="border border-brand-border px-2 py-1">{p.payment_status === "FULLY_PAID" ? "Lunas" : p.payment_status === "PARTIAL_DP" ? "DP" : "Unpaid"}</span>
                </div>
              </Link>
            )
          })}
        </div>

        <div className="hidden md:block border border-brand-border bg-white overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[980px]">
            <thead className="border-b border-brand-border text-[9px] font-label-md uppercase tracking-widest text-brand-slate">
              <tr>
                <th className="px-4 py-3">Pasangan</th>
                <th className="px-4 py-3">Acara</th>
                <th className="px-4 py-3">Paket</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Dibayar</th>
                <th className="px-4 py-3">Sisa</th>
                <th className="px-4 py-3">Portal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-brand-cream/60">
                  <td className="px-4 py-3">
                    <Link href={`/organizer/app/projects/${p.id}`} className="font-semibold hover:text-brand-terracotta">{coupleLabel(p.bride_name, p.groom_name)}</Link>
                    <p className="text-[10px] text-brand-slate">/w/{p.slug}</p>
                  </td>
                  <td className="px-4 py-3 text-[12px]">{formatIdDate(p.estimated_wedding_date)}<p className="text-[10px] text-brand-slate">{p.estimated_guest_count} tamu</p></td>
                  <td className="px-4 py-3 text-[12px]">{p.package_name || pkgOf(p)?.name || <span className="text-brand-slate">-</span>}</td>
                  <td className="px-4 py-3">
                    <p className="text-[10px] font-label-md uppercase tracking-widest">{p.stage_label || woStageLabel(p.wo_stage, stages)}</p>
                    <div className="mt-1 h-1.5 w-24 bg-brand-goldMuted/30"><div className="h-full bg-brand-terracotta" style={{ width: `${p.wo_progress ?? woStageProgress(p.wo_stage, stages)}%` }} /></div>
                  </td>
                  <td className="px-4 py-3 text-[12px]">{rupiah(p.total_amount ?? p.wo_project_price)}</td>
                  <td className="px-4 py-3 text-[12px]">{rupiah(p.paid_amount)}</td>
                  <td className="px-4 py-3 text-[12px]">{rupiah(p.remaining_amount)}</td>
                  <td className="px-4 py-3">
                    <Link href={`/organizer/app/projects/${p.id}`} className="text-[10px] font-label-md uppercase tracking-widest text-brand-terracotta">Kelola →</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
          {hasMore && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => loadProjects(applied, page + 1, true)}
                disabled={loadingMore}
                className="border border-brand-border bg-white px-4 py-2.5 text-[10px] font-label-md uppercase tracking-[0.14em] hover:bg-brand-cream disabled:opacity-50"
              >
                {loadingMore ? "Memuat…" : "Muat lebih banyak"}
              </button>
            </div>
          )}
        </>
      )}

      {open && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center overflow-y-auto bg-black/40 p-0 md:items-start md:p-8">
          <form
            onSubmit={submit}
            className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-[28px] border border-brand-border bg-brand-cream shadow-2xl md:max-h-none md:rounded-none"
          >
            <div className="sticky top-0 z-10 border-b border-brand-border bg-brand-cream px-5 pb-4 pt-2 md:pt-4">
              <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-brand-border md:hidden" aria-hidden />
              <div className="flex items-center justify-between">
                <h2 className="font-headline-sm text-xl">Proyek baru</h2>
                <button type="button" onClick={() => setOpen(false)} className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-border" aria-label="Tutup">
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
            </div>
            <div className="p-5 space-y-3">
              <label className="block">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Nama</span>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm"
                  placeholder="Alya & Dimas"
                  required
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Tanggal acara</span>
                  <input
                    id="project-wedding-date"
                    type="date"
                    value={form.wedding_date}
                    onChange={(e) => {
                      const value = e.target.value
                      setForm({ ...form, wedding_date: value })
                      setConflictSeen("")
                      checkEventDate(value)
                    }}
                    className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm"
                    required
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Estimasi tamu</span>
                  <input type="number" min={1} value={form.guest_count} onChange={(e) => setForm({ ...form, guest_count: Number(e.target.value) })} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm" />
                </label>
              </div>
              <label className="block">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">WhatsApp klien</span>
                <input value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm" placeholder="0812…" required />
                <span className="text-[10px] text-brand-slate">Dipakai untuk tautan klaim dan login portal. Klien membuat PIN sendiri saat klaim.</span>
              </label>
              <label className="block">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Paket</span>
                <select
                  value={form.wo_package_id}
                  onChange={(e) => setForm({ ...form, wo_package_id: e.target.value })}
                  required
                  className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm"
                >
                  <option value="">Pilih paket</option>
                  {packages.map((p) => <option key={p.id} value={p.id}>{p.name} · {rupiah(p.price)}</option>)}
                </select>
              </label>

              <div className="border-t border-brand-border pt-3">
                <p className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Pembayaran dari klien</p>
                <div className="mt-2 grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Status</span>
                    <select value={form.payment_status} onChange={(e) => setForm({ ...form, payment_status: e.target.value })} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm">
                      <option value="UNPAID">Belum bayar</option>
                      <option value="PARTIAL_DP">DP</option>
                      <option value="FULLY_PAID">Lunas</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Nominal DP</span>
                    <input type="number" min={0} value={form.dp_amount} onChange={(e) => setForm({ ...form, dp_amount: Number(e.target.value) })} disabled={form.payment_status !== "PARTIAL_DP"} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm disabled:opacity-50" />
                  </label>
                  <label className="block">
                    <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Metode</span>
                    <select value={form.payment_method} onChange={(e) => setForm({ ...form, payment_method: e.target.value })} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm">
                      <option value="">Belum dipilih</option>
                      <option value="transfer">Transfer</option>
                      <option value="cash">Tunai</option>
                      <option value="qris">QRIS</option>
                      <option value="lainnya">Lainnya</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Tanggal bayar</span>
                    <input type="date" value={form.paid_at} onChange={(e) => setForm({ ...form, paid_at: e.target.value })} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm" />
                  </label>
                </div>
                <label className="mt-3 block">
                  <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Catatan</span>
                  <input value={form.payment_note} onChange={(e) => setForm({ ...form, payment_note: e.target.value })} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm" placeholder="Nomor referensi, bank, atau catatan lain" />
                </label>
              </div>
              {error && <p className="text-sm text-red-700 bg-red-50 border border-red-200 px-3 py-2">{error}</p>}
            </div>
            <div className="form-actions border-t border-brand-border px-5 py-4">
              <button type="button" onClick={() => setOpen(false)} className="border border-brand-border px-4 py-2 text-[10px] font-label-md uppercase tracking-widest">Batal</button>
              <button type="submit" disabled={saving} className="bg-brand-charcoal text-brand-cream px-4 py-2 text-[10px] font-label-md uppercase tracking-widest disabled:opacity-50">{saving ? "Menyimpan…" : "Buat proyek"}</button>
            </div>
          </form>
        </div>
      )}

      {dateConflicts && (
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-black/45 md:items-center md:p-6"
          onClick={dismissDateConflict}
          role="presentation"
        >
          <div
            className="flex max-h-[86vh] w-full flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl md:max-w-md md:rounded-3xl"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Tanggal sudah dipakai proyek lain"
          >
            <div className="relative bg-gradient-to-br from-[#C05A48] via-[#A94737] to-[#6E2A22] p-4 text-white md:p-5">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/40 md:hidden" aria-hidden />
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[9px] font-label-md uppercase tracking-[0.18em] text-white/65">Tanggal sudah dipakai</p>
                  <h2 className="mt-1 font-headline-sm text-lg md:text-xl">{formatIdDate(dateConflicts.date)}</h2>
                  <p className="mt-0.5 text-[11px] text-white/70">
                    {dateConflicts.projects.length} proyek lain di tanggal ini
                  </p>
                </div>
                <button
                  onClick={dismissDateConflict}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
                  aria-label="Tutup"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>
            </div>

            <div className="space-y-2 overflow-y-auto p-4">
              {dateConflicts.projects.map((project) => {
                const badge =
                  project.payment_status === "FULLY_PAID"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : project.payment_status === "PARTIAL_DP"
                      ? "border-amber-200 bg-amber-50 text-amber-700"
                      : "border-rose-200 bg-rose-50 text-rose-700"
                const label =
                  project.payment_status === "FULLY_PAID" ? "Lunas" : project.payment_status === "PARTIAL_DP" ? "DP" : "Belum bayar"
                return (
                  <div key={project.id} className="rounded-2xl border border-brand-border bg-white p-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold">{project.couple}</p>
                        <p className="mt-0.5 truncate text-[10px] uppercase tracking-[0.1em] text-brand-slate">
                          {project.package_name}
                        </p>
                      </div>
                      <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[8px] font-label-md uppercase tracking-[0.08em] ${badge}`}>
                        {label}
                      </span>
                    </div>
                    <p className="mt-2 text-[10px] text-brand-slate">
                      {project.stage_label} · {project.progress}%
                    </p>
                  </div>
                )
              })}
              <p className="pt-1 text-[11px] leading-5 text-brand-slate">
                Pastikan proyek baru bukan duplikat. Anda tetap bisa melanjutkan bila memang acara berbeda di tanggal yang sama.
              </p>
            </div>

            <div className="flex gap-2 border-t border-brand-border p-4">
              <button
                type="button"
                onClick={() => {
                  dismissDateConflict()
                  document.getElementById("project-wedding-date")?.focus()
                }}
                className="flex-1 rounded-full border border-brand-border px-4 py-2.5 text-[10px] font-label-md uppercase tracking-[0.14em]"
              >
                Ganti tanggal
              </button>
              <button
                type="button"
                onClick={dismissDateConflict}
                className="flex-1 rounded-full bg-brand-terracotta px-4 py-2.5 text-[10px] font-label-md uppercase tracking-[0.14em] text-white"
              >
                Tetap lanjut
              </button>
            </div>
          </div>
        </div>
      )}

      {created && (
        <div className="fixed inset-0 z-[70] bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-brand-cream border border-brand-border shadow-2xl">
            <div className="border-b border-brand-border px-5 py-4 flex items-start justify-between">
              <div>
                <p className="font-label-md text-[10px] uppercase tracking-widest text-emerald-700">Proyek dibuat</p>
                <h2 className="font-headline-sm text-xl">{coupleLabel(created.project.bride_name, created.project.groom_name)}</h2>
              </div>
              <button onClick={() => setCreated(null)} className="w-9 h-9 border border-brand-border flex items-center justify-center" aria-label="Tutup"><span className="material-symbols-outlined">close</span></button>
            </div>
            <div className="p-5 space-y-4 text-sm">
              <div className="border border-brand-border bg-white p-3">
                <p className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate mb-2">Akses klien</p>
                <p>WhatsApp: <strong>{created.client.phone}</strong></p>
                {created.claim ? (
                  <>
                    <p className="mt-1 text-[11px] text-brand-slate">
                      Klien membuat PIN sendiri lewat tautan klaim. Tautan berlaku 7 hari dan hanya sekali pakai.
                    </p>
                    <div className="mt-2 flex gap-2">
                      <input readOnly value={`${origin}${created.claim.path}`} className="flex-1 border border-brand-border px-2 py-1.5 text-xs" />
                      <button onClick={() => copy("Link klaim", `${origin}${created.claim!.path}`)} className="border border-brand-border px-2 py-1.5 text-[10px] font-label-md uppercase">Copy</button>
                    </div>
                    <a
                      href={`https://wa.me/${String(created.client.phone || "").replace(/\D/g, "").replace(/^0/, "62")}?text=${encodeURIComponent(
                        `Halo ${created.project.bride_name || "Kak"}, tautan untuk mengaktifkan dashboard undangan Anda: ${origin}${created.claim.path} . Silakan buat PIN 6 digit di halaman tersebut.`,
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-[10px] font-label-md uppercase tracking-widest text-brand-terracotta underline"
                    >
                      <span className="material-symbols-outlined text-[14px]">chat</span> Kirim via WhatsApp
                    </a>
                  </>
                ) : (
                  <p className="text-brand-slate">Tautan klaim tidak tersedia. Buka detail proyek untuk membuat ulang.</p>
                )}
              </div>
              <div className="border border-brand-border bg-white p-3">
                <p className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate mb-2">Link portal klien</p>
                <div className="flex gap-2">
                  <input readOnly value={`${origin}${created.links.portal_path}`} className="flex-1 border border-brand-border px-2 py-1.5 text-xs" />
                  <button onClick={() => copy("Link portal", `${origin}${created.links.portal_path}`)} className="border border-brand-border px-2 py-1.5 text-[10px] font-label-md uppercase">Copy</button>
                </div>
              </div>
              <div className="flex gap-2">
                <Link href={`/organizer/app/projects/${created.project.id}`} className="flex-1 text-center bg-brand-charcoal text-brand-cream px-4 py-2.5 text-[10px] font-label-md uppercase tracking-widest">Buka proyek</Link>
                <button onClick={() => setCreated(null)} className="border border-brand-border px-4 py-2.5 text-[10px] font-label-md uppercase tracking-widest">Tutup</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
