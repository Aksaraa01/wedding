"use client"

import { useEffect, useState } from "react"

export const PROJECT_SECTIONS = [
  { id: "overview", label: "Ringkasan", icon: "space_dashboard" },
  { id: "updates", label: "Update", icon: "forum" },
  { id: "tasks", label: "Task", icon: "task_alt" },
  { id: "invitation", label: "Undangan", icon: "favorite" },
] as const

/** Tracks which project section is under the reader's eye. */
export function useActiveSection() {
  const [active, setActive] = useState<string>(PROJECT_SECTIONS[0].id)

  useEffect(() => {
    const sections = PROJECT_SECTIONS.map((item) => document.getElementById(item.id)).filter(
      (node): node is HTMLElement => Boolean(node),
    )
    if (sections.length === 0) return

    const onScroll = () => {
      const anchor = window.innerHeight * 0.35
      let current = sections[0]
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= anchor) current = section
      }
      setActive(current.id)
    }

    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return active
}
