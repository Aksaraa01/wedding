"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import RequiredMark from "@/components/order/RequiredMark"
import {
  orderItemSubtotal,
  orderVerticalConfig,
  type OrderEventDetails,
} from "@/lib/orderFlow"
import { CUSTOM_FIELD_PREFIX, resolveOrderFormFields, type OrderFormField } from "@/lib/orderFormConfig"

export type OrderPackage = {
  id: string
  name: string
  description: string | null
  category?: string | null
  group_name?: string | null
  price: number
  inclusions: string[]
  cover_url: string | null
  media: { kind?: string; url: string }[]
  is_featured: boolean
}

type Props = {
  org: {
    slug: string
    name: string
    logo_url: string | null
    primary_color: string
    accent_color: string
    whatsapp: string | null
  }
  vertical: string | null
  packages: OrderPackage[]
  source: "website" | "portal"
  loggedIn: boolean
  initialName?: string
  initialPhone?: string
  backHref: string
  fields?: OrderFormField[]
  initialPackageId?: string
}

type SubmitResult = {
  claim_url?: string
  redirect?: string
  order?: { id: string; total: number }
}

function rupiah(n: number) {
  return `Rp${Math.round(Number(n) || 0).toLocaleString("id-ID")}`
}

export default function OrderCatalogue({
  org,
  vertical,
  packages,
  source,
  loggedIn,
  initialName = "",
  initialPhone = "",
  backHref,
  fields,
  initialPackageId,
}: Props) {
  const config = useMemo(() => orderVerticalConfig(vertical), [vertical])
  const formFields = useMemo(() => resolveOrderFormFields(vertical, fields), [vertical, fields])
  const accent = org.primary_color || "#8D4D39"

  const [qty, setQty] = useState<Record<string, number>>(() =>
    initialPackageId ? { [initialPackageId]: 1 } : {},
  )
  const [search, setSearch] = useState("")
  const [group, setGroup] = useState("all")
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<"same_date" | "different_dates">("same_date")
  const [sameDate, setSameDate] = useState("")
  const [lineDates, setLineDates] = useState<Record<string, string>>({})
  const [singleDetails, setSingleDetails] = useState<OrderEventDetails>({})
  const [dateDetails, setDateDetails] = useState<Record<string, OrderEventDetails>>({})
  const [contact, setContact] = useState({ name: initialName, phone: initialPhone, notes: "" })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [result, setResult] = useState<SubmitResult | null>(null)

  // A signed-in client orders as themselves; the contact form is only for a
  // website visitor who has no account yet.
  const needsContactForm = source === "website" && !loggedIn

  const selected = packages.filter((pkg) => (qty[pkg.id] || 0) > 0)
  const unitCount = selected.reduce((sum, pkg) => sum + (qty[pkg.id] || 0), 0)
  const total = selected.reduce((sum, pkg) => sum + orderItemSubtotal(pkg.price, qty[pkg.id] || 0), 0)

  const lineDate = (id: string) => (mode === "same_date" ? sameDate : lineDates[id] || "")
  const dates = useMemo(() => {
    const set = new Set<string>()
    for (const pkg of selected) {
      const date = mode === "same_date" ? sameDate : lineDates[pkg.id]
      if (date) set.add(date)
    }
    return [...set].sort()
  }, [selected, mode, sameDate, lineDates])

  const categories = useMemo(() => {
    const map = new Map<string, OrderPackage[]>()
    for (const pkg of packages) {
      const label = String(pkg.category || "").trim() || "Paket lainnya"
      const bucket = map.get(label) || []
      bucket.push(pkg)
      map.set(label, bucket)
    }
    return [...map.entries()].map(([label, items]) => ({ label, items }))
  }, [packages])

  const query = search.trim().toLowerCase()
  const matches = (pkg: OrderPackage) => {
    if (!query) return true
    return [pkg.name, pkg.description, pkg.category, ...(pkg.inclusions || [])]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(query)
  }
  const visible = packages.filter(
    (pkg) => (group === "all" || (String(pkg.category || "").trim() || "Paket lainnya") === group) && matches(pkg),
  )
  const grouped = group === "all" && !query && categories.length > 1

  function setCount(id: string, next: number) {
    setQty((prev) => ({ ...prev, [id]: Math.max(0, Math.min(99, next)) }))
  }

  function withField(details: OrderEventDetails, key: string, value: string): OrderEventDetails {
    if (key.startsWith(CUSTOM_FIELD_PREFIX)) {
      return { ...details, custom: { ...(details.custom || {}), [key]: value } }
    }
    return { ...details, [key]: value }
  }

  function fieldValue(details: OrderEventDetails, field: OrderFormField): unknown {
    if (field.key.startsWith(CUSTOM_FIELD_PREFIX)) return details.custom?.[field.key]
    return (details as Record<string, unknown>)[field.key]
  }

  function setSingleField(key: string, value: string) {
    setSingleDetails((prev) => withField(prev, key, value))
  }

  function setDateField(date: string, key: string, value: string) {
    setDateDetails((prev) => ({ ...prev, [date]: withField(prev[date] || {}, key, value) }))
  }

  function renderFields(
    value: OrderEventDetails,
    onChange: (key: string, next: string) => void,
    prefix: string,
  ) {
    return formFields
      .filter((field) => field.enabled)
      .map((field) => {
        const current = fieldValue(value, field)
        const text = field.type === "number" && current ? String(current) : String(current ?? "")
        return (
          <label key={`${prefix}-${field.key}`} className="block">
            <span className="text-[9px] font-label-md uppercase tracking-[0.12em] text-brand-slate">
              {field.label}
              {field.required ? <RequiredMark /> : null}
            </span>
            {field.type === "textarea" ? (
              <textarea
                value={text}
                onChange={(e) => onChange(field.key, e.target.value)}
                rows={2}
                className="mt-1 w-full border border-brand-border bg-white px-2.5 py-2 text-[13px] focus:outline-none"
              />
            ) : (
              <input
                value={text}
                onChange={(e) => onChange(field.key, e.target.value)}
                inputMode={field.type === "number" ? "numeric" : undefined}
                className="mt-1 h-10 w-full border border-brand-border bg-white px-2.5 text-[13px] focus:outline-none"
              />
            )}
          </label>
        )
      })
  }

  async function submit() {
    setError("")
    if (selected.length === 0) return setError("Pilih minimal satu paket.")
    if (mode === "same_date" && !sameDate) return setError("Tanggal acara (harapan selesai) wajib diisi.")
    if (mode === "different_dates" && selected.some((pkg) => !lineDates[pkg.id])) {
      return setError("Isi tanggal untuk setiap paket.")
    }
    const requiredFields = formFields.filter((field) => field.enabled && field.required)
    for (const date of dates) {
      const details = mode === "same_date" ? singleDetails : dateDetails[date] || {}
      for (const field of requiredFields) {
        if (!String(fieldValue(details, field) ?? "").trim()) {
          return setError(`${field.label} wajib diisi.`)
        }
      }
    }
    if (needsContactForm && !contact.name.trim()) return setError("Nama pemesan wajib diisi.")
    if (needsContactForm && String(contact.phone).replace(/\D/g, "").length < 8) {
      return setError("Nomor WhatsApp wajib diisi.")
    }

    const storageKey = `aksaraa_order_idem_${org.slug}`
    let idempotencyKey = ""
    try {
      idempotencyKey = sessionStorage.getItem(storageKey) || ""
      if (!idempotencyKey) {
        idempotencyKey =
          typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID()
            : `order-${Date.now()}-${Math.random().toString(36).slice(2)}`
        sessionStorage.setItem(storageKey, idempotencyKey)
      }
    } catch {
      idempotencyKey = `order-${Date.now()}-${Math.random().toString(36).slice(2)}`
    }

    const events =
      mode === "same_date"
        ? dates.map((date) => ({ event_date: date, ...singleDetails }))
        : dates.map((date) => ({ event_date: date, ...(dateDetails[date] || {}) }))

    setSubmitting(true)
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          org_slug: org.slug,
          source,
          event_mode: mode,
          items: selected.map((pkg) => ({
            wo_package_id: pkg.id,
            qty: qty[pkg.id] || 1,
            event_date: lineDate(pkg.id),
          })),
          events,
          contact,
          idempotency_key: idempotencyKey,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Gagal membuat pesanan.")
      try {
        sessionStorage.removeItem(storageKey)
      } catch {}
      setResult(data)
      if (data.claim_url || data.redirect) {
        window.location.href = data.claim_url || data.redirect
      }
    } catch (e) {
      setError((e as Error).message)
      setSubmitting(false)
    }
  }

  function renderPackageCard(pkg: OrderPackage) {
    const count = qty[pkg.id] || 0
    const cover = pkg.cover_url || pkg.media.find((m) => m.kind !== "video")?.url || null
    return (
      <article key={pkg.id} className={`flex flex-col border bg-white ${count > 0 ? "border-brand-terracotta" : "border-brand-border"}`}>
        <div className="relative aspect-square w-full overflow-hidden bg-brand-cream">
          {cover ? (
            <img src={cover} alt="" className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <span className="material-symbols-outlined text-[28px] text-brand-slate/40">local_offer</span>
            </div>
          )}
          {pkg.is_featured && (
            <span className="absolute left-1.5 top-1.5 bg-white/90 px-1.5 py-0.5 text-[8px] font-label-md uppercase tracking-wide">
              Populer
            </span>
          )}
          {count > 0 && (
            <span
              className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-bold text-white"
              style={{ backgroundColor: accent }}
            >
              {count}
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col p-2 sm:p-2.5">
          <h2 className="line-clamp-2 text-[12px] font-medium leading-[1.35] sm:text-[13px]">{pkg.name}</h2>
          <p className="mt-1 text-[13px] font-semibold sm:text-sm" style={{ color: accent }}>{rupiah(pkg.price)}</p>
          {pkg.inclusions.length > 0 && (
            <div className="mt-1 space-y-0.5">
              {pkg.inclusions.slice(0, 2).map((inc) => (
                <p key={inc} className="line-clamp-1 text-[10px] text-brand-slate">✓ {inc}</p>
              ))}
            </div>
          )}
          <div className="mt-auto pt-2">
            {count === 0 ? (
              <button
                type="button"
                onClick={() => setCount(pkg.id, 1)}
                aria-label={`Tambah ${pkg.name}`}
                className="h-8 w-full border text-[10px] font-label-md uppercase tracking-[0.1em]"
                style={{ borderColor: `${accent}66`, color: accent }}
              >
                Tambah
              </button>
            ) : (
              <div className="flex h-8 items-center justify-between border border-brand-border">
                <button
                  type="button"
                  onClick={() => setCount(pkg.id, count - 1)}
                  aria-label={`Kurangi ${pkg.name}`}
                  className="flex h-8 w-8 items-center justify-center text-sm"
                >
                  −
                </button>
                <span className="text-[12px] font-semibold">{count}</span>
                <button
                  type="button"
                  onClick={() => setCount(pkg.id, count + 1)}
                  aria-label={`Tambah ${pkg.name}`}
                  className="flex h-8 w-8 items-center justify-center"
                  style={{ color: accent }}
                >
                  <span className="material-symbols-outlined text-[16px]">add</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </article>
    )
  }

  function renderPackageRow(pkg: OrderPackage) {
    const count = qty[pkg.id] || 0
    const cover = pkg.cover_url || pkg.media.find((m) => m.kind !== "video")?.url || null
    return (
      <article key={pkg.id} className={`flex border bg-white ${count > 0 ? "border-brand-terracotta" : "border-brand-border"}`}>
        <div className="relative h-24 w-24 shrink-0 overflow-hidden bg-brand-cream sm:h-28 sm:w-28">
          {cover ? (
            <img src={cover} alt="" className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <span className="material-symbols-outlined text-[24px] text-brand-slate/40">local_offer</span>
            </div>
          )}
          {pkg.is_featured && (
            <span className="absolute left-1 top-1 bg-white/90 px-1 py-0.5 text-[7px] font-label-md uppercase tracking-wide">Populer</span>
          )}
          {count > 0 && (
            <span
              className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-bold text-white"
              style={{ backgroundColor: accent }}
            >
              {count}
            </span>
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col p-2.5">
          <h2 className="line-clamp-2 text-[12px] font-medium leading-tight sm:text-[13px]">{pkg.name}</h2>
          <p className="mt-0.5 text-[13px] font-semibold sm:text-sm" style={{ color: accent }}>{rupiah(pkg.price)}</p>
          {pkg.inclusions.length > 0 && (
            <p className="mt-0.5 line-clamp-1 text-[10px] text-brand-slate">✓ {pkg.inclusions[0]}</p>
          )}
          <div className="mt-auto flex justify-end pt-1.5">
            {count === 0 ? (
              <button
                type="button"
                onClick={() => setCount(pkg.id, 1)}
                aria-label={`Tambah ${pkg.name}`}
                className="h-7 border px-3 text-[9px] font-label-md uppercase tracking-[0.1em]"
                style={{ borderColor: `${accent}66`, color: accent }}
              >
                Tambah
              </button>
            ) : (
              <div className="flex h-7 items-center justify-between border border-brand-border">
                <button
                  type="button"
                  onClick={() => setCount(pkg.id, count - 1)}
                  aria-label={`Kurangi ${pkg.name}`}
                  className="flex h-7 w-7 items-center justify-center text-sm"
                >
                  −
                </button>
                <span className="min-w-6 text-center text-[11px] font-semibold">{count}</span>
                <button
                  type="button"
                  onClick={() => setCount(pkg.id, count + 1)}
                  aria-label={`Tambah ${pkg.name}`}
                  className="flex h-7 w-7 items-center justify-center"
                  style={{ color: accent }}
                >
                  <span className="material-symbols-outlined text-[15px]">add</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </article>
    )
  }

  return (
    <main className="min-h-screen bg-brand-cream pb-24 text-brand-charcoal">
      <header className="sticky top-0 z-30 border-b border-brand-border bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-12 max-w-5xl items-center gap-1.5 px-2">
          <Link href={backHref} aria-label="Kembali" className="-ml-1 flex h-10 w-10 items-center justify-center">
            <span className="material-symbols-outlined text-[22px]">arrow_back</span>
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12px] font-semibold leading-tight">{org.name}</p>
            <p className="text-[10px] leading-tight text-brand-slate">Katalog paket</p>
          </div>
          <button
            type="button"
            onClick={() => selected.length > 0 && setOpen(true)}
            aria-label="Keranjang pesanan"
            className="relative flex h-10 w-10 items-center justify-center"
          >
            <span className="material-symbols-outlined text-[22px]">shopping_bag</span>
            {unitCount > 0 && (
              <span
                className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-bold text-white"
                style={{ backgroundColor: accent }}
              >
                {unitCount}
              </span>
            )}
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-3 py-3 sm:px-6 sm:py-6">
        <h1 className="text-[18px] font-semibold leading-tight sm:text-2xl">Pilih paket</h1>
        <p className="mt-1 text-[11px] leading-4 text-brand-slate sm:text-[13px] sm:leading-5">
          {source === "portal"
            ? "Pesanan langsung masuk ke portal Anda."
            : "Isi tanggal dan data acara, lalu aktifkan akun portal dengan PIN."}
        </p>

        {packages.length === 0 ? (
          <div className="mt-4 border border-dashed border-brand-border bg-white p-8 text-center">
            <p className="text-[13px] font-semibold">Belum ada paket</p>
            <p className="mt-1 text-[11px] text-brand-slate">Organizer belum menayangkan paket yang bisa dipesan.</p>
          </div>
        ) : (
          <>
            <div className="relative mt-3">
              <span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-[18px] text-brand-slate">search</span>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari paket atau layanan"
                aria-label="Cari paket"
                className="h-10 w-full border border-brand-border bg-white pl-9 pr-9 text-[13px] focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Hapus pencarian"
                  className="absolute right-1 top-1 flex h-8 w-8 items-center justify-center text-brand-slate"
                >
                  <span className="material-symbols-outlined text-[17px]">close</span>
                </button>
              )}
            </div>

            <div className="mt-2 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setGroup("all")}
                aria-pressed={group === "all"}
                className={`h-6 shrink-0 border px-2 text-[9px] font-medium ${group === "all" ? "border-transparent text-white" : "border-brand-border bg-white text-brand-slate"}`}
                style={group === "all" ? { backgroundColor: accent } : undefined}
              >
                Semua {packages.length}
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.label}
                  type="button"
                  onClick={() => setGroup(cat.label)}
                  aria-pressed={group === cat.label}
                  className={`h-6 shrink-0 border px-2 text-[9px] font-medium ${group === cat.label ? "border-transparent text-white" : "border-brand-border bg-white text-brand-slate"}`}
                  style={group === cat.label ? { backgroundColor: accent } : undefined}
                >
                  {cat.label} {cat.items.length}
                </button>
              ))}
            </div>

            {query && (
              <p className="mt-2 text-[10px] text-brand-slate">{visible.length} hasil untuk “{search.trim()}”</p>
            )}

            {visible.length === 0 ? (
              <div className="mt-4 border border-dashed border-brand-border bg-white p-6 text-center">
                <p className="text-[12px] font-semibold">Paket tidak ditemukan</p>
                <p className="mt-1 text-[11px] text-brand-slate">Coba kata lain atau pilih grup lain.</p>
                <button
                  type="button"
                  onClick={() => { setSearch(""); setGroup("all") }}
                  className="mt-2 h-8 border border-brand-border px-3 text-[10px] font-label-md uppercase tracking-widest"
                >
                  Hapus filter
                </button>
              </div>
            ) : grouped ? (
              <div className="mt-4 space-y-5">
                {categories.map((cat) => {
                  const items = cat.items.filter(matches)
                  if (items.length === 0) return null
                  return (
                    <section key={cat.label}>
                      <div className="flex items-end justify-between gap-3">
                        <h2 className="text-[13px] font-semibold">{cat.label}</h2>
                        <span className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">{items.length} paket</span>
                      </div>
                      <div className="mt-2">
                        {items.length === 1 ? (
                          renderPackageRow(items[0])
                        ) : (
                          <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3 lg:grid-cols-4">
                            {items.map(renderPackageCard)}
                          </div>
                        )}
                      </div>
                    </section>
                  )
                })}
              </div>
            ) : visible.length === 1 ? (
              renderPackageRow(visible[0])
            ) : (
              <div className="mt-3 grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3 lg:grid-cols-4">
                {visible.map(renderPackageCard)}
              </div>
            )}
          </>
        )}
      </div>

      {selected.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-brand-border bg-white/95 backdrop-blur">
          <div
            className="mx-auto flex max-w-5xl items-center gap-3 px-3 py-2 sm:px-6"
            style={{ paddingBottom: "calc(0.5rem + env(safe-area-inset-bottom))" }}
          >
            <div className="min-w-0 flex-1">
              <p className="text-[10px] text-brand-slate">{unitCount} {config.unitLabel} dipilih</p>
              <p className="text-[15px] font-semibold leading-tight sm:text-lg">{rupiah(total)}</p>
            </div>
            <button
              type="button"
              onClick={() => { setOpen(true); setError("") }}
              className="h-11 shrink-0 px-5 text-[11px] font-label-md uppercase tracking-[0.12em] text-white"
              style={{ backgroundColor: accent }}
            >
              Pesan
            </button>
          </div>
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-[60] flex bg-white sm:items-center sm:justify-center sm:bg-black/50 sm:p-6">
          <div className="flex h-full w-full flex-col bg-brand-cream sm:h-auto sm:max-h-[90vh] sm:max-w-lg sm:border sm:border-brand-border">
            <header className="flex h-12 shrink-0 items-center justify-between border-b border-brand-border bg-white px-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                disabled={submitting}
                className="flex h-10 w-10 items-center justify-center disabled:opacity-40"
                aria-label="Tutup pesanan"
              >
                <span className="material-symbols-outlined text-[22px]">close</span>
              </button>
              <p className="text-[13px] font-semibold">Pesanan</p>
              <span className="flex h-10 w-10 items-center justify-center text-[11px] text-brand-slate">{unitCount}</span>
            </header>

            <div className="flex-1 space-y-4 overflow-y-auto px-3 py-3">
              <p className="text-right text-[10px] text-brand-slate"><span className="text-red-600">*</span> Wajib diisi</p>
              <section className="space-y-1.5">
                {selected.map((pkg) => (
                  <div key={pkg.id} className="flex items-center gap-2 border border-brand-border bg-white p-2">
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-[12px] font-medium leading-tight">{pkg.name}</p>
                      <p className="mt-0.5 text-[10px] text-brand-slate">{rupiah(pkg.price)} × {qty[pkg.id]}</p>
                    </div>
                    <p className="shrink-0 text-[12px] font-semibold">{rupiah(orderItemSubtotal(pkg.price, qty[pkg.id] || 0))}</p>
                    <button
                      type="button"
                      onClick={() => setCount(pkg.id, 0)}
                      aria-label={`Hapus ${pkg.name}`}
                      className="flex h-9 w-8 shrink-0 items-center justify-center text-brand-slate"
                    >
                      <span className="material-symbols-outlined text-[17px]">delete</span>
                    </button>
                  </div>
                ))}
              </section>

              <section>
                <p className="mb-1.5 text-[9px] font-label-md uppercase tracking-[0.14em] text-brand-slate">Jadwal</p>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setMode("same_date")}
                    className={`h-9 text-[10px] font-label-md uppercase tracking-[0.08em] ${mode === "same_date" ? "text-white" : "border border-brand-border bg-white"}`}
                    style={mode === "same_date" ? { backgroundColor: accent } : undefined}
                  >
                    Tanggal sama
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("different_dates")}
                    className={`h-9 text-[10px] font-label-md uppercase tracking-[0.08em] ${mode === "different_dates" ? "text-white" : "border border-brand-border bg-white"}`}
                    style={mode === "different_dates" ? { backgroundColor: accent } : undefined}
                  >
                    Tanggal berbeda
                  </button>
                </div>

                {mode === "same_date" ? (
                  <label className="mt-2 block">
                    <span className="text-[9px] font-label-md uppercase tracking-[0.12em] text-brand-slate">Tanggal acara (harapan selesai)<RequiredMark /></span>
                    <input
                      type="date"
                      value={sameDate}
                      onChange={(e) => setSameDate(e.target.value)}
                      className="mt-1 h-10 w-full border border-brand-border bg-white px-2.5 text-[13px]"
                    />
                  </label>
                ) : (
                  <div className="mt-2 space-y-1.5">
                    {selected.map((pkg) => (
                      <label key={pkg.id} className="block">
                        <span className="line-clamp-1 text-[9px] font-label-md uppercase tracking-[0.12em] text-brand-slate">{pkg.name}<RequiredMark /></span>
                        <input
                          type="date"
                          value={lineDates[pkg.id] || ""}
                          onChange={(e) => setLineDates((prev) => ({ ...prev, [pkg.id]: e.target.value }))}
                          className="mt-1 h-10 w-full border border-brand-border bg-white px-2.5 text-[13px]"
                        />
                      </label>
                    ))}
                  </div>
                )}
              </section>

              <section className="space-y-2">
                <p className="text-[9px] font-label-md uppercase tracking-[0.14em] text-brand-slate">Detail {config.eventLabel}</p>
                {dates.length === 0 && (
                  <p className="text-[11px] text-brand-slate">Isi tanggal dulu untuk melengkapi detail {config.eventLabel}.</p>
                )}
                {mode === "same_date"
                  ? dates.map((date) => (
                      <div key={date} className="space-y-1.5 border border-brand-border bg-white p-2.5">
                        <p className="text-[11px] font-semibold">{date}</p>
                        {renderFields(singleDetails, setSingleField, `single-${date}`)}
                      </div>
                    ))
                  : dates.map((date) => (
                      <div key={date} className="space-y-1.5 border border-brand-border bg-white p-2.5">
                        <p className="text-[11px] font-semibold">{date}</p>
                        {renderFields(dateDetails[date] || {}, (key, next) => setDateField(date, key, next), `date-${date}`)}
                      </div>
                    ))}
              </section>

              <section className="space-y-2">
                <p className="text-[9px] font-label-md uppercase tracking-[0.14em] text-brand-slate">Kontak</p>
                {needsContactForm ? (
                  <>
                    <label className="block">
                      <span className="text-[9px] font-label-md uppercase tracking-[0.12em] text-brand-slate">Nama pemesan<RequiredMark /></span>
                      <input
                        value={contact.name}
                        onChange={(e) => setContact({ ...contact, name: e.target.value })}
                        className="mt-1 h-10 w-full border border-brand-border bg-white px-2.5 text-[13px]"
                        placeholder="Nama Anda"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[9px] font-label-md uppercase tracking-[0.12em] text-brand-slate">Nomor WhatsApp<RequiredMark /></span>
                      <input
                        value={contact.phone}
                        onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                        inputMode="tel"
                        className="mt-1 h-10 w-full border border-brand-border bg-white px-2.5 text-[13px]"
                        placeholder="0812…"
                      />
                    </label>
                  </>
                ) : (
                  <p className="border border-brand-border bg-white px-2.5 py-2 text-[12px]">
                    Atas nama <span className="font-semibold">{contact.name || "akun Anda"}</span>
                    {contact.phone ? ` · ${contact.phone}` : ""}
                  </p>
                )}
                <label className="block">
                  <span className="text-[9px] font-label-md uppercase tracking-[0.12em] text-brand-slate">Catatan (opsional)</span>
                  <textarea
                    value={contact.notes}
                    onChange={(e) => setContact({ ...contact, notes: e.target.value })}
                    rows={2}
                    className="mt-1 w-full border border-brand-border bg-white px-2.5 py-2 text-[13px]"
                  />
                </label>
                <p className="text-[10px] leading-4 text-brand-slate">
                  {needsContactForm
                    ? "Pastikan nomor WhatsApp aktif dan milik Anda. Nomor ini akan menjadi akun portal."
                    : "Pesanan akan langsung masuk ke portal Anda."}
                </p>
              </section>

              {error && <p className="border border-red-200 bg-red-50 px-2.5 py-2 text-[11px] text-red-700">{error}</p>}
              {result?.claim_url && (
                <p className="border border-emerald-200 bg-emerald-50 px-2.5 py-2 text-[11px] text-emerald-800">
                  Pesanan dibuat. Mengalihkan ke halaman aktivasi akun…
                </p>
              )}
            </div>

            <footer
              className="shrink-0 border-t border-brand-border bg-white px-3 py-2"
              style={{ paddingBottom: "calc(0.5rem + env(safe-area-inset-bottom))" }}
            >
              <div className="flex items-center gap-2.5">
                <div className="min-w-0 flex-1">
                  <p className="text-[9px] font-label-md uppercase tracking-wider text-brand-slate">Total</p>
                  <p className="text-[15px] font-semibold leading-tight">{rupiah(total)}</p>
                </div>
                <button
                  type="button"
                  onClick={submit}
                  disabled={submitting}
                  className="h-11 px-5 text-[11px] font-label-md uppercase tracking-[0.1em] text-white disabled:opacity-50"
                  style={{ backgroundColor: accent }}
                >
                  {submitting ? "Mengirim…" : "Kirim pesanan"}
                </button>
              </div>
            </footer>
          </div>
        </div>
      )}
    </main>
  )
}
