"use client"

import { useEffect, useMemo, useState } from "react"

type Item = { commission: number; commission_max: number; commission_percent: number }
type Group = { key: string; items: Item[] }

function rupiah(n: number) {
  return `Rp${Math.round(Number(n) || 0).toLocaleString("id-ID")}`
}

export default function OrganizerCataloguePage() {
  const [groups, setGroups] = useState<Group[]>([])
  const [packagesUrl, setPackagesUrl] = useState("https://wedding.aksaraa.com/customize")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [commission, setCommission] = useState<{ accrued: number; paid: number; total: number } | null>(null)

  useEffect(() => {
    fetch("/api/organizer/commissions", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => { if (data?.summary) setCommission(data.summary) })
      .catch(() => null)

    fetch("/api/organizer/catalogue", { cache: "no-store" })
      .then(async (res) => {
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || "Gagal memuat katalog")
        setGroups(data.groups || [])
        if (data.packages_url) setPackagesUrl(data.packages_url)
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  const summary = useMemo(() => {
    const items = groups.flatMap((g) => g.items)
    const caps = items.map((i) => i.commission_max).filter((n) => n > 0)
    return {
      percent: items[0]?.commission_percent || 20,
      capMin: caps.length ? Math.min(...caps) : 0,
      capMax: caps.length ? Math.max(...caps) : 0,
    }
  }, [groups])

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-label-md text-[10px] uppercase tracking-[0.2em] text-brand-terracotta mb-2">Katalog Aksaraa</p>
          <h1 className="font-headline-md text-3xl">Paket Aksaraa</h1>
          <p className="mt-1 max-w-2xl text-sm text-brand-slate">
            Halaman paket yang sama dengan wedding.aksaraa.com. Organizer menjual dengan harga resmi, menagih klien, lalu
            menyetor neto ke Aksaraa.
          </p>
        </div>
        <a
          href={packagesUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 border border-brand-border bg-white px-4 py-2.5 text-[10px] font-label-md uppercase tracking-[0.14em] hover:bg-brand-cream"
        >
          <span className="material-symbols-outlined text-[16px]">open_in_new</span>
          Buka di tab baru
        </a>
      </div>

      {commission && (
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Komisi accrued", value: commission.accrued },
            { label: "Sudah dibayar", value: commission.paid },
            { label: "Total komisi", value: commission.total },
          ].map((item) => (
            <div key={item.label} className="border border-brand-border bg-white px-4 py-3">
              <p className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">{item.label}</p>
              <p className="font-headline-md text-xl mt-1">{rupiah(item.value)}</p>
            </div>
          ))}
        </div>
      )}

      <div className="border border-brand-border bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-sm">
          <div>
            <p className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">Komisi organizer</p>
            <p className="font-headline-md text-xl">{loading ? "…" : `${summary.percent}%`}</p>
          </div>
          <div>
            <p className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">Batas maksimum</p>
            <p className="text-[12px]">
              {loading
                ? "…"
                : summary.capMin
                  ? `${rupiah(summary.capMin)} sampai ${rupiah(summary.capMax)} per produk`
                  : "Tanpa batas"}
            </p>
          </div>
          <div>
            <p className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">Cara bayar</p>
            <p className="text-[12px]">Klien bayar ke organizer, organizer setor neto ke Aksaraa.</p>
          </div>
        </div>
        {error && <p className="mt-2 text-[11px] text-red-700">{error}</p>}
      </div>

      <div className="border border-brand-border bg-white overflow-hidden">
        <iframe
          src="/customize?embed=organizer"
          title="Paket Aksaraa"
          className="w-full h-[calc(100dvh-16rem)] min-h-[720px] md:min-h-[820px]"
          loading="lazy"
        />
      </div>
      <p className="text-[10px] text-brand-slate">
        Harga di halaman ini mengikuti price book resmi dan tidak bisa diubah dari portal organizer.
      </p>
    </div>
  )
}
