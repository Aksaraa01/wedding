"use client"

import { useEffect, useState } from "react"
import ImageField from "@/components/organizer/ImageField"
import MediaListField from "@/components/organizer/MediaListField"
import type { WoAttachment } from "@/lib/attachments"

type Pkg = {
  id: string
  name: string
  group_id?: string | null
  group_name?: string | null
  description: string | null
  price: number
  inclusions: string[]
  entitlement_package_code: string | null
  included_package_codes: string[] | null
  cover_url: string | null
  media: WoAttachment[]
  is_featured: boolean
  is_active: boolean
  sort_order: number
}

type CatalogueItem = {
  code: string
  name: string
  group: string
  price: number
  price_is_from: boolean
  commission: number
  net: number
}
type CatalogueGroup = { key: string; label: string; note: string; items: CatalogueItem[] }

const INVITATION_CODES = new Set(["essential", "signature", "prestige", "elite"])

type PackageGroup = { id: string; name: string }

const EMPTY = {
  id: "",
  name: "",
  group_id: "",
  group_name: "",
  description: "",
  price: 0,
  inclusions: "",
  entitlement_package_code: "",
  included_package_codes: [] as string[],
  cover_url: "",
  media: [] as WoAttachment[],
  is_featured: false,
  is_active: true,
  sort_order: 0,
}

function rupiah(n: number) {
  return `Rp${Math.round(Number(n) || 0).toLocaleString("id-ID")}`
}

export default function OrganizerPackagesPage() {
  const [packages, setPackages] = useState<Pkg[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ ...EMPTY })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [catalogue, setCatalogue] = useState<CatalogueGroup[]>([])
  const [groups, setGroups] = useState<PackageGroup[]>([])
  const [newGroup, setNewGroup] = useState(false)
  const [groupNote, setGroupNote] = useState("")
  const [search, setSearch] = useState("")

  async function load() {
    setLoading(true)
    const [pkgRes, catRes] = await Promise.all([
      fetch("/api/organizer/packages", { cache: "no-store" }),
      fetch("/api/organizer/catalogue", { cache: "no-store" }),
    ])
    const data = await pkgRes.json()
    setPackages(data.packages || [])
    setGroups(data.groups || [])
    if (catRes.ok) {
      const cat = await catRes.json()
      setCatalogue(cat.groups || [])
    }
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  function edit(p: Pkg) {
    setForm({
      id: p.id,
      name: p.name,
      group_id: p.group_id || "",
      group_name: "",
      description: p.description || "",
      price: p.price,
      inclusions: (p.inclusions || []).join("\n"),
      entitlement_package_code: p.entitlement_package_code || "",
      included_package_codes: Array.isArray(p.included_package_codes) && p.included_package_codes.length > 0
        ? [p.included_package_codes[0]]
        : p.entitlement_package_code
          ? [p.entitlement_package_code]
          : [],
      cover_url: p.cover_url || "",
      media: Array.isArray(p.media) ? p.media : [],
      is_featured: p.is_featured,
      is_active: p.is_active,
      sort_order: p.sort_order,
    })
    setNewGroup(false)
    setError("")
    setOpen(true)
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError("")
    try {
      const res = await fetch("/api/organizer/packages", {
        method: form.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          group_id: newGroup ? "" : form.group_id,
          group_name: newGroup ? form.group_name : "",
          inclusions: form.inclusions.split("\n").map((v) => v.trim()).filter(Boolean),
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan paket")
      setOpen(false)
      setForm({ ...EMPTY })
      setNewGroup(false)
      await load()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  const query = search.trim().toLowerCase()
  const filteredPackages = query
    ? packages.filter((p) =>
        [p.name, p.group_name, ...(p.inclusions || [])].some((value) =>
          String(value || "").toLowerCase().includes(query),
        ),
      )
    : packages

  const selectedItems = catalogue.flatMap((g) => g.items).filter((i) => form.included_package_codes.includes(i.code))
  const officialTotal = selectedItems.reduce((n, i) => n + i.price, 0)
  const commissionTotal = selectedItems.reduce((n, i) => n + i.commission, 0)
  const netTotal = selectedItems.reduce((n, i) => n + i.net, 0)
  const marginAfterAksaraa = Number(form.price || 0) - netTotal

  // One Aksaraa product per organizer package, like the wedding package page.
  // Selecting another family replaces the previous choice.
  function selectProduct(code: string) {
    setForm((f) => {
      const selected = f.included_package_codes[0] === code
      if (selected) {
        return { ...f, included_package_codes: [], entitlement_package_code: "" }
      }
      return {
        ...f,
        included_package_codes: [code],
        entitlement_package_code: INVITATION_CODES.has(code) ? code : "",
      }
    })
  }

  async function renameGroup(group: PackageGroup, next: string) {
    const name = next.trim().slice(0, 80)
    if (!name || name === group.name) return
    setGroupNote("")
    const res = await fetch("/api/organizer/packages/groups", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: group.id, name }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      setGroupNote(data.error || "Gagal mengganti nama grup.")
      return
    }
    setGroupNote(`Grup "${name}" diperbarui untuk semua paketnya.`)
    await load()
  }

  async function deleteGroup(group: PackageGroup) {
    if (!confirm(`Hapus grup "${group.name}"? Paket di dalamnya tetap ada tanpa grup.`)) return
    setGroupNote("")
    const res = await fetch("/api/organizer/packages/groups", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: group.id }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      setGroupNote(data.error || "Gagal menghapus grup.")
      return
    }
    setGroupNote(`Grup "${group.name}" dihapus.`)
    await load()
  }

  async function archive(p: Pkg) {
    if (!confirm(`Nonaktifkan paket "${p.name}"?`)) return
    await fetch("/api/organizer/packages", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: p.id }),
    })
    await load()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-label-md text-[10px] uppercase tracking-[0.2em] text-brand-terracotta mb-2">Paket</p>
          <h1 className="font-headline-md text-3xl">Paket & harga organizer</h1>
          <p className="mt-2 text-sm text-brand-slate">Ini harga yang Anda jual ke klien. Tambahkan produk Aksaraa (undangan, buku tamu, galeri) sebagai bagian paket, dan biaya ke Aksaraa langsung terlihat.</p>
          <a href="/organizer/app/catalogue" className="mt-2 inline-flex items-center gap-1 text-[10px] font-label-md uppercase tracking-widest text-brand-terracotta underline">
            Lihat paket Aksaraa
            <span className="material-symbols-outlined text-[14px]">open_in_new</span>
          </a>
        </div>
        <button onClick={() => { setForm({ ...EMPTY }); setError(""); setOpen(true) }} className="bg-brand-charcoal text-brand-cream px-4 py-2.5 text-[10px] font-label-md uppercase tracking-[0.14em]">+ Paket baru</button>
      </div>

      <div className="flex items-center gap-2 border border-brand-border bg-white px-3 py-2.5">
        <span className="material-symbols-outlined text-[18px] text-brand-slate">search</span>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari paket, grup, atau inklusi…"
          aria-label="Cari paket"
          className="min-w-0 flex-1 border-none bg-transparent text-sm focus:ring-0"
        />
        {search && (
          <button type="button" onClick={() => setSearch("")} className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate hover:text-brand-charcoal">
            Bersihkan
          </button>
        )}
      </div>

      {groups.length > 0 && (
        <div className="border border-brand-border bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-border px-4 py-3">
            <p className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Grup paket</p>
            <span className="text-[10px] text-brand-slate">Ubah nama di tempat, atau hapus untuk melepas paketnya.</span>
          </div>
          <ul className="divide-y divide-brand-border">
            {groups.map((group) => (
              <li key={group.id} className="flex items-center gap-2 px-4 py-2">
                <input
                  defaultValue={group.name}
                  onBlur={(e) => renameGroup(group, e.target.value)}
                  maxLength={80}
                  aria-label={`Nama grup ${group.name}`}
                  className="min-w-0 flex-1 border border-transparent bg-transparent px-2 py-1.5 text-sm hover:border-brand-border focus:border-brand-border focus:bg-white"
                />
                <button
                  type="button"
                  onClick={() => deleteGroup(group)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center border border-brand-border hover:bg-brand-cream"
                  aria-label={`Hapus grup ${group.name}`}
                >
                  <span className="material-symbols-outlined text-[16px]">delete</span>
                </button>
              </li>
            ))}
          </ul>
          {groupNote && <p className="border-t border-brand-border px-4 py-2 text-[11px] text-brand-slate">{groupNote}</p>}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-brand-slate">Memuat paket…</p>
      ) : filteredPackages.length === 0 ? (
        <div className="border border-dashed border-brand-border p-10 text-center">
          <p className="font-headline-sm text-xl">{packages.length === 0 ? "Belum ada paket" : "Paket tidak ditemukan"}</p>
          <p className="mt-2 text-sm text-brand-slate">
            {packages.length === 0
              ? "Buat paket pertama agar bisa dipilih saat menambah proyek."
              : `Tidak ada paket yang cocok dengan “${search}”. Coba kata lain.`}
          </p>
          <button onClick={() => setOpen(true)} className="mt-4 bg-brand-charcoal text-brand-cream px-4 py-2 text-[10px] font-label-md uppercase tracking-widest">Buat paket</button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredPackages.map((p) => (
            <article key={p.id} className={`border bg-white ${p.is_active ? "border-brand-border" : "border-dashed opacity-60"}`}>
              {p.cover_url ? (
                <img src={p.cover_url} alt="" className="w-full aspect-[16/10] object-cover" />
              ) : (
                <div className="w-full aspect-[16/10] bg-brand-cream flex items-center justify-center text-brand-slate">
                  <span className="material-symbols-outlined text-[28px]">image</span>
                </div>
              )}
              <div className="p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  {p.group_name && <p className="text-[9px] font-label-md uppercase tracking-widest text-brand-terracotta">{p.group_name}</p>}
                  <h2 className="font-headline-sm text-xl">{p.name}</h2>
                  <p className="font-headline-md text-2xl mt-1">{rupiah(p.price)}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  {p.is_featured && <span className="border border-brand-terracotta px-1.5 py-0.5 text-[9px] font-label-md uppercase tracking-widest text-brand-terracotta">Featured</span>}
                  {!p.is_active && <span className="border border-brand-border px-1.5 py-0.5 text-[9px] font-label-md uppercase tracking-widest text-brand-slate">Nonaktif</span>}
                </div>
              </div>
              {p.description && <p className="mt-2 text-sm text-brand-slate">{p.description}</p>}
              <ul className="mt-3 space-y-1 text-[12px] text-brand-slate">
                {(p.inclusions || []).slice(0, 6).map((inc) => <li key={inc}>✓ {inc}</li>)}
              </ul>
              <p className="mt-3 text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Aksaraa: {(() => {
                const included = (p.included_package_codes && p.included_package_codes.length > 0)
                  ? p.included_package_codes
                  : p.entitlement_package_code
                    ? [p.entitlement_package_code]
                    : []
                const items = catalogue.flatMap((g) => g.items).filter((i) => included.includes(i.code))
                if (items.length === 0) return "tanpa produk"
                const net = items.reduce((n, i) => n + i.net, 0)
                return `${items.length} produk · setor ${rupiah(net)}`
              })()} · Media: {p.media?.length || 0}</p>
              <div className="mt-4 flex gap-2">
                <button onClick={() => edit(p)} className="flex-1 border border-brand-border px-3 py-2 text-[10px] font-label-md uppercase tracking-widest hover:bg-brand-cream">Edit</button>
                {p.is_active && <button onClick={() => archive(p)} className="border border-brand-border px-3 py-2 text-[10px] font-label-md uppercase tracking-widest text-red-700 hover:bg-red-50">Nonaktifkan</button>}
              </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-[60] bg-black/40 flex items-start justify-center overflow-y-auto p-4 md:p-8">
          <form onSubmit={submit} className="w-full max-w-lg bg-brand-cream border border-brand-border shadow-2xl">
            <div className="flex items-center justify-between border-b border-brand-border px-5 py-4">
              <h2 className="font-headline-sm text-xl">{form.id ? "Edit paket" : "Paket baru"}</h2>
              <button type="button" onClick={() => setOpen(false)} className="w-9 h-9 border border-brand-border flex items-center justify-center" aria-label="Tutup"><span className="material-symbols-outlined">close</span></button>
            </div>
            <div className="p-5 space-y-3">
              <label className="block">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Nama paket</span>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm" placeholder="Gold - Full Planning" required />
              </label>
              <label className="block">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Grup paket (opsional)</span>
                <select
                  value={newGroup ? "__new" : form.group_id}
                  onChange={(e) => {
                    const value = e.target.value
                    if (value === "__new") {
                      setNewGroup(true)
                      setForm({ ...form, group_id: "", group_name: "" })
                      return
                    }
                    setNewGroup(false)
                    setForm({ ...form, group_id: value, group_name: "" })
                  }}
                  className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm"
                >
                  <option value="">Tanpa grup</option>
                  {groups.map((g) => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                  <option value="__new">+ Grup baru</option>
                </select>
                {newGroup && (
                  <input
                    value={form.group_name}
                    onChange={(e) => setForm({ ...form, group_name: e.target.value })}
                    className="mt-2 w-full border border-brand-border bg-white px-3 py-2 text-sm"
                    placeholder="Contoh: Wedding, Salon, Corporate"
                    maxLength={80}
                    required
                  />
                )}
                <span className="text-[10px] text-brand-slate">Paket dengan grup yang sama tampil berkelompok di website organizer.</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Harga (Rp)</span>
                  <input type="number" min={0} value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm" />
                </label>
              </div>

              <div className="border border-brand-border bg-white p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Produk Aksaraa dalam paket</p>
                    <p className="mt-0.5 text-[11px] text-brand-slate">Opsional. Pilih undangan, buku tamu, galeri, atau kombinasinya. Harga resmi, komisi, dan setoran ke Aksaraa dihitung otomatis.</p>
                  </div>
                  <a href="/organizer/app/catalogue" className="shrink-0 text-[10px] font-label-md uppercase tracking-widest text-brand-terracotta underline">Katalog</a>
                </div>

                {catalogue.length === 0 ? (
                  <p className="mt-2 text-[11px] text-brand-slate">Katalog Aksaraa belum termuat.</p>
                ) : (
                  <>
                  <label className="mt-3 flex cursor-pointer items-start gap-2 border border-brand-border px-2 py-1.5">
                    <input
                      type="radio"
                      name="aksaraa-product"
                      checked={form.included_package_codes.length === 0}
                      onChange={() => setForm({ ...form, included_package_codes: [], entitlement_package_code: "" })}
                      className="mt-1"
                    />
                    <span className="text-[12px] font-semibold">Tanpa produk Aksaraa</span>
                  </label>
                  {catalogue.map((group) => (
                    <div key={group.key} className="mt-3">
                      <p className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">{group.label}</p>
                      <div className="mt-1 space-y-1">
                        {group.items.map((item) => {
                          const checked = form.included_package_codes.includes(item.code)
                          return (
                            <label
                              key={item.code}
                              className={`flex cursor-pointer items-start gap-2 border px-2 py-1.5 ${checked ? "border-brand-terracotta bg-brand-terracotta/5" : "border-brand-border"}`}
                            >
                              <input
                                type="radio"
                                name="aksaraa-product"
                                checked={checked}
                                onChange={() => selectProduct(item.code)}
                                className="mt-1"
                              />
                              <span className="min-w-0 flex-1">
                                <span className="block text-[12px] font-semibold">{item.name}</span>
                                <span className="block text-[10px] text-brand-slate">
                                  {item.price_is_from ? "mulai " : ""}{rupiah(item.price)} · komisi {rupiah(item.commission)} · setor {rupiah(item.net)}
                                </span>
                              </span>
                            </label>
                          )
                        })}
                      </div>
                    </div>
                  ))}
                  </>
                )}

                {selectedItems.length > 0 && (
                  <div className="mt-3 border-t border-brand-border pt-2">
                    <div className="grid grid-cols-3 gap-2 text-[11px]">
                      <div>
                        <p className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">Harga resmi</p>
                        <p className="font-semibold">{rupiah(officialTotal)}</p>
                      </div>
                      <div>
                        <p className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">Komisi reseller</p>
                        <p className="font-semibold text-brand-terracotta">{rupiah(commissionTotal)}</p>
                      </div>
                      <div>
                        <p className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">Setor ke Aksaraa</p>
                        <p className="font-semibold">{rupiah(netTotal)}</p>
                      </div>
                    </div>
                    <p className={`mt-2 text-[10px] ${marginAfterAksaraa < 0 ? "text-red-700" : "text-brand-slate"}`}>
                      Harga paket Anda {rupiah(form.price)} · setelah setor ke Aksaraa tersisa {rupiah(marginAfterAksaraa)}
                      {marginAfterAksaraa < 0 ? " (kurang dari biaya Aksaraa)" : ""}
                    </p>
                  </div>
                )}
              </div>
              <label className="block">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Deskripsi</span>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm" />
              </label>
              <label className="block">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Inclusion (satu per baris)</span>
                <textarea value={form.inclusions} onChange={(e) => setForm({ ...form, inclusions: e.target.value })} rows={5} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm" placeholder={"Konsultasi unlimited\nKoordinasi vendor\nDekorasi & bunga\nUndangan digital"} />
              </label>
              <ImageField
                label="Cover paket"
                value={form.cover_url}
                onChange={(url) => setForm({ ...form, cover_url: url })}
                hint="Gambar utama kartu paket"
              />
              <MediaListField value={form.media} onChange={(media) => setForm({ ...form, media })} />
              <div className="flex flex-wrap gap-4 text-xs">
                <label className="flex items-center gap-2"><input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} /> Tampilkan sebagai unggulan</label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} /> Aktif</label>
              </div>
              {error && <p className="text-sm text-red-700 bg-red-50 border border-red-200 px-3 py-2">{error}</p>}
            </div>
            <div className="form-actions border-t border-brand-border px-5 py-4">
              <button type="button" onClick={() => setOpen(false)} className="border border-brand-border px-4 py-2 text-[10px] font-label-md uppercase tracking-widest">Batal</button>
              <button type="submit" disabled={saving} className="bg-brand-charcoal text-brand-cream px-4 py-2 text-[10px] font-label-md uppercase tracking-widest disabled:opacity-50">{saving ? "Menyimpan…" : "Simpan paket"}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
