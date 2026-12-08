"use client"

import { useEffect, useState } from "react"
import { copyPlainText } from "@/lib/clipboard"

type Member = { id: string; name: string | null; email: string; role: string; status: string; last_login_at: string | null }
type InviteResult = { invite: { token: string; path: string; expires_at: string }; member: { email: string; role: string } }

const ROLES = [
  { value: "owner", label: "Owner" },
  { value: "admin", label: "Admin" },
  { value: "planner", label: "Planner" },
  { value: "finance", label: "Finance" },
  { value: "viewer", label: "Viewer" },
]

export default function OrganizerTeamPage() {
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [role, setRole] = useState("planner")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [result, setResult] = useState<InviteResult | null>(null)

  async function load() {
    setLoading(true)
    const res = await fetch("/api/organizer/team", { cache: "no-store" })
    const data = await res.json()
    setMembers(data.members || [])
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError("")
    try {
      const res = await fetch("/api/organizer/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, role }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Gagal mengundang")
      setResult(data)
      setOpen(false)
      setName("")
      setEmail("")
      setRole("planner")
      await load()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  const origin = typeof window !== "undefined" ? window.location.origin : ""

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-label-md text-[10px] uppercase tracking-[0.2em] text-brand-terracotta mb-2">Tim</p>
          <h1 className="font-headline-md text-3xl">Anggota organizer</h1>
          <p className="mt-2 text-sm text-brand-slate">Owner, admin, planner, finance, dan viewer. Semua memakai email + password.</p>
        </div>
        <button onClick={() => { setOpen(true); setError("") }} className="bg-brand-charcoal text-brand-cream px-4 py-2.5 text-[10px] font-label-md uppercase tracking-[0.14em]">+ Undang anggota</button>
      </div>

      {loading ? (
        <p className="text-sm text-brand-slate">Memuat tim…</p>
      ) : (
        <>
          <div className="md:hidden space-y-3">
            {members.map((m) => (
              <div key={m.id} className="border border-brand-border bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-body-md font-semibold text-sm truncate">{m.name || "Tanpa nama"}</p>
                    <p className="text-[11px] text-brand-slate truncate">{m.email}</p>
                  </div>
                  <span className="shrink-0 border border-brand-border px-2 py-1 text-[9px] font-label-md uppercase tracking-widest">{m.role}</span>
                </div>
                <div className="mt-3 flex items-center justify-between text-[10px] text-brand-slate">
                  <span>{m.status === "active" ? "Aktif" : m.status === "invited" ? "Diundang" : "Nonaktif"}</span>
                  <span>{m.last_login_at ? `Login ${new Date(m.last_login_at).toLocaleDateString("id-ID")}` : "Belum login"}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="hidden md:block border border-brand-border bg-white overflow-x-auto">
            <table className="w-full text-left text-sm min-w-[620px]">
              <thead className="border-b border-brand-border text-[9px] font-label-md uppercase tracking-widest text-brand-slate">
                <tr><th className="px-4 py-3">Nama</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Login terakhir</th></tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {members.map((m) => (
                  <tr key={m.id}>
                    <td className="px-4 py-3">{m.name || "-"}</td>
                    <td className="px-4 py-3 text-[12px]">{m.email}</td>
                    <td className="px-4 py-3"><span className="border border-brand-border px-2 py-0.5 text-[9px] font-label-md uppercase tracking-widest">{m.role}</span></td>
                    <td className="px-4 py-3 text-[12px]">{m.status === "active" ? "Aktif" : m.status === "invited" ? "Diundang" : "Nonaktif"}</td>
                    <td className="px-4 py-3 text-[11px] text-brand-slate">{m.last_login_at ? new Date(m.last_login_at).toLocaleDateString("id-ID") : "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {open && (
        <div className="fixed inset-0 z-[60] bg-black/40 flex items-start justify-center overflow-y-auto p-4 md:p-8">
          <form onSubmit={submit} className="w-full max-w-md bg-brand-cream border border-brand-border shadow-2xl">
            <div className="flex items-center justify-between border-b border-brand-border px-5 py-4">
              <h2 className="font-headline-sm text-xl">Undang anggota</h2>
              <button type="button" onClick={() => setOpen(false)} className="w-9 h-9 border border-brand-border flex items-center justify-center" aria-label="Tutup"><span className="material-symbols-outlined">close</span></button>
            </div>
            <div className="p-5 space-y-3">
              <label className="block">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Nama</span>
                <input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm" />
              </label>
              <label className="block">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Email</span>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm" required />
              </label>
              <label className="block">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Role</span>
                <select value={role} onChange={(e) => setRole(e.target.value)} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm">
                  {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
              </label>
              {error && <p className="text-sm text-red-700 bg-red-50 border border-red-200 px-3 py-2">{error}</p>}
            </div>
            <div className="form-actions border-t border-brand-border px-5 py-4">
              <button type="button" onClick={() => setOpen(false)} className="border border-brand-border px-4 py-2 text-[10px] font-label-md uppercase tracking-widest">Batal</button>
              <button type="submit" disabled={saving} className="bg-brand-charcoal text-brand-cream px-4 py-2 text-[10px] font-label-md uppercase tracking-widest disabled:opacity-50">{saving ? "Mengundang…" : "Buat link undangan"}</button>
            </div>
          </form>
        </div>
      )}

      {result && (
        <div className="fixed inset-0 z-[70] bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-brand-cream border border-brand-border shadow-2xl p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-label-md text-[10px] uppercase tracking-widest text-emerald-700">Link dibuat</p>
                <h2 className="font-headline-sm text-xl">{result.member.email}</h2>
              </div>
              <button onClick={() => setResult(null)} className="w-9 h-9 border border-brand-border flex items-center justify-center" aria-label="Tutup"><span className="material-symbols-outlined">close</span></button>
            </div>
            <p className="mt-3 text-sm text-brand-slate">Bagikan link ini via WhatsApp. Berlaku 7 hari, sekali pakai.</p>
            <div className="mt-3 flex gap-2">
              <input readOnly value={`${origin}${result.invite.path}`} className="flex-1 border border-brand-border px-2 py-2 text-xs" />
              <button onClick={() => copyPlainText(`${origin}${result.invite.path}`)} className="border border-brand-border px-3 text-[10px] font-label-md uppercase">Copy</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
