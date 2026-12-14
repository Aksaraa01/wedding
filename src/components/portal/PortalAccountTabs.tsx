"use client"

import CopyTextButton from "@/components/common/CopyTextButton"
import { useEffect, useState } from "react"
import Link from "next/link"

export type PortalOrderView = {
  id: string
  number: string
  statusLabel: string
  total: string
  paidLabel: string
  dateLabel: string
  itemsCount: number
  projectsCount: number
}

export type PortalProjectView = {
  id: string
  number: string
  cancelled?: boolean
  invitations?: number
  name: string
  dateLabel: string
  packageName: string
  stageLabel: string
  progress: number
  paymentLabel: string
  published: boolean
}

type Props = {
  slug: string
  accent: string
  orders: PortalOrderView[]
  projects: PortalProjectView[]
  initialTab?: "orders" | "projects"
}

export default function PortalAccountTabs({ slug, accent, orders, projects, initialTab }: Props) {
  const [tab, setTab] = useState<"orders" | "projects">(
    initialTab || (orders.length === 0 && projects.length > 0 ? "projects" : "orders"),
  )

  // The bottom navigation changes ?tab=; keep the visible tab in sync.
  useEffect(() => {
    if (initialTab) setTab(initialTab)
  }, [initialTab])

  return (
    <div>
      <div className="grid grid-cols-2 gap-1 rounded-2xl border border-black/10 bg-white p-1" role="tablist" aria-label="Pesanan dan proyek">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "orders"}
          onClick={() => setTab("orders")}
          className={`flex h-9 items-center justify-center gap-1.5 rounded-full text-[11px] font-semibold ${tab === "orders" ? "text-white" : "text-[#6b6259]"}`}
          style={tab === "orders" ? { backgroundColor: accent } : undefined}
        >
          Pesanan
          <span className={`text-[9px] ${tab === "orders" ? "text-white/80" : "text-[#9a9188]"}`}>{orders.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "projects"}
          onClick={() => setTab("projects")}
          className={`flex h-9 items-center justify-center gap-1.5 rounded-full text-[11px] font-semibold ${tab === "projects" ? "text-white" : "text-[#6b6259]"}`}
          style={tab === "projects" ? { backgroundColor: accent } : undefined}
        >
          Proyek
          <span className={`text-[9px] ${tab === "projects" ? "text-white/80" : "text-[#9a9188]"}`}>{projects.length}</span>
        </button>
      </div>

      <div className="mt-3">
        {tab === "orders" &&
          (orders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-black/15 bg-white p-5 text-center">
              <p className="text-[12px] text-[#6b6259]">Belum ada pesanan. Pilih paket untuk memulai.</p>
              <Link
                href={`/portal/${slug}/paket`}
                className="mt-2 inline-flex h-9 items-center px-3 text-[10px] font-label-md uppercase tracking-[0.1em] text-white"
                style={{ backgroundColor: accent }}
              >
                Pesan paket
              </Link>
            </div>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2 sm:gap-3">
              {orders.map((order) => (
                <Link
                  key={order.id}
                  href={`/portal/${slug}/orders/${order.id}`}
                  className="block rounded-2xl border border-black/10 bg-white p-3 hover:border-black/25"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="flex items-center gap-1 text-[9px] font-label-md uppercase tracking-widest text-[#6b6259]">
                        Pesanan {order.number}
                        <CopyTextButton value={order.number} label="nomor pesanan" />
                      </p>
                      <p className="mt-0.5 text-[16px] font-semibold leading-tight">{order.total}</p>
                      <p className="mt-0.5 text-[10px] text-[#6b6259]">{order.dateLabel} · {order.itemsCount} item</p>
                    </div>
                    <span className="max-w-[48%] border border-black/15 px-1.5 py-0.5 text-center text-[8px] font-label-md uppercase leading-tight tracking-widest" style={{ color: accent }}>
                      {order.statusLabel}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between border-t border-black/10 pt-1.5 text-[9px] text-[#6b6259]">
                    <span>Pembayaran: {order.paidLabel}</span>
                    <span>{order.projectsCount} proyek</span>
                  </div>
                </Link>
              ))}
            </div>
          ))}

        {tab === "projects" &&
          (projects.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-black/15 bg-white p-5 text-center">
              <p className="text-[12px] text-[#6b6259]">Proyek muncul setelah organizer mengonfirmasi pesanan Anda.</p>
            </div>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2 sm:gap-3">
              {projects.map((project) => (
                <Link
                  key={project.id}
                  href={`/portal/${slug}/${project.id}`}
                  className="block rounded-2xl border border-black/10 bg-white p-3 hover:border-black/25"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 text-[15px] font-semibold leading-tight">
                        {project.name}
                        {!project.cancelled && (project.invitations || 1) > 1 && (
                          <span className="rounded-full border border-black/15 px-1.5 py-0.5 text-[8px] font-label-md uppercase tracking-widest text-[#6b6259]">
                            {project.invitations} undangan
                          </span>
                        )}
                        {project.cancelled && (
                          <span className="rounded-full border border-red-300 bg-red-600 px-1.5 py-0.5 text-[8px] font-label-md uppercase tracking-widest text-white">
                            Dibatalkan
                          </span>
                        )}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-[9px] font-label-md uppercase tracking-widest text-[#6b6259]">
                        {project.number}
                        <CopyTextButton value={project.number} label="nomor proyek" />
                      </p>
                      <p className="mt-0.5 text-[10px] text-[#6b6259]">{project.dateLabel} · {project.packageName}</p>
                    </div>
                    <span className="material-symbols-outlined text-[18px]" style={{ color: accent }}>favorite</span>
                  </div>
                  <div className="mt-2">
                    <div className="flex items-center justify-between text-[9px] font-label-md uppercase tracking-widest text-[#6b6259]">
                      <span>{project.stageLabel}</span>
                      <span>{project.progress}%</span>
                    </div>
                    <div className="mt-1 h-1 bg-black/5">
                      <div className="h-full" style={{ width: `${project.progress}%`, backgroundColor: accent }} />
                    </div>
                  </div>
                  <div className="mt-2 flex items-center justify-between border-t border-black/10 pt-1.5 text-[9px] text-[#6b6259]">
                    <span>{project.cancelled ? "Pesanan dibatalkan" : `Pembayaran: ${project.paymentLabel}`}</span>
                    <span>{project.cancelled ? "—" : project.published ? "Undangan aktif" : "Undangan disiapkan"}</span>
                  </div>
                </Link>
              ))}
            </div>
          ))}
      </div>
    </div>
  )
}
