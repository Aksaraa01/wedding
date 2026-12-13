"use client"

import CopyTextButton from "@/components/common/CopyTextButton"
import { orderNumber } from "@/lib/referenceNumbers"
import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { formatIdDate } from "@/lib/formatDate"
import { ORDER_STATUS_LABEL, PAYMENT_STATUS_LABEL } from "@/lib/orderFlow"

type Order = {
  id: string
  phone: string
  contact_name: string | null
  status: string
  total: number
  payment_status: string
  dp_amount: number
  event_mode: "same_date" | "different_dates"
  created_at: string
  first_event_date: string | null
  items_count: number
  drafts_count: number
  projects_count: number
}

function rupiah(n: number | null | undefined) {
  return `Rp${Math.round(Number(n) || 0).toLocaleString("id-ID")}`
}

const FILTERS = [
  { key: "all", label: "Semua" },
  { key: "pending", label: "Menunggu" },
  { key: "partially_confirmed", label: "Sebagian" },
  { key: "confirmed", label: "Dikonfirmasi" },
  { key: "cancelled", label: "Dibatalkan" },
]

export default function OrganizerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState("all")
  const [search, setSearch] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    let alive = true
    fetch("/api/organizer/orders", { cache: "no-store" })
      .then(async (res) => {
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || "Gagal memuat pesanan")
        return data
      })
      .then((data) => alive && setOrders(data.orders || []))
      .catch((e: Error) => alive && setError(e.message))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [])

  const filtered = useMemo(() => {
    const byStatus = filter === "all" ? orders : orders.filter((order) => order.status === filter)
    const needle = search.trim().toLowerCase()
    if (!needle) return byStatus
    return byStatus.filter((order) => {
      const reference = orderNumber({ id: order.id }).toLowerCase()
      return (
        String(order.contact_name || "").toLowerCase().includes(needle) ||
        String(order.phone || "").toLowerCase().includes(needle) ||
        reference.includes(needle) ||
        reference.replace("#", "").includes(needle.replace("#", ""))
      )
    })
  }, [orders, filter, search])
  const pending = orders.filter((order) => order.status === "pending").length

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-label-md text-[9px] uppercase tracking-[0.18em] text-brand-terracotta mb-1.5">Pesanan</p>
          <h1 className="text-[22px] font-semibold leading-tight sm:text-3xl">Pesanan klien</h1>
          <p className="mt-1 text-[12px] leading-5 text-brand-slate">
            {orders.length} pesanan diklaim · {pending} menunggu konfirmasi. Pesanan yang belum diklaim klien tidak tampil di sini.
          </p>
        </div>
        <label className="flex h-9 items-center gap-1.5 border border-brand-border bg-white px-2.5">
          <span className="material-symbols-outlined text-[16px] text-brand-slate">search</span>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari nama, WhatsApp, atau nomor pesanan"
            className="w-[210px] bg-transparent text-[11px] outline-none sm:w-[260px]"
          />
        </label>
      </div>

      <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
        {FILTERS.map((item) => (
          <button
            key={item.key}
            onClick={() => setFilter(item.key)}
            className={`shrink-0 px-2.5 py-1.5 text-[9px] font-label-md uppercase tracking-widest border ${filter === item.key ? "bg-brand-charcoal text-brand-cream border-brand-charcoal" : "border-brand-border"}`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error && <p className="border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">{error}</p>}

      {loading ? (
        <p className="text-[12px] text-brand-slate">Memuat pesanan…</p>
      ) : filtered.length === 0 ? (
        <div className="border border-dashed border-brand-border p-8 text-center">
          <p className="text-[15px] font-semibold">Belum ada pesanan</p>
          <p className="mt-1 text-[12px] text-brand-slate">Pesanan dari website atau portal klien muncul di sini setelah diklaim.</p>
        </div>
      ) : (
        <>
          <div className="md:hidden space-y-2">
            {filtered.map((order) => (
              <Link key={order.id} href={`/organizer/app/orders/${order.id}`} className="block border border-brand-border bg-white p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="flex items-center gap-1 text-[9px] font-label-md uppercase tracking-widest text-brand-slate">
                      {orderNumber({ id: order.id })}
                      <CopyTextButton value={orderNumber({ id: order.id })} label="nomor pesanan" />
                    </p>
                    <p className="mt-0.5 text-[13px] font-semibold truncate">{order.contact_name || order.phone}</p>
                    <p className="text-[10px] text-brand-slate">{order.phone}</p>
                  </div>
                  <span className="max-w-[48%] shrink-0 border border-brand-terracotta/30 bg-brand-terracotta/5 px-1.5 py-0.5 text-center text-[8px] font-label-md uppercase leading-tight tracking-widest text-brand-terracotta">
                    {ORDER_STATUS_LABEL[order.status] || order.status}
                  </span>
                </div>
                <div className="mt-2 flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[16px] font-semibold leading-none">{rupiah(order.total)}</p>
                    <p className="mt-1 text-[10px] text-brand-slate">
                      {order.first_event_date ? formatIdDate(order.first_event_date) : "Tanggal menyusul"} · {order.items_count} item
                    </p>
                  </div>
                  <div className="shrink-0 text-right text-[9px] text-brand-slate">
                    <p>{PAYMENT_STATUS_LABEL[order.payment_status] || order.payment_status}</p>
                    <p className="mt-0.5">{order.projects_count}/{order.drafts_count} proyek</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div className="hidden md:block border border-brand-border bg-white overflow-x-auto">
            <table className="w-full text-left text-sm min-w-[820px]">
              <thead className="border-b border-brand-border text-[9px] font-label-md uppercase tracking-widest text-brand-slate">
                <tr>
                  <th className="px-4 py-3">Pesanan</th>
                  <th className="px-4 py-3">Klien</th>
                  <th className="px-4 py-3">Tanggal</th>
                  <th className="px-4 py-3">Item</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Bayar</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {filtered.map((order) => (
                  <tr key={order.id} className="hover:bg-brand-cream/60">
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1">
                        <Link href={`/organizer/app/orders/${order.id}`} className="font-semibold hover:text-brand-terracotta">
                          {orderNumber({ id: order.id })}
                        </Link>
                        <CopyTextButton value={orderNumber({ id: order.id })} label="nomor pesanan" />
                      </span>
                      <p className="text-[10px] text-brand-slate">{order.projects_count}/{order.drafts_count} proyek</p>
                    </td>
                    <td className="px-4 py-3 text-[12px]">
                      <p className="font-semibold">{order.contact_name || "-"}</p>
                      <p className="text-[10px] text-brand-slate">{order.phone}</p>
                    </td>
                    <td className="px-4 py-3 text-[12px]">{order.first_event_date ? formatIdDate(order.first_event_date) : "-"}</td>
                    <td className="px-4 py-3 text-[12px]">{order.items_count}</td>
                    <td className="px-4 py-3 text-[12px] font-semibold">{rupiah(order.total)}</td>
                    <td className="px-4 py-3 text-[11px]">{PAYMENT_STATUS_LABEL[order.payment_status] || order.payment_status}</td>
                    <td className="px-4 py-3 text-[10px] font-label-md uppercase tracking-widest">{ORDER_STATUS_LABEL[order.status] || order.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}
