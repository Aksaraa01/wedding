"use client"

import { useEffect, useState } from "react"
import Link from "next/link"

/** Shown on the (statically cached) organizer website when an order is unclaimed. */
export default function ClaimResumeBanner({ orgName }: { orgName: string }) {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const match = document.cookie.match(/(?:^|; )order_claim_hint=([^;]+)/)
    setShow(match?.[1] === "1")
  }, [])

  if (!show) return null

  return (
    <div className="bg-[#8D4D39] text-white">
      <div className="max-w-6xl mx-auto px-5 md:px-8 py-2.5 flex items-center justify-between gap-3">
        <p className="text-[11px] leading-tight">Pesanan Anda di {orgName} belum diaktifkan.</p>
        <Link href="/claim/order" className="shrink-0 border border-white/40 px-3 py-1.5 text-[9px] font-label-md uppercase tracking-[0.14em]">
          Selesaikan klaim
        </Link>
      </div>
    </div>
  )
}
