"use client"

import { useEffect, useState } from "react"

const ITEMS = [
  { id: "overview", label: "Ringkasan", icon: "space_dashboard" },
  { id: "updates", label: "Update", icon: "forum" },
  { id: "tasks", label: "Task", icon: "task_alt" },
  { id: "invitation", label: "Undangan", icon: "favorite" },
] as const

/**
 * In-project navigation: the four sections of one project, styled like the
 * production floating navbar (dark pill, brown active icon).
 */
export default function PortalProjectNav() {
  const [active, setActive] = useState<string>("overview")

  useEffect(() => {
    const read = () => {
      const nodes: { id: string; el: HTMLElement }[] = []
      for (const item of ITEMS) {
        const el = document.getElementById(item.id)
        if (el) nodes.push({ id: item.id, el })
      }
      if (nodes.length === 0) return

      const anchor = window.innerHeight * 0.35
      // Sections are not in nav order in the page (Undangan sits above Task),
      // so pick whichever section is closest to the anchor above it.
      let current = nodes[0].id
      let bestTop = -Infinity
      let lowest = nodes[0]
      for (const node of nodes) {
        const top = node.el.getBoundingClientRect().top
        if (top > lowest.el.getBoundingClientRect().top) lowest = node
        if (top <= anchor && top > bestTop) {
          bestTop = top
          current = node.id
        }
      }

      // The last section never crosses the anchor at the bottom of the page.
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8
      setActive(atBottom ? lowest.id : current)
    }

    read()
    window.addEventListener("scroll", read, { passive: true })
    window.addEventListener("resize", read)
    return () => {
      window.removeEventListener("scroll", read)
      window.removeEventListener("resize", read)
    }
  }, [])

  return (
    <nav className="fixed inset-x-3 z-40 lg:hidden" style={{ bottom: "calc(env(safe-area-inset-bottom) + 12px)" }}>
      <div className="mx-auto flex max-w-md items-center rounded-full bg-[#1b1a18] px-2 py-2 shadow-[0_18px_40px_rgba(0,0,0,0.35)]">
        {ITEMS.map((item) => {
          const isActive = active === item.id
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={() => setActive(item.id)}
              className="flex flex-1 flex-col items-center gap-1"
              aria-current={isActive ? "true" : undefined}
            >
              <span
                className={`flex h-8 w-10 items-center justify-center rounded-full ${
                  isActive ? "bg-brand-terracotta text-white" : "text-[#a8a29a]"
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
              </span>
              <span
                className={`text-[8px] font-label-md uppercase tracking-[0.08em] ${
                  isActive ? "text-white" : "text-[#a8a29a]"
                }`}
              >
                {item.label}
              </span>
            </a>
          )
        })}
      </div>
    </nav>
  )
}
