"use client"

import { useEffect, useState } from "react"
import { formatIdDate } from "@/lib/formatDate"

type Lead = {
  id: string
  name: string
  bride_name: string | null
  groom_name: string | null
  email: string | null
  phone: string
  wedding_date: string | null
  guest_count: number | null
  package_interest: string | null
  message: string | null
  source: string
  status: string
  created_at: string
}

const STATUSES = [
  { value: "new", label: "Baru" },
  { value: "contacted", label: "Dihubungi" },
  { value: "converted", label: "Jadi klien" },
  { value: "closed", label: "Tutup" },
]

export default function OrganizerLeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState("all")

  async function load() {
    setLoading(true)
    const res = await fetch("/api/organizer/leads", { cache: "no-store" })
    const data = await res.json()
    setLeads(data.leads || [])
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  async function changeStatus(id: string, status: string) {
    await fetch("/api/organizer/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    })
    await load()
  }

  const filtered = filter === "all" ? leads : leads.filter((l) => l.status === filter)

  return (
    <div className="space-y-6">
      <div>
        <p className="font-label-md text-[10px] uppercase tracking-[0.2em] text-brand-terracotta mb-2">Lead</p>
        <h1 className="font-headline-md text-3xl">Inquiry dari website</h1>
        <p className="mt-2 text-sm text-brand-slate">Semua pesan dari form website organizer Anda.</p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button onClick={() => setFilter("all")} className={`px-3 py-1.5 text-[10px] font-label-md uppercase tracking-widest border ${filter === "all" ? "bg-brand-charcoal text-brand-cream border-brand-charcoal" : "border-brand-border"}`}>Semua</button>
        {STATUSES.map((s) => (
          <button key={s.value} onClick={() => setFilter(s.value)} className={`px-3 py-1.5 text-[10px] font-label-md uppercase tracking-widest border ${filter === s.value ? "bg-brand-charcoal text-brand-cream border-brand-charcoal" : "border-brand-border"}`}>{s.label}</button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-brand-slate">Memuat lead…</p>
      ) : filtered.length === 0 ? (
        <div className="border border-dashed border-brand-border p-10 text-center text-sm text-brand-slate">Belum ada lead pada filter ini.</div>
      ) : (
        <div className="border border-brand-border bg-white divide-y divide-brand-border">
          {filtered.map((l) => (
            <div key={l.id} className="p-4 flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-body-md font-semibold text-sm">{l.name}</p>
                  <span className="text-[10px] text-brand-slate">{formatIdDate(l.created_at.slice(0, 10))}</span>
                </div>
                <p className="text-[12px] text-brand-slate mt-1">
                  {l.phone}{l.email ? ` · ${l.email}` : ""}{l.wedding_date ? ` · ${formatIdDate(l.wedding_date)}` : ""}{l.guest_count ? ` · ${l.guest_count} tamu` : ""}{l.package_interest ? ` · ${l.package_interest}` : ""}
                </p>
                {l.message && <p className="text-[12px] mt-2 max-w-2xl whitespace-pre-line">{l.message}</p>}
              </div>
              <div className="grid w-full grid-cols-2 gap-2 sm:w-auto sm:flex sm:flex-wrap sm:items-center">
                <a href={`/organizer/app/projects?lead=${l.id}`} className="border border-brand-terracotta bg-brand-terracotta px-3 py-2 text-center text-[10px] font-label-md uppercase tracking-widest text-white hover:opacity-90">Buat proyek</a>
                <a href={`https://wa.me/${l.phone.replace(/\D/g, "").replace(/^0/, "62")}`} target="_blank" rel="noreferrer" className="border border-brand-border px-3 py-2 text-center text-[10px] font-label-md uppercase tracking-widest hover:bg-brand-cream">WhatsApp</a>
                <select value={l.status} onChange={(e) => changeStatus(l.id, e.target.value)} className="col-span-2 border border-brand-border bg-white px-2 py-2 text-[10px] font-label-md uppercase tracking-widest sm:col-span-1">
                  {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
