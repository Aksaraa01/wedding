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
  const [barWidth, setBarWidth] = useState<number | null>(null)

  useEffect(() => {
    function measureWidth() {
      setBarWidth(document.documentElement.clientWidth)
    }
    measureWidth()
    window.addEventListener("resize", measureWidth)
    return () => window.removeEventListener("resize", measureWidth)
  }, [])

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
      className="md:hidden fixed bottom-0 left-0 z-40 border-t backdrop-blur"
      style={{
        backgroundColor: background || (dark ? "rgba(21,20,18,0.95)" : "rgba(251,248,243,0.95)"),
        color: foreground || (dark ? "#FBF8F3" : "#1A1817"),
        borderColor: line || (dark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"),
        paddingBottom: "env(safe-area-inset-bottom)",
        width: barWidth ? `${barWidth}px` : "100%",
      }}
    >
      <div className="flex items-stretch">
        {items.map((item) => {
          const isActive = item.id === active
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => go(item.id)}
              aria-current={isActive ? "true" : undefined}
              className="relative flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 py-2"
            >
              <span
                className="absolute top-0 h-0.5 w-7 rounded-full transition-opacity"
                style={{ backgroundColor: accent, opacity: isActive ? 1 : 0 }}
              />
              <span
                className="material-symbols-outlined text-[20px] leading-none"
                style={{ color: isActive ? accent : undefined, opacity: isActive ? 1 : 0.65 }}
              >
                {item.icon}
              </span>
              <span
                className="text-[9px] font-label-md uppercase tracking-[0.1em] truncate max-w-full px-1"
                style={{ color: isActive ? accent : undefined, opacity: isActive ? 1 : 0.65 }}
              >
                {item.label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
