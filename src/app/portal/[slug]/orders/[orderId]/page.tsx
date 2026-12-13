import { projectNumber } from "@/lib/referenceNumbers"
import CopyTextButton from "@/components/common/CopyTextButton"
import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import Link from "next/link"
import { cookies } from "next/headers"
import { supabaseAdmin } from "@/lib/supabase"
import { resolveCoupleUser } from "@/lib/portalAuth"
import { getClientOrder } from "@/lib/orderService"
import { ORDER_STATUS_LABEL, PAYMENT_STATUS_LABEL, orderVerticalConfig } from "@/lib/orderFlow"
import { formatIdDate } from "@/lib/formatDate"
import PortalTabBar from "@/components/portal/PortalTabBar"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: { absolute: "Detail pesanan | Portal klien" },
  robots: { index: false, follow: false },
}

function rupiah(n: number | null | undefined) {
  return `Rp${Math.round(Number(n) || 0).toLocaleString("id-ID")}`
}

function orderNumber(id: string) {
  return `#${String(id).replace(/-/g, "").slice(0, 8).toUpperCase()}`
}

export default async function PortalOrderDetailPage({
  params,
}: {
  params: Promise<{ slug: string; orderId: string }>
}) {
  const { slug, orderId } = await params

  const { data: org } = await supabaseAdmin
    .from("organizations")
    .select("id, slug, name, logo_url, primary_color, whatsapp, status, is_active")
    .eq("slug", slug)
    .maybeSingle()
  if (!org || !org.is_active || org.status === "suspended") notFound()

  const store = await cookies()
  const cookieHeader = store.getAll().map((c) => `${c.name}=${c.value}`).join("; ")
  const couple = await resolveCoupleUser(new Request("http://internal/portal", { headers: { cookie: cookieHeader } }))
  if (!couple) redirect(`/portal/${slug}`)
  if (couple.org && couple.org !== org.id) redirect(`/portal/${slug}`)

  const detail = await getClientOrder(org.id, couple.userId, orderId)
  if (!detail) notFound()

  const { order, items, profiles } = detail
  const config = orderVerticalConfig(order.vertical)
  const accent = org.primary_color || "#8D4D39"
  const statusLabel = ORDER_STATUS_LABEL[order.status] || order.status
  const waDigits = String(org.whatsapp || "").replace(/\D/g, "").replace(/^0/, "62")
  const pending = order.status === "pending" || order.status === "partially_confirmed"

  const statuses = [
    { key: "pending", label: "Menunggu konfirmasi" },
    { key: "confirmed", label: "Proyek dibuat" },
  ]
  const reached = order.status === "confirmed" ? 2 : order.status === "partially_confirmed" ? 1 : 0

  return (
    <main className="min-h-screen bg-[#FBF8F3] text-[#1A1817]">
      <header className="border-b border-black/10 bg-[#FBF8F3]/95 backdrop-blur sticky top-0 z-30">
        <div className="max-w-3xl mx-auto px-4 sm:px-5 h-14 flex items-center gap-2.5">
          <Link href={`/portal/${org.slug}`} aria-label="Kembali" className="w-9 h-9 border border-black/15 flex items-center justify-center">
            <span className="material-symbols-outlined text-[18px]">chevron_left</span>
          </Link>
          <div className="min-w-0">
            <p className="flex items-center gap-1 text-[9px] font-label-md uppercase tracking-widest text-[#6b6259]">
              Pesanan {orderNumber(order.id)}
              <CopyTextButton value={orderNumber(order.id)} label="nomor pesanan" />
            </p>
            <p className="text-[13px] font-semibold leading-tight truncate">{org.name}</p>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 sm:px-5 py-4 pb-28 sm:py-8 sm:pb-28 space-y-4 sm:space-y-5">
        <section className="border border-black/10 bg-white p-3.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[9px] font-label-md uppercase tracking-[0.18em]" style={{ color: accent }}>Total pesanan</p>
              <p className="text-[23px] font-semibold leading-tight sm:text-3xl">{rupiah(order.total)}</p>
              <p className="mt-0.5 text-[10px] text-[#6b6259]">
                {order.event_mode === "same_date" ? "Satu tanggal acara" : "Beberapa tanggal acara"} · {items.length} item
              </p>
            </div>
            <span className="max-w-[46%] border border-black/15 px-1.5 py-0.5 text-center text-[8px] font-label-md uppercase leading-tight tracking-widest" style={{ color: accent }}>{statusLabel}</span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="border border-black/10 bg-[#FBF8F3] p-2.5">
              <p className="text-[8px] font-label-md uppercase tracking-widest text-[#6b6259]">Pembayaran</p>
              <p className="mt-0.5 text-[12px] font-semibold">{PAYMENT_STATUS_LABEL[order.payment_status] || order.payment_status}</p>
              <p className="mt-0.5 text-[10px] text-[#6b6259]">
                {Number(order.dp_amount) > 0 ? `DP ${rupiah(order.dp_amount)}` : "Belum ada pembayaran"}
              </p>
            </div>
            <div className="border border-black/10 bg-[#FBF8F3] p-2.5">
              <p className="text-[8px] font-label-md uppercase tracking-widest text-[#6b6259]">Kontak</p>
              <p className="mt-0.5 text-[12px] font-semibold truncate">{order.contact_name || "-"}</p>
              <p className="mt-0.5 text-[10px] text-[#6b6259]">{order.phone}</p>
            </div>
          </div>

          {order.payment_note && <p className="mt-2 text-[10px] text-[#6b6259]">Catatan pembayaran: {order.payment_note}</p>}

          <div className="mt-3 flex items-center gap-2">
            {statuses.map((step, index) => {
              const done = index < reached
              const active = index === reached && order.status !== "confirmed"
              return (
                <div key={step.key} className="flex items-center gap-1.5 flex-1 min-w-0">
                  <span
                    className="w-4 h-4 rounded-full border flex items-center justify-center shrink-0 text-[9px]"
                    style={done || active ? { backgroundColor: accent, borderColor: accent, color: "white" } : { borderColor: "rgba(0,0,0,0.2)" }}
                  >
                    {done ? "✓" : index + 1}
                  </span>
                  <span className={`text-[8px] font-label-md uppercase leading-tight tracking-wide ${done || active ? "" : "text-[#9a9188]"}`}>{step.label}</span>
                </div>
              )
            })}
          </div>
        </section>

        <section className="border border-black/10 bg-white">
          <div className="px-3.5 py-2.5 border-b border-black/10 flex items-center justify-between">
            <h2 className="text-[15px] font-semibold">Item pesanan</h2>
            <span className="text-[9px] uppercase tracking-widest text-[#6b6259]">{config.eventLabel}</span>
          </div>
          <div className="divide-y divide-black/10">
            {items.map((item) => (
              <div key={item.id} className="px-3.5 py-2.5 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[12px] font-semibold">{item.package_name}</p>
                  <p className="text-[10px] text-[#6b6259]">
                    {item.event_date ? formatIdDate(item.event_date) : "Tanggal menyusul"} · {rupiah(item.unit_price)} × {item.qty}
                  </p>
                </div>
                <p className="text-[12px] font-semibold shrink-0">{rupiah(item.subtotal)}</p>
              </div>
            ))}
          </div>
          <div className="px-3.5 py-2.5 border-t border-black/10 flex items-center justify-between">
            <span className="text-[9px] font-label-md uppercase tracking-widest text-[#6b6259]">Total</span>
            <span className="text-[15px] font-semibold">{rupiah(order.total)}</span>
          </div>
        </section>

        <section className="space-y-2">
          <h2 className="text-[15px] font-semibold">Proyek dari pesanan ini</h2>
          {profiles.length === 0 ? (
            <div className="border border-dashed border-black/15 bg-white p-4 text-center">
              <p className="text-[12px] text-[#6b6259]">
                {pending
                  ? "Organizer sedang menyiapkan proyek Anda. Halaman ini akan diperbarui setelah dikonfirmasi."
                  : "Belum ada proyek yang dikonfirmasi."}
              </p>
            </div>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2 sm:gap-3">
              {profiles.map((profile) => (
                <Link
                  key={String(profile.id)}
                  href={`/portal/${org.slug}/${profile.id}`}
                  className="block border border-black/10 bg-white p-3 hover:border-black/25"
                >
                  <p className="text-[14px] font-semibold leading-tight">
                    {String(profile.bride_name)}{profile.groom_name ? ` & ${String(profile.groom_name)}` : ""}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-[9px] font-label-md uppercase tracking-widest text-[#6b6259]">
                    {projectNumber({ id: String(profile.id) })}
                    <CopyTextButton value={projectNumber({ id: String(profile.id) })} label="nomor proyek" />
                  </p>
                  <p className="mt-0.5 text-[10px] text-[#6b6259]">
                    {profile.estimated_wedding_date ? formatIdDate(String(profile.estimated_wedding_date)) : "Tanggal menyusul"}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between text-[9px] text-[#6b6259]">
                    <span>{PAYMENT_STATUS_LABEL[String(order.payment_status)] || String(order.payment_status)}</span>
                    <span className="inline-flex items-center gap-0.5" style={{ color: accent }}>
                      Buka proyek <span className="material-symbols-outlined text-[13px]">chevron_left</span>
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {order.notes && (
          <section className="border border-black/10 bg-white p-3">
            <p className="text-[8px] font-label-md uppercase tracking-widest text-[#6b6259]">Catatan Anda</p>
            <p className="mt-0.5 text-[11px] leading-5 whitespace-pre-line">{order.notes}</p>
          </section>
        )}

        <Link
          href={`/portal/${org.slug}/paket`}
          className="flex h-11 items-center justify-center px-4 text-[10px] font-label-md uppercase tracking-[0.12em] text-white"
          style={{ backgroundColor: accent }}
        >
          Pesan paket lagi
        </Link>
      </div>

      <PortalTabBar
        items={[
          { href: `/portal/${org.slug}?tab=orders`, label: "Pesanan", icon: "payments", active: true },
          { href: `/portal/${org.slug}?tab=projects`, label: "Proyek", icon: "favorite" },
          { href: `/portal/${org.slug}/paket`, label: "Paket", icon: "shopping_bag" },
          waDigits
            ? { href: `https://wa.me/${waDigits}`, label: "Kontak", icon: "chat", external: true }
            : { href: `/o/${org.slug}`, label: "Kontak", icon: "chat" },
        ]}
      />
    </main>
  )
}
