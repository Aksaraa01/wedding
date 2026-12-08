"use client"

import { useRouter } from "next/navigation"

export default function PortalLogoutButton({ slug }: { slug: string }) {
  const router = useRouter()
  return (
    <button
      onClick={async () => {
        await fetch("/api/portal/logout", { method: "POST" })
        router.replace(`/portal/${slug}`)
      }}
      aria-label="Keluar dari portal"
      className="w-9 h-9 sm:w-auto sm:h-auto sm:px-3 sm:py-2 border border-black/15 flex items-center justify-center gap-1 text-[10px] font-label-md uppercase tracking-[0.14em] hover:bg-black/5"
    >
      <span className="material-symbols-outlined text-[18px] sm:hidden">logout</span>
      <span className="hidden sm:inline">Keluar</span>
    </button>
  )
}
