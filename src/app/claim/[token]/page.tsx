"use client"

import { use, useEffect, useState } from "react"
import { useRouter } from "next/navigation"

type ClaimInfo = {
  organization: { name: string; slug: string; logo_url: string | null; primary_color: string; accent_color: string }
  couple: { bride_name: string; groom_name: string; wedding_date: string }
  phone_masked: string
  expires_at: string
}

export default function ClaimPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params)
  const router = useRouter()
  const [info, setInfo] = useState<ClaimInfo | null>(null)
  const [loadError, setLoadError] = useState("")
  const [pin, setPin] = useState("")
  const [confirm, setConfirm] = useState("")
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch(`/api/claim/${token}`, { cache: "no-store" })
      .then(async (res) => {
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || "Tautan klaim tidak valid.")
        setInfo(data)
      })
      .catch((e: Error) => setLoadError(e.message))
  }, [token])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    if (pin.length !== 6) {
      setError("PIN harus 6 digit angka.")
      return
    }
    if (pin !== confirm) {
      setError("Konfirmasi PIN tidak sama.")
      return
    }
    setSaving(true)
    try {
      const res = await fetch(`/api/claim/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin, confirm }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Gagal mengaktifkan akses.")
      router.replace(data.redirect || "/")
    } catch (e) {
      setError((e as Error).message)
      setSaving(false)
    }
  }

  const accent = info?.organization.primary_color || "#8D4D39"

  return (
    <main className="min-h-screen bg-[#FBF8F3] text-[#1A1817] flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-2">
          {info?.organization.logo_url ? (
            <img src={info.organization.logo_url} alt="" className="h-9 w-9 rounded-md object-cover" />
          ) : (
            <span className="flex h-9 w-9 items-center justify-center rounded-md text-white" style={{ backgroundColor: accent }}>
              {info?.organization.name?.slice(0, 1).toUpperCase() || "A"}
            </span>
          )}
          <span className="text-[11px] font-label-md uppercase tracking-[0.18em]">{info?.organization.name || "Portal klien"}</span>
        </div>

        <h1 className="mt-8 font-headline-md text-3xl">Aktifkan dashboard undangan Anda.</h1>
        <p className="mt-2 text-sm text-[#6b6259]">
          Buat PIN 6 digit untuk masuk ke portal dan dashboard undangan. PIN ini hanya untuk proyek ini.
        </p>

        {loadError && (
          <div className="mt-6 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {loadError}
            {info?.organization.slug && (
              <a href={`/portal/${info.organization.slug}`} className="mt-2 block underline">
                Ke halaman masuk portal
              </a>
            )}
          </div>
        )}

        {!loadError && !info && <p className="mt-6 text-sm text-[#6b6259]">Memeriksa tautan…</p>}

        {info && (
          <>
            <div className="mt-6 border border-black/10 bg-white p-4">
              <p className="text-[9px] font-label-md uppercase tracking-widest text-[#6b6259]">Proyek</p>
              <p className="mt-1 font-headline-sm text-lg">
                {info.couple.bride_name} & {info.couple.groom_name}
              </p>
              <p className="text-[12px] text-[#6b6259]">
                Nomor WhatsApp {info.phone_masked} · berlaku sampai{" "}
                {new Date(info.expires_at).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}
              </p>
            </div>

            <form onSubmit={submit} className="mt-4 space-y-4">
              <label className="block">
                <span className="text-[10px] font-label-md uppercase tracking-[0.16em] text-[#6b6259]">PIN baru</span>
                <input
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  inputMode="numeric"
                  className="mt-1 w-full border border-black/15 bg-white px-3 py-3 text-center font-mono text-xl tracking-[0.5em] focus:outline-none"
                  placeholder="••••••"
                  required
                />
              </label>
              <label className="block">
                <span className="text-[10px] font-label-md uppercase tracking-[0.16em] text-[#6b6259]">Ulangi PIN</span>
                <input
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  inputMode="numeric"
                  className="mt-1 w-full border border-black/15 bg-white px-3 py-3 text-center font-mono text-xl tracking-[0.5em] focus:outline-none"
                  placeholder="••••••"
                  required
                />
              </label>
              {error && <p className="border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
              <button
                type="submit"
                disabled={saving}
                className="w-full py-3 text-[11px] font-label-md uppercase tracking-[0.16em] text-white disabled:opacity-50"
                style={{ backgroundColor: accent }}
              >
                {saving ? "Mengaktifkan…" : "Aktifkan dan masuk"}
              </button>
            </form>

            <p className="mt-4 text-[11px] text-[#6b6259]">
              Sudah punya undangan aktif? Proyek ini akan menjadi proyek terpisah. Tidak ada data yang ditimpa.
            </p>
          </>
        )}
      </div>
    </main>
  )
}
