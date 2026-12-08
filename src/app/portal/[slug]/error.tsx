"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { organizerFallback } from "@/lib/organizerPath"

export default function PortalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const pathname = usePathname() || ""
  const fallback = organizerFallback(pathname)
  return (
    <main className="min-h-screen bg-[#FBF8F3] text-[#1A1817] flex items-center justify-center px-5 text-center">
      <div>
        <p className="font-label-md text-[10px] uppercase tracking-[0.22em] text-[#8D4D39] mb-3">Portal klien</p>
        <h1 className="font-headline-md text-3xl">Portal gagal dimuat.</h1>
        <p className="mt-3 text-sm text-[#6b6259] max-w-sm mx-auto">Coba muat ulang, atau kembali ke website organizer.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button onClick={() => reset()} className="bg-brand-terracotta text-white px-5 py-2.5 text-[10px] font-label-md uppercase tracking-widest">Coba lagi</button>
          <Link href={fallback.href} className="border border-black/20 px-5 py-2.5 text-[10px] font-label-md uppercase tracking-widest">{fallback.label}</Link>
        </div>
      </div>
    </main>
  )
}
