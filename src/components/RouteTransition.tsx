"use client"

import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"

type TransitionDetail = {
  label?: string
  accent?: string
  logo?: string | null
  name?: string
}

/**
 * Full-screen branded splash while a client-side navigation is in flight.
 * Pages start it with `window.dispatchEvent(new CustomEvent("aksaraa:transition"))`
 * through `TransitionLink`; it fades out when the pathname changes.
 */
export default function RouteTransition() {
  const pathname = usePathname()
  const [state, setState] = useState<TransitionDetail | null>(null)
  const [leaving, setLeaving] = useState(false)
  const lastPath = useRef(pathname)

  useEffect(() => {
    function onStart(event: Event) {
      const detail = (event as CustomEvent<TransitionDetail>).detail || {}
      setLeaving(false)
      setState(detail)
    }
    window.addEventListener("aksaraa:transition", onStart)
    return () => window.removeEventListener("aksaraa:transition", onStart)
  }, [])

  useEffect(() => {
    if (!state) return
    if (pathname !== lastPath.current) {
      lastPath.current = pathname
      setLeaving(true)
      const timer = setTimeout(() => {
        setState(null)
        setLeaving(false)
      }, 240)
      return () => clearTimeout(timer)
    }
    const safety = setTimeout(() => {
      setState(null)
      setLeaving(false)
    }, 6000)
    return () => clearTimeout(safety)
  }, [pathname, state])

  if (!state) return null

  return (
    <div
      className={`fixed inset-0 z-[300] flex flex-col items-center justify-center gap-4 bg-[#FBF8F3] transition-opacity duration-200 ${
        leaving ? "opacity-0" : "opacity-100"
      }`}
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-3">
        {state.logo ? (
          <img src={state.logo} alt="" className="h-10 w-10 rounded-md object-cover" />
        ) : (
          <span
            className="flex h-10 w-10 items-center justify-center rounded-md text-sm text-white"
            style={{ backgroundColor: state.accent || "#8D4D39" }}
          >
            {state.name?.slice(0, 1).toUpperCase() || "A"}
          </span>
        )}
        <span className="text-[11px] uppercase tracking-[0.18em] text-[#6b6259]">{state.name || "Aksaraa"}</span>
      </div>
      <p className="font-headline-sm text-lg text-[#1A1817]">{state.label || "Membuka…"}</p>
      <span className="h-1 w-32 overflow-hidden rounded-full bg-black/10">
        <span
          className="block h-full w-1/2 rounded-full"
          style={{ backgroundColor: state.accent || "#8D4D39", animation: "rtbar 1s ease-in-out infinite" }}
        />
      </span>
    </div>
  )
}
