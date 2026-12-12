"use client"

import { use, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import RequiredMark from "@/components/order/RequiredMark"

type ClaimInfo = {
  organization: {
    name: string
    slug: string
    logo_url: string | null
    primary_color: string
    accent_color: string
    whatsapp: string | null
  }
  order: {
    id: string
    number: string
    total: number
    contact_name: string | null
    items: { package_name: string; qty: number; subtotal: number; event_date: string | null }[]
  }
  mode: "pin" | "new"
  phone_masked: string
  expires_at: string | null
}

function rupiah(n: number) {
  return `Rp${Math.round(Number(n) || 0).toLocaleString("id-ID")}`
}

export default function OrderClaimForm({ token }: { token: string }) {
  const router = useRouter()
  const [info, setInfo] = useState<ClaimInfo | null>(null)
  const [loadError, setLoadError] = useState("")
  const [pin, setPin] = useState("")
  const [confirm, setConfirm] = useState("")
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch(`/api/claim/order/${token}`, { cache: "no-store" })
      .then(async (res) => {
        const data = await res.json()
        if (!res.ok) {
          if (data.redirect) {
            router.replace(data.redirect)
            return null
          }
          throw new Error(data.error || "Tautan klaim pesanan tidak valid.")
        }
        return data
      })
      .then((data) => {
        if (data) setInfo(data)
      })
      .catch((e: Error) => setLoadError(e.message))
  }, [token, router])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    if (pin.length !== 6) {
      setError("PIN harus 6 digit angka.")
      return
    }
    if (info?.mode === "new" && pin !== confirm) {
      setError("Konfirmasi PIN tidak sama.")
      return
    }
    setSaving(true)
    try {
      const res = await fetch(`/api/claim/order/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin, confirm }),
      })
      const data = await res.json()
      if (!res.ok) {
        if (data.redirect) {
          router.replace(data.redirect)
          return
        }
        throw new Error(data.error || "Gagal mengaktifkan akun.")
      }
      router.replace(data.redirect || "/")
    } catch (e) {
      setError((e as Error).message)
      setSaving(false)
    }
  }

  const accent = info?.organization.primary_color || "#8D4D39"
  const waDigits = String(info?.organization.whatsapp || "").replace(/\D/g, "").replace(/^0/, "62")
  const waHref = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(
        `Halo ${info?.organization.name || "organizer"}, saya lupa PIN akun portal untuk pesanan ${info?.order.number || ""}. Mohon bantuannya.`,
      )}`
    : null

  return (
    <main className="min-h-screen bg-[#FBF8F3] text-[#1A1817] px-4 pb-10 pt-6">
      <div className="w-full max-w-md mx-auto">
        <div className="flex items-center gap-2">
          {info?.organization.logo_url ? (
            <img src={info.organization.logo_url} alt="" className="h-8 w-8 object-cover" />
          ) : (
            <span className="flex h-8 w-8 items-center justify-center text-white text-[12px]" style={{ backgroundColor: accent }}>
              {info?.organization.name?.slice(0, 1).toUpperCase() || "A"}
            </span>
          )}
          <span className="text-[10px] font-label-md uppercase tracking-[0.16em]">{info?.organization.name || "Portal klien"}</span>
        </div>

        <h1 className="mt-6 text-[22px] font-semibold leading-tight">
          {info?.mode === "pin" ? "Masuk untuk menyelesaikan pesanan." : "Aktifkan akun portal Anda."}
        </h1>
        <p className="mt-1.5 text-[12px] leading-5 text-[#6b6259]">
          {info?.mode === "pin"
            ? "Nomor WhatsApp ini sudah terdaftar. Masukkan PIN yang sudah Anda pakai sebelumnya."
            : "Buat PIN 6 digit untuk masuk ke portal dan melihat pesanan serta proyek Anda."}
        </p>

        {loadError && (
          <div className="mt-4 border border-red-200 bg-red-50 px-3 py-2.5 text-[12px] text-red-700">
            {loadError}
            {waHref && (
              <a href={waHref} target="_blank" rel="noreferrer" className="mt-1.5 block underline">
                Hubungi organizer
              </a>
            )}
          </div>
        )}

        {!loadError && !info && <p className="mt-4 text-[12px] text-[#6b6259]">Memeriksa pesanan…</p>}

        {info && (
          <>
            <div className="mt-4 border border-black/10 bg-white p-3.5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[9px] font-label-md uppercase tracking-widest text-[#6b6259]">Pesanan {info.order.number}</p>
                  <p className="mt-0.5 text-[18px] font-semibold leading-tight">{rupiah(info.order.total)}</p>
                </div>
                <p className="text-[10px] text-[#6b6259]">WhatsApp {info.phone_masked}</p>
              </div>
              <ul className="mt-2.5 space-y-1 text-[11px] text-[#6b6259]">
                {info.order.items.map((item, index) => (
                  <li key={`${item.package_name}-${index}`} className="flex items-center justify-between gap-3">
                    <span className="truncate">{item.package_name}{item.qty > 1 ? ` × ${item.qty}` : ""}</span>
                    <span className="shrink-0">{rupiah(item.subtotal)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <form onSubmit={submit} className="mt-3 space-y-3">
              <label className="block">
                <span className="text-[9px] font-label-md uppercase tracking-[0.14em] text-[#6b6259]">
                  {info.mode === "pin" ? "PIN Anda" : "PIN baru"}<RequiredMark />
                </span>
                <input
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  inputMode="numeric"
                  className="mt-1 h-11 w-full border border-black/15 bg-white px-3 text-center font-mono text-lg tracking-[0.45em] focus:outline-none"
                  placeholder="••••••"
                  required
                />
              </label>

              {info.mode === "new" && (
                <label className="block">
                  <span className="text-[9px] font-label-md uppercase tracking-[0.14em] text-[#6b6259]">Ulangi PIN<RequiredMark /></span>
                  <input
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    inputMode="numeric"
                    className="mt-1 h-11 w-full border border-black/15 bg-white px-3 text-center font-mono text-lg tracking-[0.45em] focus:outline-none"
                    placeholder="••••••"
                    required
                  />
                </label>
              )}

              {error && <p className="border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">{error}</p>}

              <button
                type="submit"
                disabled={saving}
                className="h-11 w-full text-[11px] font-label-md uppercase tracking-[0.14em] text-white disabled:opacity-50"
                style={{ backgroundColor: accent }}
              >
                {saving ? "Memproses…" : info.mode === "pin" ? "Masuk dan lihat pesanan" : "Aktifkan dan masuk"}
              </button>
            </form>

            <p className="mt-3 text-[10px] leading-4 text-[#6b6259]">
              {info.mode === "new"
                ? "Pastikan nomor WhatsApp aktif dan milik Anda. Nomor ini akan menjadi akun portal."
                : "PIN ini adalah PIN akun Anda. Tim organizer tidak dapat melihatnya."}
            </p>

            {waHref && info.mode === "pin" && (
              <a href={waHref} target="_blank" rel="noreferrer" className="mt-3 block h-10 border border-black/15 text-center leading-10 text-[10px] font-label-md uppercase tracking-[0.12em]">
                Lupa PIN? Hubungi organizer
              </a>
            )}
          </>
        )}
      </div>
    </main>
  )
}
