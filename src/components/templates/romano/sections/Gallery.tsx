"use client"

import { useCallback, useMemo, useState } from "react"

interface GalleryProps {
  photos: string[]
  onOpen: (index: number) => void
  openLabel: (n: number, total: number) => string
}

// Romano — the reference's justified gallery is an alternating rhythm: one
// full-width plate, then two half-width plates, repeated. Row height is derived
// from the photos' own aspect ratios (width ÷ Σaspect), and each plate takes
// width ∝ its aspect, which is exactly the e-gallery "justified" maths.
export default function Gallery({ photos, onOpen, openLabel }: GalleryProps) {
  const [aspects, setAspects] = useState<Record<string, number>>({})

  const remember = useCallback((src: string, el: HTMLImageElement) => {
    if (!el.naturalWidth || !el.naturalHeight) return
    const value = el.naturalWidth / el.naturalHeight
    setAspects((prev) => (prev[src] === value ? prev : { ...prev, [src]: value }))
  }, [])

  const rows = useMemo(() => {
    const out: { items: string[]; start: number }[] = []
    let i = 0
    let full = true
    while (i < photos.length) {
      const size = full ? 1 : 2
      out.push({ items: photos.slice(i, i + size), start: i })
      i += size
      full = !full
    }
    return out
  }, [photos])

  if (photos.length === 0) return null

  return (
    <div className="romano-gallery">
      {rows.map((row, r) => {
        const sum = row.items.reduce((total, src) => total + (aspects[src] || 1.5), 0)
        return (
          <div className="romano-gallery__row" key={`row-${r}`} style={{ aspectRatio: String(sum) }}>
            {row.items.map((src, k) => {
              const index = row.start + k
              const aspect = aspects[src] || 1.5
              return (
                <button
                  type="button"
                  className="romano-gallery__item"
                  key={`${src}-${index}`}
                  style={{ flexGrow: aspect }}
                  onClick={() => onOpen(index)}
                  aria-label={openLabel(index + 1, photos.length)}
                >
                  <img
                    src={src}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    onLoad={(event) => remember(src, event.currentTarget)}
                  />
                </button>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}
