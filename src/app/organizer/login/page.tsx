"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import PageTheme from "@/components/PageTheme"

export default function OrganizerLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [show, setShow] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      const res = await fetch("/api/organizer/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Gagal masuk.")
        return
      }
      router.push("/organizer/app")
    } catch {
      setError("Terjadi kesalahan. Silakan coba lagi.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <PageTheme mode="light" />
      <main className="min-h-screen bg-brand-cream text-brand-charcoal flex">
        <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-brand-charcoal text-brand-cream">
          <img src="/templates/evermore/assets/kalyana-gallery-1.webp" alt="" className="absolute inset-0 w-full h-full object-cover opacity-40" />
          <div className="relative z-10 p-12 flex flex-col justify-between w-full">
            <Link href="/organizer" className="font-label-md text-[11px] uppercase tracking-[0.22em]">Aksaraa Organizer</Link>
            <div>
              <p className="font-label-md text-[11px] uppercase tracking-[0.22em] text-brand-gold mb-4">Back office</p>
              <h1 className="font-display-lg text-5xl leading-[1.05] max-w-md">Kelola proyek, klien, dan brand Anda dalam satu tempat.</h1>
              <p className="mt-6 max-w-md text-sm leading-6 text-brand-cream/70">Status proyek, paket, task, dan undangan digital · semua tersinkron untuk tim organizer Anda.</p>
            </div>
            <p className="text-[11px] text-brand-cream/50">© {new Date().getFullYear()} Aksaraa</p>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center px-5 py-12">
          <div className="w-full max-w-sm">
            <Link href="/organizer" className="lg:hidden inline-block font-label-md text-[11px] uppercase tracking-[0.22em] mb-8">Aksaraa Organizer</Link>
            <p className="font-label-md text-[11px] uppercase tracking-[0.22em] text-brand-terracotta mb-3">Masuk</p>
            <h2 className="font-headline-md text-3xl">Selamat datang kembali.</h2>
            <p className="mt-2 text-sm text-brand-slate">Gunakan email dan password akun organizer Anda.</p>

            <form onSubmit={submit} className="mt-8 space-y-4">
              <label className="block">
                <span className="font-label-md text-[10px] uppercase tracking-[0.16em] text-brand-slate">Email</span>
                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full border border-brand-border bg-white px-3 py-3 text-sm focus:border-brand-terracotta focus:ring-0"
                  placeholder="owner@everafter.id"
                  required
                />
              </label>
              <label className="block">
                <span className="font-label-md text-[10px] uppercase tracking-[0.16em] text-brand-slate">Password</span>
                <div className="mt-1 flex items-center border border-brand-border bg-white focus-within:border-brand-terracotta">
                  <input
                    type={show ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full border-0 px-3 py-3 text-sm focus:ring-0"
                    placeholder="••••••••"
                    required
                  />
                  <button type="button" onClick={() => setShow((v) => !v)} className="px-3 text-brand-slate" aria-label={show ? "Sembunyikan password" : "Tampilkan password"}>
                    <span className="material-symbols-outlined text-[18px]">{show ? "visibility_off" : "visibility"}</span>
                  </button>
                </div>
              </label>

              {error && <p className="text-sm text-red-700 bg-red-50 border border-red-200 px-3 py-2">{error}</p>}

              <button type="submit" disabled={loading} className="w-full bg-brand-charcoal text-brand-cream py-3 font-label-md text-[11px] uppercase tracking-[0.18em] hover:bg-black disabled:opacity-50">
                {loading ? "Memeriksa…" : "Masuk"}
              </button>
            </form>

            <p className="mt-6 text-xs text-brand-slate">
              Belum punya akun? Owner organizer menerima link aktivasi dari Aksaraa. Hubungi tim Aksaraa bila link sudah kedaluwarsa.
            </p>
            <div className="mt-6 flex items-center justify-between text-[11px] font-label-md uppercase tracking-[0.14em] text-brand-slate">
              <Link href="/organizer" className="hover:text-brand-charcoal">← Tentang platform</Link>
              <Link href="/" className="hover:text-brand-charcoal">Aksaraa Wedding</Link>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
