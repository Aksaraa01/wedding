"use client"

import CopyTextButton from "@/components/common/CopyTextButton"
import { use, useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { formatIdDate } from "@/lib/formatDate"
import RequiredMark from "@/components/order/RequiredMark"
import {
  DRAFT_STATUS_LABEL,
  ORDER_STATUS_LABEL,
  PAYMENT_STATUS_LABEL,
  orderVerticalConfig,
  type OrderEventDetails,
  type OrderEventFieldKey,
} from "@/lib/orderFlow"
import { projectNumber } from "@/lib/referenceNumbers"
import { PACKAGE_LABELS } from "@/lib/packages"

type OrderItem = {
  id: string
  package_name: string
  unit_price: number
  qty: number
  subtotal: number
  event_date: string | null
  draft_project_id: string | null
  wedding_profile_id: string | null
  status: string
}

type Draft = {
  id: string
  name: string
  event_date: string | null
  details: OrderEventDetails
  status: string
  wedding_profile_id: string | null
  sort_order: number
}

type Order = {
  id: string
  phone: string
  contact_name: string | null
  status: string
  vertical: string
  event_mode: "same_date" | "different_dates"
  total: number
  payment_status: string
  dp_amount: number
  payment_method: string | null
  payment_note: string | null
  notes: string | null
  claimed_at: string | null
  created_at: string
}

type Profile = {
  id: string
  bride_name: string
  groom_name: string
  slug: string
  estimated_wedding_date: string | null
  wo_stage: string
  wo_progress: number
  payment_status: string
  is_published: boolean
  cancelled_at?: string | null
}
type OrderProduct = { wedding_profile_id: string; package_code: string; price: number; status: string }

type Detail = {
  order: Order
  order_number: string
  items: OrderItem[]
  drafts: Draft[]
  profiles: Profile[]
  products: OrderProduct[]
  order_fields?: { key: string; label: string }[]
}

function rupiah(n: number | null | undefined) {
  return `Rp${Math.round(Number(n) || 0).toLocaleString("id-ID")}`
}

export default function OrganizerOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [detail, setDetail] = useState<Detail | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState("")
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [confirmTarget, setConfirmTarget] = useState<{ ids: string[]; label: string } | null>(null)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<{ itemId: string; name: string } | null>(null)
  const [selectedDrafts, setSelectedDrafts] = useState<string[]>([])
  const [editing, setEditing] = useState<Record<string, { name: string; event_date: string; details: OrderEventDetails }>>({})
  const [payment, setPayment] = useState({ status: "UNPAID", dp: 0, method: "", note: "" })

  const load = useCallback(async () => {
    const res = await fetch(`/api/organizer/orders/${id}`, { cache: "no-store" })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || "Gagal memuat pesanan")
    setDetail(data)
    setPayment({
      status: data.order.payment_status || "UNPAID",
      dp: Number(data.order.dp_amount) || 0,
      method: data.order.payment_method || "",
      note: data.order.payment_note || "",
    })
    return data as Detail
  }, [id])

  useEffect(() => {
    let alive = true
    load()
      .catch((e: Error) => {
        if (alive) setError(e.message)
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [load])

  const config = useMemo(() => orderVerticalConfig(detail?.order.vertical), [detail?.order.vertical])

  const itemsByDraft = useMemo(() => {
    const map = new Map<string, OrderItem[]>()
    for (const item of detail?.items || []) {
      if (!item.draft_project_id) continue
      const bucket = map.get(item.draft_project_id) || []
      bucket.push(item)
      map.set(item.draft_project_id, bucket)
    }
    return map
  }, [detail?.items])

  async function call(path: string, init: RequestInit, success: string) {
    setBusy(path)
    setError("")
    setNotice("")
    try {
      const res = await fetch(path, init)
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || "Aksi gagal")
      await load()
      setNotice(success)
      return data
    } catch (e) {
      setError((e as Error).message)
      return null
    } finally {
      setBusy("")
    }
  }

  async function savePayment() {
    await call(
      `/api/organizer/orders/${id}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payment_status: payment.status,
          dp_amount: payment.dp,
          payment_method: payment.method,
          payment_note: payment.note,
        }),
      },
      "Pembayaran diperbarui.",
    )
  }

  function editOf(draft: Draft) {
    return (
      editing[draft.id] || {
        name: draft.name,
        event_date: draft.event_date || "",
        details: (draft.details || {}) as OrderEventDetails,
      }
    )
  }

  async function saveDraft(draft: Draft) {
    const draftEdit = editOf(draft)
    await call(
      `/api/organizer/orders/${id}/drafts/${draft.id}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draftEdit),
      },
      "Draf diperbarui.",
    )
    setEditing((prev) => {
      const next = { ...prev }
      delete next[draft.id]
      return next
    })
  }

  async function deleteDraft(draft: Draft) {
    if (!confirm(`Hapus draf "${draft.name}"? Hanya draf kosong yang bisa dihapus.`)) return
    await call(
      `/api/organizer/orders/${id}/drafts/${draft.id}`,
      { method: "DELETE" },
      "Draf dihapus.",
    )
  }

  async function splitProject(draft: Draft) {
    const items = (detail?.items || []).filter((item) => item.draft_project_id === draft.id)
    if (items.length < 2) return
    for (const item of items.slice(1)) {
      await call(
        `/api/organizer/orders/${id}/drafts`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "split", draft_id: draft.id, item_ids: [item.id] }),
        },
        "Proyek dipecah per item.",
      )
    }
  }

  async function cancelOrder() {
    setCancelOpen(false)
    await call(`/api/organizer/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "cancelled" }),
    }, "Pesanan dibatalkan.")
  }

  async function removeItem() {
    if (!deleteTarget) return
    const target = deleteTarget
    setDeleteTarget(null)
    await call(
      `/api/organizer/orders/${id}/items/${target.itemId}`,
      { method: "DELETE" },
      "Item dihapus dari pesanan.",
    )
  }

  async function mergeSelected() {
    if (selectedDrafts.length < 2) return setError("Pilih minimal dua draf untuk digabungkan.")
    const drafts = selectedDrafts
      .map((draftId) => detail?.drafts.find((draft) => draft.id === draftId))
      .filter(Boolean) as Draft[]
    const target = drafts[0]
    await call(
      `/api/organizer/orders/${id}/drafts`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "merge",
          target_id: target.id,
          source_ids: drafts.slice(1).map((draft) => draft.id),
        }),
      },
      "Draf digabungkan.",
    )
    setSelectedDrafts([])
  }

  async function confirmDrafts(draftIds?: string[]) {
    const label = draftIds?.length ? "draf terpilih" : "semua draf"
    if (!confirm(`Konfirmasi ${label} menjadi proyek?`)) return
    const data = await call(
      `/api/organizer/orders/${id}/confirm`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draftIds?.length ? { draft_ids: draftIds } : {}),
      },
      "Proyek berhasil dibuat.",
    )
    if (data?.profiles?.length) {
      setNotice(`${data.profiles.length} proyek dibuat. Klien sudah mendapat notifikasi.`)
    }
  }

  if (loading) return <p className="text-sm text-brand-slate">Memuat pesanan…</p>
  if (!detail) {
    return (
      <div className="border border-dashed border-brand-border p-10 text-center">
        <p className="font-headline-sm text-xl">Pesanan tidak ditemukan</p>
        <p className="mt-2 text-sm text-brand-slate">{error || "Pesanan mungkin belum diklaim klien."}</p>
        <Link href="/organizer/app/orders" className="mt-4 inline-block border border-brand-border px-4 py-2 text-[10px] font-label-md uppercase tracking-widest">
          Kembali ke pesanan
        </Link>
      </div>
    )
  }

  const { order, drafts, profiles } = detail
  const draftCount = drafts.filter((draft) => draft.status === "draft").length
  const removable = selectedDrafts.length > 1
  const singleSelected = selectedDrafts.length === 1 ? drafts.find((draft) => draft.id === selectedDrafts[0]) || null : null
  const singleSelectedItems = singleSelected ? (itemsByDraft.get(singleSelected.id) || []) : []
  const canMerge = removable && selectedDrafts
    .map((draftId) => drafts.find((draft) => draft.id === draftId)?.event_date || "")
    .every((date, _, all) => date === all[0])

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <Link href="/organizer/app/orders" className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">← Semua pesanan</Link>
          <h1 className="mt-1 flex items-center gap-1.5 text-[22px] font-semibold leading-tight break-words sm:text-3xl">
            Pesanan {detail.order_number}
            <CopyTextButton value={detail.order_number} label="nomor pesanan" />
          </h1>
          <p className="mt-0.5 text-[12px] text-brand-slate">
            {order.contact_name || "-"} · {order.phone} · {formatIdDate(String(order.created_at).slice(0, 10))}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 self-start">
          <span className="border border-brand-terracotta/30 bg-brand-terracotta/5 px-2 py-1 text-[8px] font-label-md uppercase tracking-widest text-brand-terracotta">
            {ORDER_STATUS_LABEL[order.status] || order.status}
          </span>
          {order.status !== "cancelled" && (
            <button
              type="button"
              onClick={() => setCancelOpen(true)}
              disabled={busy !== ""}
              className="border border-brand-border px-2 py-1 text-[8px] font-label-md uppercase tracking-widest text-red-700 disabled:opacity-40"
            >
              Batalkan pesanan
            </button>
          )}
        </div>
      </div>

      {error && <p className="border border-red-200 bg-red-50 px-2.5 py-2 text-[12px] text-red-700">{error}</p>}
      {notice && <p className="border border-emerald-200 bg-emerald-50 px-2.5 py-2 text-[12px] text-emerald-800">{notice}</p>}

      <div className="grid gap-3 lg:grid-cols-[1.4fr_1fr] lg:gap-4">
        <section className="border border-brand-border bg-white p-3.5">
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">Total pesanan</p>
              <p className="text-[22px] font-semibold leading-tight sm:text-3xl">{rupiah(order.total)}</p>
            </div>
            <div className="text-right text-[10px] text-brand-slate">
              <p>{detail.items.length} item</p>
              <p>{order.event_mode === "same_date" ? "Satu tanggal" : "Beberapa tanggal"}</p>
            </div>
          </div>
          <div className="mt-3 divide-y divide-brand-border border-t border-brand-border">
            {detail.items.map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-2 py-2">
                <div className="min-w-0">
                  <p className="text-[12px] font-semibold truncate">{item.package_name}</p>
                  <p className="text-[10px] text-brand-slate">
                    {item.event_date ? formatIdDate(item.event_date) : "Tanggal menyusul"} · {rupiah(item.unit_price)} × {item.qty}
                  </p>
                </div>
                <p className="shrink-0 text-[11px] font-semibold">{rupiah(item.subtotal)}</p>
              </div>
            ))}
          </div>
          {order.notes && <p className="mt-2 text-[11px] text-brand-slate whitespace-pre-line">Catatan klien: {order.notes}</p>}
        </section>

        <section className="border border-brand-border bg-white p-3.5 space-y-2.5">
          <p className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">Pembayaran dari klien</p>
          <p className="text-[9px] leading-4 text-brand-slate">Pembayaran klien ke organizer. Ini terpisah dari pembayaran produk Aksaraa yang diatur ops.</p>
          <label className="block">
            <span className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">Status</span>
            <select value={payment.status} onChange={(e) => setPayment({ ...payment, status: e.target.value })} className="mt-0.5 h-10 w-full border border-brand-border bg-white px-2.5 text-[12px]">
              <option value="UNPAID">Belum bayar</option>
              <option value="PARTIAL_DP">DP</option>
              <option value="FULLY_PAID">Lunas</option>
            </select>
          </label>
          <label className="block">
            <span className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">Nominal dibayar</span>
            <input
              type="text"
              inputMode="numeric"
              value={payment.dp > 0 ? `Rp${payment.dp.toLocaleString("id-ID")}` : "Rp0"}
              onChange={(e) => {
                const digits = Number(e.target.value.replace(/[^0-9]/g, "")) || 0
                setPayment({ ...payment, dp: Math.min(Number(order.total) || 0, digits) })
              }}
              className="mt-0.5 h-10 w-full border border-brand-border bg-white px-2.5 text-[12px]"
            />
          </label>
          <label className="block">
            <span className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">Metode</span>
            <select value={payment.method} onChange={(e) => setPayment({ ...payment, method: e.target.value })} className="mt-0.5 h-10 w-full border border-brand-border bg-white px-2.5 text-[12px]">
              <option value="">Belum dipilih</option>
              <option value="transfer">Transfer</option>
              <option value="cash">Tunai</option>
              <option value="qris">QRIS</option>
              <option value="lainnya">Lainnya</option>
            </select>
          </label>
          <label className="block">
            <span className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">Catatan</span>
            <input value={payment.note} onChange={(e) => setPayment({ ...payment, note: e.target.value })} className="mt-0.5 h-10 w-full border border-brand-border bg-white px-2.5 text-[12px]" />
          </label>
          <button
            onClick={savePayment}
            disabled={busy !== ""}
            className="h-10 w-full bg-brand-charcoal text-brand-cream text-[9px] font-label-md uppercase tracking-widest disabled:opacity-50"
          >
            {busy.endsWith(`/orders/${id}`) ? "Menyimpan…" : "Simpan pembayaran"}
          </button>
        </section>
      </div>

      <section className="space-y-2.5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-[15px] font-semibold sm:text-xl">Draf proyek</h2>
            <p className="text-[10px] leading-4 text-brand-slate">
              Satu baris adalah satu draf proyek. Centang beberapa baris untuk menggabungkannya.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setConfirmTarget({ ids: [], label: "semua draf" })}
              disabled={draftCount === 0 || busy !== ""}
              className="h-9 bg-brand-terracotta px-3 text-[9px] font-label-md uppercase tracking-[0.1em] text-white disabled:opacity-40"
            >
              Konfirmasi proyek
            </button>
            {selectedDrafts.length > 1 && (
              <button
                onClick={mergeSelected}
                disabled={!canMerge || busy !== ""}
                className="h-9 border border-brand-border px-2.5 text-[9px] font-label-md uppercase tracking-widest disabled:opacity-40"
              >
                Gabungkan {selectedDrafts.length} draf
              </button>
            )}
            {singleSelected && singleSelectedItems.length > 1 && (
              <button
                onClick={() => splitProject(singleSelected)}
                disabled={busy !== ""}
                className="h-9 border border-brand-border px-2.5 text-[9px] font-label-md uppercase tracking-widest disabled:opacity-40"
              >
                Pecah proyek
              </button>
            )}
          </div>
        </div>

        {canMerge === false && selectedDrafts.length > 1 && (
          <p className="text-[10px] text-brand-terracotta">Gabungkan hanya draf dengan tanggal yang sama.</p>
        )}

        <div className="divide-y divide-brand-border border border-brand-border bg-white">
          {drafts.length === 0 && <p className="p-3 text-[12px] text-brand-slate">Belum ada draf.</p>}
          {drafts.map((draft) => {
            const items = itemsByDraft.get(draft.id) || []
            const draftEdit = editOf(draft)
            const isEditing = Boolean(editing[draft.id])
            const draftBusy = busy.includes(draft.id)
            const total = items.reduce((sum, item) => sum + Number(item.subtotal || 0), 0)
            return (
              <div key={draft.id} className="space-y-2 p-3">
                <div className="flex items-start gap-2">
                  {draft.status === "draft" ? (
                    <input
                      type="checkbox"
                      checked={selectedDrafts.includes(draft.id)}
                      onChange={(e) =>
                        setSelectedDrafts((prev) => (e.target.checked ? [...prev, draft.id] : prev.filter((x) => x !== draft.id)))
                      }
                      className="mt-1 h-4 w-4 shrink-0 accent-brand-terracotta"
                      title="Centang untuk digabung atau dipecah"
                    />
                  ) : (
                    <span className="mt-1 h-4 w-4 shrink-0" />
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold leading-tight break-words">{draft.name}</p>
                    <p className="mt-0.5 text-[10px] text-brand-slate">
                      {draft.event_date ? formatIdDate(draft.event_date) : "Tanggal menyusul"} ·{" "}
                      {DRAFT_STATUS_LABEL[draft.status] || draft.status} · {items.length} item
                    </p>
                    {items.length > 0 ? (
                      <div className="mt-1 space-y-0.5">
                        {items.map((item) => (
                          <div key={item.id} className="flex items-center gap-2 text-[10px] leading-4 text-brand-slate">
                            <span className="min-w-0 flex-1 truncate">
                              {item.package_name}
                              {item.qty > 1 ? ` × ${item.qty}` : ""}
                            </span>
                            <span className="shrink-0">{rupiah(item.subtotal)}</span>
                            {draft.status === "draft" && item.status !== "confirmed" && (
                              <button
                                type="button"
                                onClick={() => setDeleteTarget({ itemId: item.id, name: item.package_name })}
                                disabled={busy !== ""}
                                title="Hapus item dari pesanan"
                                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-brand-border/70 bg-white text-brand-slate transition-colors hover:bg-red-50 hover:text-red-700 active:scale-95 disabled:opacity-40"
                              >
                                <span className="material-symbols-outlined text-[15px]">delete</span>
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-1 text-[10px] leading-4 text-brand-slate">Tanpa item</p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <span className="mr-1 whitespace-nowrap text-[10px] text-brand-slate">{rupiah(total)}</span>
                    <button
                      type="button"
                      onClick={() => setEditing((prev) => ({ ...prev, [draft.id]: draftEdit }))}
                      disabled={busy !== "" || draft.status !== "draft"}
                      title={draft.status === "draft" ? "Ubah tanggal dan detail" : "Draf sudah dikonfirmasi"}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-border bg-white shadow-sm transition-colors hover:bg-brand-cream active:scale-95 disabled:opacity-40"
                    >
                      <span className="material-symbols-outlined text-[19px] text-brand-charcoal">edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteDraft(draft)}
                      disabled={busy !== "" || items.length > 0}
                      title={items.length > 0 ? "Kosongkan item sebelum menghapus" : "Hapus draf"}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-border bg-white shadow-sm transition-colors hover:bg-red-50 active:scale-95 disabled:opacity-40"
                    >
                      <span className="material-symbols-outlined text-[19px] text-red-700">delete</span>
                    </button>
                  </div>
                </div>

                {draft.status === "draft" && (
                  <button
                    type="button"
                    onClick={() => setConfirmTarget({ ids: [draft.id], label: draft.name })}
                    disabled={busy !== ""}
                    className="h-8 border border-brand-terracotta px-3 text-[8px] font-label-md uppercase tracking-widest text-brand-terracotta disabled:opacity-40"
                  >
                    Konfirmasi draf
                  </button>
                )}

                {isEditing && (
                  <div className="space-y-2 border-t border-brand-border pt-2.5">
                    <label className="block">
                      <span className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">Nama draf<RequiredMark /></span>
                      <input
                        value={draftEdit.name}
                        onChange={(e) => setEditing((prev) => ({ ...prev, [draft.id]: { ...draftEdit, name: e.target.value } }))}
                        className="mt-0.5 h-10 w-full border border-brand-border bg-white px-2.5 text-[12px]"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">Tanggal acara</span>
                      <input
                        type="date"
                        value={draftEdit.event_date}
                        onChange={(e) => setEditing((prev) => ({ ...prev, [draft.id]: { ...draftEdit, event_date: e.target.value } }))}
                        className="mt-0.5 h-10 w-full border border-brand-border bg-white px-2.5 text-[12px]"
                      />
                    </label>
                    {config.fields.map((field) => (
                      <label key={field.key} className="block">
                        <span className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">{field.label}</span>
                        <input
                          value={String((draftEdit.details[field.key] as string | number | undefined) ?? "")}
                          onChange={(e) =>
                            setEditing((prev) => ({
                              ...prev,
                              [draft.id]: {
                                ...draftEdit,
                                details: {
                                  ...draftEdit.details,
                                  [field.key as OrderEventFieldKey]:
                                    field.type === "number" ? Number(e.target.value) || 0 : e.target.value,
                                },
                              },
                            }))
                          }
                          inputMode={field.type === "number" ? "numeric" : undefined}
                          className="mt-0.5 h-10 w-full border border-brand-border bg-white px-2.5 text-[12px]"
                        />
                      </label>
                    ))}
                    <div className="flex gap-1.5 pt-0.5">
                      <button onClick={() => saveDraft(draft)} disabled={busy !== ""} className="h-9 flex-1 bg-brand-charcoal text-brand-cream text-[9px] font-label-md uppercase tracking-widest disabled:opacity-50">
                        {draftBusy ? "Menyimpan…" : "Simpan"}
                      </button>
                      <button
                        onClick={() =>
                          setEditing((prev) => {
                            const next = { ...prev }
                            delete next[draft.id]
                            return next
                          })
                        }
                        className="h-9 border border-brand-border px-2.5 text-[9px] font-label-md uppercase tracking-widest"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                )}

                {draft.wedding_profile_id && (
                  <Link href={`/organizer/app/projects/${draft.wedding_profile_id}`} className="inline-flex items-center gap-1 text-[9px] font-label-md uppercase tracking-widest text-brand-terracotta">
                    Buka proyek →
                  </Link>
                )}
              </div>
            )
          })}
        </div>
      </section>

      {cancelOpen && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/45 p-3 sm:items-center" role="dialog" aria-modal="true">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5">
            <h3 className="font-headline-sm text-lg leading-tight">Batalkan pesanan?</h3>
            <p className="mt-1 text-[12px] leading-5 text-brand-slate">
              Pesanan {detail.order_number} bernilai <b>{rupiah(order.total)}</b> akan dibatalkan dan proyek di dalamnya
              ditandai <b>Dibatalkan</b> di portal klien maupun organizer.
            </p>

            {detail.products.filter((product) => product.status === "paid").length > 0 && (
              <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3">
                <p className="text-[9px] font-label-md uppercase tracking-widest text-red-700">Produk Aksaraa sudah dibayar</p>
                <ul className="mt-1 space-y-1 text-[11px] text-red-800">
                  {detail.products
                    .filter((product) => product.status === "paid")
                    .map((product) => (
                      <li key={`${product.wedding_profile_id}-${product.package_code}`}>
                        {PACKAGE_LABELS[product.package_code] || product.package_code} · {rupiah(product.price)}
                      </li>
                    ))}
                </ul>
                <p className="mt-1.5 text-[10px] text-red-700">
                  Pembayaran produk Aksaraa tidak dapat dikembalikan (non-refundable). Undangan dengan produk
                  yang sudah dibayar tetap aktif dan antrian ops tetap ada.
                </p>
              </div>
            )}

            {detail.profiles.length > 0 && (
              <ul className="mt-3 space-y-1 text-[11px] text-brand-slate">
                {detail.profiles.map((profile) => (
                  <li key={profile.id}>
                    {profile.bride_name}
                    {profile.groom_name ? ` & ${profile.groom_name}` : ""} · {projectNumber(profile)}
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-4 grid gap-2">
              <button
                type="button"
                onClick={cancelOrder}
                className="h-10 rounded-full bg-red-700 text-[10px] font-label-md uppercase tracking-[0.12em] text-white"
              >
                Ya, batalkan pesanan
              </button>
              <button
                type="button"
                onClick={() => setCancelOpen(false)}
                className="h-10 rounded-full border border-brand-border text-[10px] font-label-md uppercase tracking-[0.12em]"
              >
                Tidak
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmTarget && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/45 p-3 sm:items-center" role="dialog" aria-modal="true">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5">
            <h3 className="font-headline-sm text-lg leading-tight">Konfirmasi proyek?</h3>
            <p className="mt-1 text-[12px] leading-5 text-brand-slate">
              {confirmTarget.ids.length === 0
                ? `${draftCount} draf akan dikonfirmasi menjadi proyek klien.`
                : `Draf “${confirmTarget.label}” akan dikonfirmasi menjadi proyek klien.`}{" "}
              Setelah dikonfirmasi, draf tidak bisa diedit lagi.
            </p>
            <div className="mt-4 grid gap-2">
              <button
                type="button"
                onClick={async () => {
                  const target = confirmTarget
                  setConfirmTarget(null)
                  await confirmDrafts(target.ids.length ? target.ids : undefined)
                }}
                className="h-10 rounded-full bg-brand-terracotta text-[10px] font-label-md uppercase tracking-[0.12em] text-white"
              >
                Ya, konfirmasi
              </button>
              <button
                type="button"
                onClick={() => setConfirmTarget(null)}
                className="h-10 rounded-full border border-brand-border text-[10px] font-label-md uppercase tracking-[0.12em]"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/45 p-3 sm:items-center" role="dialog" aria-modal="true">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5">
            <h3 className="font-headline-sm text-lg leading-tight">Hapus item?</h3>
            <p className="mt-1 text-[12px] leading-5 text-brand-slate">
              “{deleteTarget.name}” akan dihapus dari pesanan ini dan tidak lagi tampil di portal klien.
            </p>
            <div className="mt-4 grid gap-2">
              <button
                type="button"
                onClick={removeItem}
                className="h-10 rounded-full bg-red-700 text-[10px] font-label-md uppercase tracking-[0.12em] text-white"
              >
                Ya, hapus item
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="h-10 rounded-full border border-brand-border text-[10px] font-label-md uppercase tracking-[0.12em]"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}

      <section className="space-y-2">
        <h2 className="text-[15px] font-semibold sm:text-xl">Proyek terkonfirmasi</h2>
        {profiles.length === 0 ? (
          <div className="border border-dashed border-brand-border p-4 text-center">
            <p className="text-[12px] text-brand-slate">Belum ada proyek. Konfirmasi draf untuk membuat proyek klien.</p>
          </div>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2 sm:gap-3">
            {profiles.map((profile) => (
              <Link key={profile.id} href={`/organizer/app/projects/${profile.id}`} className="block border border-brand-border bg-white p-3 hover:border-brand-charcoal">
                <p className="text-[12px] font-semibold">
                  {profile.bride_name}{profile.groom_name ? ` & ${profile.groom_name}` : ""}
                </p>
                <p className="text-[10px] text-brand-slate">{profile.estimated_wedding_date ? formatIdDate(profile.estimated_wedding_date) : "Tanggal menyusul"}</p>
                <p className="mt-1 flex items-center gap-1 text-[9px] font-label-md uppercase tracking-widest text-brand-slate">
                  {projectNumber(profile)}
                  <CopyTextButton value={projectNumber(profile)} label="nomor proyek" />
                </p>
                <div className="mt-1.5 flex items-center justify-between text-[9px] text-brand-slate">
                  <span>{profile.wo_progress}% · {profile.is_published ? "Undangan aktif" : "Disiapkan"}</span>
                  {profile.cancelled_at && (
                    <span className="rounded-full border border-red-300 bg-red-600 px-2 py-0.5 text-[8px] font-label-md uppercase tracking-widest text-white">
                      Dibatalkan
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
