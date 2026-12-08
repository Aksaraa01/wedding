"use client"

import Link from "next/link"
import { useEffect, useState } from "react"

export default function OrganizerError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const [slug, setSlug] = useState("")
  useEffect(() => {
    try { setSlug(sessionStorage.getItem("wo_org_slug") || "") } catch {}
  }, [])
  const href = slug ? `/o/${slug}` : "/organizer"
  return (
    <main className="min-h-screen bg-brand-cream text-brand-charcoal flex items-center justify-center px-5 text-center">
      <div>
        <p className="font-label-md text-[10px] uppercase tracking-[0.22em] text-brand-terracotta mb-3">Aksaraa Organizer</p>
        <h1 className="font-headline-md text-3xl">Halaman organizer gagal dimuat.</h1>
        <p className="mt-3 text-sm text-brand-slate max-w-sm mx-auto">Coba muat ulang. Kalau masih gagal, kembali ke website organizer Anda.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button onClick={() => reset()} className="bg-brand-charcoal text-brand-cream px-5 py-2.5 text-[10px] font-label-md uppercase tracking-widest">Coba lagi</button>
          <Link href={href} className="border border-brand-border px-5 py-2.5 text-[10px] font-label-md uppercase tracking-widest">{slug ? "Website organizer" : "Landing organizer"}</Link>
        </div>
      </div>
    </main>
  )
}
