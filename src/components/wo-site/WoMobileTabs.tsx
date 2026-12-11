"use client"

import { useEffect, useState } from "react"

export type WoMobileTab = {
  id: string
  label: string
  icon: string
}

type WoMobileTabsProps = {
  items: WoMobileTab[]
  accent: string
  dark: boolean
  background?: string
  foreground?: string
  line?: string
}

const HEADER_OFFSET = 76

/** App-style bottom navigation for the tenant website on phones. */
export default function WoMobileTabs({ items, accent, dark, background, foreground, line }: WoMobileTabsProps) {
  const [active, setActive] = useState("")

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null
    function measure() {
      let current = ""
      let best = Number.NEGATIVE_INFINITY
      for (const item of items) {
        const el = document.getElementById(item.id)
        if (!el) continue
        const top = el.getBoundingClientRect().top
        if (top - HEADER_OFFSET <= 8 && top > best) {
          best = top
          current = item.id
        }
      }
      setActive(current)
    }
    function onScroll() {
      if (timer) return
      timer = setTimeout(() => {
        timer = null
        measure()
      }, 80)
    }
    measure()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      if (timer) clearTimeout(timer)
    }
  }, [items])

  function go(id: string) {
    const el = document.getElementById(id)
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET
    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" })
    setActive(id)
  }

  if (items.length === 0) return null

  return (
    <nav
      aria-label="Navigasi bagian"
      className="md:hidden fixed inset-x-0 bottom-0 z-40 px-3"
      style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
    >
      <div className="mx-auto flex max-w-md items-center gap-1 rounded-[26px] border border-white/10 bg-gradient-to-b from-[#2E2520] to-[#171310] p-1.5 shadow-[0_22px_50px_-14px_rgba(0,0,0,0.65)] backdrop-blur-xl">
        {items.map((item) => {
          const isActive = item.id === active
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => go(item.id)}
              aria-current={isActive ? "true" : undefined}
              className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-[20px] px-1 py-2 transition-all duration-200 active:scale-95 ${
                isActive ? "text-white" : "text-white/55 hover:text-white/90"
              }`}
              style={isActive ? { backgroundColor: accent, boxShadow: `0 10px 22px -10px ${accent}` } : undefined}
            >
              <span
                className="material-symbols-outlined text-[22px] leading-none"
                style={{ fontVariationSettings: isActive ? "'FILL' 1, 'wght' 500" : "'FILL' 0, 'wght' 400" }}
              >
                {item.icon}
              </span>
              <span className="max-w-full truncate px-1 text-[8px] font-label-md uppercase tracking-[0.08em]">
                {item.label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
