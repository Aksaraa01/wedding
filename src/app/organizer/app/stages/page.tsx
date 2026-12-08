"use client"

import { useEffect, useState } from "react"

type Stage = {
  id: string
  code: string
  label: string
  short_label: string | null
  description: string | null
  progress: number
  sort_order: number
}

export default function OrganizerStagesPage() {
  const [stages, setStages] = useState<Stage[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")
  const [newLabel, setNewLabel] = useState("")
  const [newProgress, setNewProgress] = useState(50)
  const [saving, setSaving] = useState(false)
  const [openId, setOpenId] = useState("")
  const [addOpen, setAddOpen] = useState(false)

  async function load() {
    setLoading(true)
    const res = await fetch("/api/organizer/stages", { cache: "no-store" })
    const data = await res.json()
    if (res.ok) setStages((data.stages || []).map((s: any) => ({ ...s, short_label: s.short })))
    else setError(data.error || "Gagal memuat tahap")
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  function updateLocal(id: string, patch: Partial<Stage>) {
    setStages((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)))
  }

  async function saveStage(stage: Stage) {
    setSaving(true)
    setError("")
    setMessage("")
    try {
      const res = await fetch("/api/organizer/stages", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: stage.id,
          label: stage.label,
          short_label: stage.short_label || stage.label,
          description: stage.description || "",
          progress: stage.progress,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan tahap")
      setStages((data.stages || []).map((s: any) => ({ ...s, short_label: s.short })))
      setMessage("Tahap tersimpan.")
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  async function addStage(e: React.FormEvent) {
    e.preventDefault()
    if (!newLabel.trim()) return
    setSaving(true)
    setError("")
    try {
      const res = await fetch("/api/organizer/stages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label: newLabel, short_label: newLabel, progress: newProgress }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Gagal menambah tahap")
      setStages((data.stages || []).map((s: any) => ({ ...s, short_label: s.short })))
      setNewLabel("")
      setNewProgress(50)
      setMessage("Tahap ditambahkan.")
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  async function removeStage(stage: Stage) {
    if (stages.length <= 1) return
    if (!confirm(`Hapus tahap "${stage.label}"? Proyek yang sedang di tahap ini akan pindah ke tahap pertama.`)) return
    setSaving(true)
    setError("")
    try {
      const res = await fetch("/api/organizer/stages", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: stage.id }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Gagal menghapus tahap")
      setStages((data.stages || []).map((s: any) => ({ ...s, short_label: s.short })))
      setMessage("Tahap dihapus.")
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  async function move(stage: Stage, direction: -1 | 1) {
    const index = stages.findIndex((s) => s.id === stage.id)
    const neighbor = stages[index + direction]
    if (!neighbor) return
    setSaving(true)
    try {
      await Promise.all([
        fetch("/api/organizer/stages", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: stage.id, sort_order: neighbor.sort_order }),
        }),
        fetch("/api/organizer/stages", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: neighbor.id, sort_order: stage.sort_order }),
        }),
      ])
      await load()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="font-label-md text-[10px] uppercase tracking-[0.2em] text-brand-terracotta mb-2">Tahap proyek</p>
        <h1 className="font-headline-md text-3xl">Tahapan kerja organizer</h1>
        <p className="mt-2 max-w-2xl text-sm text-brand-slate">
          Setiap WO bisa punya alur sendiri. Tahap ini muncul di proyek, filter daftar proyek, dan timeline portal klien.
        </p>
        <div className="mt-4 lg:hidden flex items-center gap-2">
          <button onClick={() => setAddOpen((v) => !v)} className="flex-1 bg-brand-terracotta text-white px-4 py-2.5 text-[10px] font-label-md uppercase tracking-widest">
            {addOpen ? "Tutup form" : "+ Tambah tahap"}
          </button>
          <span className="shrink-0 border border-brand-border bg-white px-3 py-2.5 text-[10px] font-label-md uppercase tracking-widest text-brand-slate">{stages.length} tahap</span>
        </div>
      </div>

      {addOpen && (
        <form onSubmit={addStage} className="lg:hidden border border-brand-border bg-white p-4 space-y-3">
          <label className="block">
            <span className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">Nama tahap baru</span>
            <input value={newLabel} onChange={(e) => setNewLabel(e.target.value)} placeholder="Contoh: Gladi Bersih" className="mt-1 w-full border border-brand-border px-3 py-2.5 text-sm" />
          </label>
          <label className="block">
            <span className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">Progress %</span>
            <input type="number" min={0} max={100} value={newProgress} onChange={(e) => setNewProgress(Number(e.target.value))} className="mt-1 w-full border border-brand-border px-3 py-2.5 text-sm" />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setAddOpen(false)} className="border border-brand-border px-3 py-2.5 text-[10px] font-label-md uppercase tracking-widest">Batal</button>
            <button type="submit" disabled={saving || !newLabel.trim()} className="bg-brand-terracotta text-white px-3 py-2.5 text-[10px] font-label-md uppercase tracking-widest disabled:opacity-50">Tambah</button>
          </div>
        </form>
      )}

      {message && <p className="border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{message}</p>}
      {error && <p className="border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      {loading ? (
        <p className="text-sm text-brand-slate">Memuat tahap…</p>
      ) : (
        <>
        <div className="lg:hidden space-y-2">
          {stages.map((stage, index) => (
            <div key={stage.id} className="border border-brand-border bg-white">
              <button
                type="button"
                onClick={() => setOpenId(openId === stage.id ? "" : stage.id)}
                className="w-full flex items-center gap-3 p-3 text-left"
              >
                <span className="w-7 h-7 shrink-0 rounded-full bg-brand-terracotta text-white flex items-center justify-center text-[10px] font-label-md">{index + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold truncate">{stage.label}</span>
                  <span className="block text-[10px] text-brand-slate">Progress {stage.progress}%</span>
                </span>
                <span className="material-symbols-outlined text-[18px] text-brand-slate">{openId === stage.id ? "expand_less" : "expand_more"}</span>
              </button>
              {openId === stage.id && (
                <div className="border-t border-brand-border p-3 space-y-2">
                  <input value={stage.label} onChange={(e) => updateLocal(stage.id, { label: e.target.value })} className="w-full border border-brand-border px-3 py-2.5 text-sm" placeholder="Nama tahap" />
                  <input value={stage.description || ""} onChange={(e) => updateLocal(stage.id, { description: e.target.value })} className="w-full border border-brand-border px-3 py-2.5 text-sm" placeholder="Deskripsi tahap" />
                  <input type="number" min={0} max={100} value={stage.progress} onChange={(e) => updateLocal(stage.id, { progress: Number(e.target.value) })} className="w-full border border-brand-border px-3 py-2.5 text-sm" placeholder="Progress %" />
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => saveStage(stage)} disabled={saving} className="bg-brand-terracotta text-white px-3 py-2.5 text-[10px] font-label-md uppercase tracking-widest disabled:opacity-50">Simpan</button>
                    <button type="button" onClick={() => setOpenId("")} className="border border-brand-border px-3 py-2.5 text-[10px] font-label-md uppercase tracking-widest">Tutup</button>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <button type="button" onClick={() => move(stage, -1)} disabled={index === 0 || saving} className="h-10 border border-brand-border flex items-center justify-center disabled:opacity-30" aria-label="Naik"><span className="material-symbols-outlined text-[18px]">keyboard_arrow_up</span></button>
                    <button type="button" onClick={() => move(stage, 1)} disabled={index === stages.length - 1 || saving} className="h-10 border border-brand-border flex items-center justify-center disabled:opacity-30" aria-label="Turun"><span className="material-symbols-outlined text-[18px]">keyboard_arrow_down</span></button>
                    <button type="button" onClick={() => removeStage(stage)} disabled={stages.length <= 1 || saving} className="h-10 border border-brand-border text-red-700 flex items-center justify-center disabled:opacity-30" aria-label="Hapus"><span className="material-symbols-outlined text-[18px]">delete</span></button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="hidden lg:block space-y-2">
          {stages.map((stage, index) => (
            <div key={stage.id} className="border border-brand-border bg-white p-3">
              <div className="grid gap-2 md:grid-cols-[1.2fr_0.8fr_0.5fr_auto] items-start">
                <label className="block">
                  <span className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">Nama tahap</span>
                  <input value={stage.label} onChange={(e) => updateLocal(stage.id, { label: e.target.value })} className="mt-1 w-full border border-brand-border px-2 py-1.5 text-sm" />
                </label>
                <label className="block">
                  <span className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">Deskripsi</span>
                  <input value={stage.description || ""} onChange={(e) => updateLocal(stage.id, { description: e.target.value })} className="mt-1 w-full border border-brand-border px-2 py-1.5 text-sm" />
                </label>
                <label className="block">
                  <span className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">Progress</span>
                  <input type="number" min={0} max={100} value={stage.progress} onChange={(e) => updateLocal(stage.id, { progress: Number(e.target.value) })} className="mt-1 w-full border border-brand-border px-2 py-1.5 text-sm" />
                </label>
                <div className="flex gap-1 pt-4">
                  <button type="button" onClick={() => move(stage, -1)} disabled={index === 0 || saving} className="w-8 h-8 border border-brand-border flex items-center justify-center disabled:opacity-30" aria-label="Naik">
                    <span className="material-symbols-outlined text-[16px]">keyboard_arrow_up</span>
                  </button>
                  <button type="button" onClick={() => move(stage, 1)} disabled={index === stages.length - 1 || saving} className="w-8 h-8 border border-brand-border flex items-center justify-center disabled:opacity-30" aria-label="Turun">
                    <span className="material-symbols-outlined text-[16px]">keyboard_arrow_down</span>
                  </button>
                  <button type="button" onClick={() => saveStage(stage)} disabled={saving} className="h-8 px-2 border border-brand-border text-[9px] font-label-md uppercase tracking-widest">Simpan</button>
                  <button type="button" onClick={() => removeStage(stage)} disabled={stages.length <= 1 || saving} className="w-8 h-8 border border-brand-border text-red-700 flex items-center justify-center disabled:opacity-30" aria-label="Hapus">
                    <span className="material-symbols-outlined text-[16px]">delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        </>
      )}

      <form onSubmit={addStage} className="hidden lg:flex border border-brand-border bg-white p-4 flex-wrap items-end gap-3">
        <label className="block flex-1 min-w-[200px]">
          <span className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">Tahap baru</span>
          <input value={newLabel} onChange={(e) => setNewLabel(e.target.value)} placeholder="Contoh: Gladi Bersih" className="mt-1 w-full border border-brand-border px-2 py-2 text-sm" />
        </label>
        <label className="block w-28">
          <span className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">Progress %</span>
          <input type="number" min={0} max={100} value={newProgress} onChange={(e) => setNewProgress(Number(e.target.value))} className="mt-1 w-full border border-brand-border px-2 py-2 text-sm" />
        </label>
        <button type="submit" disabled={saving || !newLabel.trim()} className="bg-brand-charcoal text-brand-cream px-4 py-2.5 text-[10px] font-label-md uppercase tracking-widest disabled:opacity-50">Tambah tahap</button>
      </form>
    </div>
  )
}
