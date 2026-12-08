"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import PageTheme from "@/components/PageTheme"

type Invite = {
  email: string
  role: string
  expires_at: string
  organization: { slug: string; name: string }
}

export default function AcceptInviteForm({ token }: { token: string }) {
  const router = useRouter()
  const [invite, setInvite] = useState<Invite | null>(null)
  const [loadError, setLoadError] = useState("")
  const [name, setName] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let alive = true
    fetch(`/api/organizer/invite/${encodeURIComponent(token)}`, { cache: "no-store" })
      .then(async (res) => {
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || "Link undangan tidak valid.")
        if (alive) setInvite(data.invite)
      })
      .catch((e) => alive && setLoadError((e as Error).message))
    return () => {
      alive = false
    }
  }, [token])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    if (password.length < 8) {
      setError("Password minimal 8 karakter.")
      return
    }
    if (password !== confirm) {
      setError("Konfirmasi password tidak sama.")
      return
    }
    setSaving(true)
    try {
      const res = await fetch("/api/organizer/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password, name }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Gagal mengaktifkan akun.")
        return
      }
      router.push("/organizer/app")
    } catch {
      setError("Terjadi kesalahan. Silakan coba lagi.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <PageTheme mode="light" />
      <main className="min-h-screen bg-brand-cream text-brand-charcoal flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-md">
          <Link href="/organizer" className="inline-block font-label-md text-[11px] uppercase tracking-[0.22em] mb-8">Aksaraa Organizer</Link>

          {loadError ? (
            <div className="border border-red-200 bg-red-50 p-6">
              <h1 className="font-headline-md text-2xl text-red-800">Link tidak dapat digunakan</h1>
              <p className="mt-2 text-sm text-red-700">{loadError}</p>
              <Link href="/organizer/login" className="mt-5 inline-block bg-brand-charcoal text-brand-cream px-5 py-3 font-label-md text-[11px] uppercase tracking-[0.16em]">
                Ke halaman login
              </Link>
            </div>
          ) : !invite ? (
            <p className="text-sm text-brand-slate">Memeriksa link undangan…</p>
          ) : (
            <>
              <p className="font-label-md text-[11px] uppercase tracking-[0.22em] text-brand-terracotta mb-3">Aktivasi owner</p>
              <h1 className="font-headline-md text-3xl">{invite.organization.name}</h1>
              <p className="mt-2 text-sm text-brand-slate">
                Anda diundang sebagai <strong className="text-brand-charcoal">{invite.role}</strong> untuk <strong className="text-brand-charcoal">{invite.email}</strong>.
              </p>

              <form onSubmit={submit} className="mt-8 space-y-4">
                <label className="block">
                  <span className="font-label-md text-[10px] uppercase tracking-[0.16em] text-brand-slate">Nama Anda</span>
                  <input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full border border-brand-border bg-white px-3 py-3 text-sm focus:border-brand-terracotta focus:ring-0" placeholder="Nama lengkap" />
                </label>
                <label className="block">
                  <span className="font-label-md text-[10px] uppercase tracking-[0.16em] text-brand-slate">Password baru</span>
                  <input type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 w-full border border-brand-border bg-white px-3 py-3 text-sm focus:border-brand-terracotta focus:ring-0" placeholder="Minimal 8 karakter" required />
                </label>
                <label className="block">
                  <span className="font-label-md text-[10px] uppercase tracking-[0.16em] text-brand-slate">Ulangi password</span>
                  <input type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="mt-1 w-full border border-brand-border bg-white px-3 py-3 text-sm focus:border-brand-terracotta focus:ring-0" placeholder="Ulangi password" required />
                </label>

                {error && <p className="text-sm text-red-700 bg-red-50 border border-red-200 px-3 py-2">{error}</p>}

                <button type="submit" disabled={saving} className="w-full bg-brand-charcoal text-brand-cream py-3 font-label-md text-[11px] uppercase tracking-[0.18em] hover:bg-black disabled:opacity-50">
                  {saving ? "Mengaktifkan…" : "Aktifkan akun"}
                </button>
              </form>
              <p className="mt-4 text-[11px] text-brand-slate">
                Link ini berlaku sampai {new Date(invite.expires_at).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })} dan hanya bisa dipakai sekali.
              </p>
            </>
          )}
        </div>
      </main>
    </>
  )
}
