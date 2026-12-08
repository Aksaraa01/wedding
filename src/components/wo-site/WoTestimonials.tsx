"use client"

import { useRef, useState } from "react"

type Testimonial = { quote: string; author: string; event: string }

/**
 * Testimonials are one swipeable card on phones (snap + peek + dots) and the
 * normal two-column grid from `md` up, so the section never turns into a long
 * vertical stack on a handset.
 */
export default function WoTestimonials({
  items,
  accent,
  cardBg,
  cardBorder,
  dot,
}: {
  items: Testimonial[]
  accent: string
  cardBg?: string
  cardBorder?: string
  dot?: string
}) {
  const trackRef = useRef<HTMLDivElement | null>(null)
  const [active, setActive] = useState(0)

  function handleScroll() {
    const el = trackRef.current
    if (!el) return
    const center = el.scrollLeft + el.clientWidth / 2
    let best = 0
    let bestDistance = Number.POSITIVE_INFINITY
    Array.from(el.children).forEach((child, index) => {
      const node = child as HTMLElement
      const childCenter = node.offsetLeft + node.offsetWidth / 2
      const distance = Math.abs(childCenter - center)
      if (distance < bestDistance) {
        bestDistance = distance
        best = index
      }
    })
    setActive(best)
  }

  function goTo(index: number) {
    const el = trackRef.current
    if (!el) return
    const child = el.children[index] as HTMLElement | undefined
    if (!child) return
    const delta = child.getBoundingClientRect().left - el.getBoundingClientRect().left
    el.scrollTo({ left: el.scrollLeft + delta, behavior: "smooth" })
    setActive(index)
  }

  const card = (t: Testimonial, compact: boolean) => (
    <blockquote
      key={t.author}
      className={`border ${compact ? "p-5" : "p-6"}`}
      style={{ backgroundColor: cardBg || "rgba(255,255,255,0.75)", borderColor: cardBorder || "rgba(0,0,0,0.1)" }}
    >
      <p className={`font-headline-sm ${compact ? "text-lg leading-7" : "text-xl leading-8"}`}>“{t.quote}”</p>
      <footer className="mt-3 text-[10px] uppercase tracking-widest opacity-60 md:mt-4 md:text-[11px]">
        {t.author} · {t.event}
      </footer>
    </blockquote>
  )

  return (
    <>
      <div className="md:hidden mt-7">
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1"
        >
          {items.map((t) => (
            <div key={t.author} className={`${items.length > 1 ? "w-[86%] shrink-0 snap-start" : "w-full"}`}>
              {card(t, true)}
            </div>
          ))}
        </div>
        {items.length > 1 && (
          <div className="mt-2 flex items-center justify-center gap-1">
            {items.map((t, index) => (
              <button
                key={t.author}
                type="button"
                aria-label={`Testimoni ${index + 1}`}
                aria-current={index === active ? "true" : undefined}
                onClick={() => goTo(index)}
                className="flex h-6 items-center px-1"
              >
                <span
                  className="block h-1.5 rounded-full transition-all"
                  style={{
                    width: index === active ? "1.25rem" : "0.375rem",
                    backgroundColor: index === active ? accent : dot || "rgba(0,0,0,0.2)",
                  }}
                />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="hidden md:grid mt-8 gap-5 md:grid-cols-2">
        {items.map((t) => card(t, false))}
      </div>
    </>
  )
}
