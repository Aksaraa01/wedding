"use client"

import { useState, useRef, useEffect } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { getOrganizerHostSlugClient } from "@/lib/woHosts"
import { brandHomeHref } from "@/lib/eventHost"

export default function ProfileMenu({
  logoutHref,
  skipLogout = false,
  logoutLabel,
}: {
  logoutHref?: string
  skipLogout?: boolean
  logoutLabel?: string
} = {}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [open, setOpen] = useState(false)
  const [orgSlug, setOrgSlug] = useState("")
  const ref = useRef<HTMLDivElement>(null)

  // Every dashboard subpage and the editor use the same menu. Resolve the
  // organizer from the profile so an organizer's client gets "Kembali ke portal"
  // instead of a raw logout, without each page passing props.
  const pathProfileId = pathname?.match(/^\/dashboard\/([^/]+)/)?.[1] || ""
  const profileId = pathProfileId || searchParams.get("profile_id") || ""

  useEffect(() => {
    if (!profileId) return
    let alive = true
    fetch(`/api/dashboard/${profileId}/menu`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (alive && data?.org_slug) setOrgSlug(String(data.org_slug))
      })
      .catch(() => null)
    return () => {
      alive = false
    }
  }, [profileId])

  const onOrgHost = getOrganizerHostSlugClient()
  const resolvedHref =
    logoutHref ||
    (orgSlug && profileId
      ? onOrgHost
        ? `/portal/${profileId}`
        : `/portal/${orgSlug}/${profileId}`
      : undefined)
  const resolvedSkip = skipLogout || Boolean(orgSlug)
  const resolvedLabel = logoutLabel || (orgSlug ? "Kembali ke portal" : undefined)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="w-10 h-10 rounded-full border border-outline flex items-center justify-center overflow-hidden active:scale-95 transition-transform"
      >
        <span className="material-symbols-outlined text-on-surface-variant">account_circle</span>
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-2 w-40 bg-white border border-outline-variant shadow-lg z-50">
          <button
            onClick={async () => {
              setOpen(false)
              if (!resolvedSkip) {
                await fetch("/api/logout", { method: "POST" }).catch(() => null)
              }
              router.push(resolvedHref || brandHomeHref())
            }}
            className="w-full flex items-center gap-3 px-4 py-3 text-left font-label-md text-label-md text-on-surface hover:bg-surface-container-low transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">{resolvedSkip ? "arrow_back" : "logout"}</span>
            {resolvedLabel || (resolvedSkip ? "Kembali" : "Keluar")}
          </button>
        </div>
      )}
    </div>
  )
}
