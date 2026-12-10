"use client"

import { useState } from "react"
import { verticalUsesGuests } from "@/lib/verticals"

type Pkg = { id: string; name: string }

export default function WoLeadForm({
  slug,
  accent,
  packages,
  initialPackage,
  vertical,
}: {
  slug: string
  accent: string
  packages: Pkg[]
  initialPackage?: string
  vertical?: string | null
}) {
  const showGuests = verticalUsesGuests(vertical)
  const [form, setForm] = useState({
    name: "",
    phone: "",
    wedding_date: "",
    guest_count: "",
    quantity: "1",
    package_interest: initialPackage || "",
    message: "",
  })
  const [state, setState] = useState<"idle" | "saving" | "done" | "error">("idle")
  const [error, setError] = useState("")

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setState("saving")
    setError("")
    try {
      const res = await fetch(`/api/o/${slug}/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          guest_count: form.guest_count ? Number(form.guest_count) : null,
          quantity: Number(form.quantity) || 1,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Gagal mengirim")
      setState("done")
      setForm({ name: "", phone: "", wedding_date: "", guest_count: "", quantity: "1", package_interest: initialPackage || "", message: "" })
    } catch (e) {
      setError((e as Error).message)
      setState("error")
    }
  }

  if (state === "done") {
    return (
      <div className="border p-5 text-sm" style={{ borderColor: `${accent}55`, background: `${accent}0d` }}>
        <p className="font-semibold">Pendaftaran terkirim.</p>
        <p className="mt-1 opacity-70">Organizer akan menghubungi Anda melalui WhatsApp untuk konsultasi.</p>
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nama Anda" className="border bg-white/95 px-3 py-2.5 text-sm text-[#1A1817] focus:outline-none" style={{ borderColor: `${accent}44` }} />
        <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Nomor WhatsApp" className="border bg-white/95 px-3 py-2.5 text-sm text-[#1A1817] focus:outline-none" style={{ borderColor: `${accent}44` }} />
        <input type="date" value={form.wedding_date} onChange={(e) => setForm({ ...form, wedding_date: e.target.value })} className="border bg-white/95 px-3 py-2.5 text-sm text-[#1A1817] focus:outline-none" style={{ borderColor: `${accent}44` }} />
        {showGuests && (
          <input type="number" min={1} value={form.guest_count} onChange={(e) => setForm({ ...form, guest_count: e.target.value })} placeholder="Estimasi tamu" className="border bg-white/95 px-3 py-2.5 text-sm text-[#1A1817] focus:outline-none" style={{ borderColor: `${accent}44` }} />
        )}
        <label
          className="flex items-center justify-between gap-2 border bg-white/95 px-3 py-2.5 text-sm text-[#1A1817]"
          style={{ borderColor: `${accent}44` }}
        >
          <span className="text-[10px] font-label-md uppercase tracking-[0.12em] opacity-60">Jumlah</span>
          <input
            type="number"
            min={1}
            max={999}
            value={form.quantity}
            onChange={(e) => setForm({ ...form, quantity: e.target.value })}
            aria-label="Jumlah paket"
            className="w-14 border-0 bg-transparent p-0 text-right text-sm focus:outline-none focus:ring-0 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          />
        </label>
        <select value={form.package_interest} onChange={(e) => setForm({ ...form, package_interest: e.target.value })} className="border bg-white/95 px-3 py-2.5 text-sm text-[#1A1817] focus:outline-none" style={{ borderColor: `${accent}44` }}>
          <option value="">Pilih paket (opsional)</option>
          {packages.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}
        </select>
      </div>
      <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} rows={3} placeholder="Ceritakan kebutuhan Anda…" className="w-full border bg-white/95 px-3 py-2.5 text-sm text-[#1A1817] focus:outline-none" style={{ borderColor: `${accent}44` }} />
      {error && <p className="text-sm text-red-700">{error}</p>}
      <button type="submit" disabled={state === "saving"} className="px-5 py-3 text-[11px] font-label-md uppercase tracking-[0.16em] text-white disabled:opacity-50" style={{ backgroundColor: accent }}>
        {state === "saving" ? "Mengirim…" : "Daftar / kirim"}
      </button>
    </form>
  )
}
