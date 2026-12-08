"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"

interface GalleryProps {
  photos: string[]
  onOpen: (index: number) => void
  openLabel: (n: number, total: number) => string
  /** Editor/preview loads the plates eagerly so the layout settles instantly. */
  eager?: boolean
}

// Photos are grouped into justified rows: keep adding a photo while the row is
// still taller than the target (row height = width ÷ Σaspect), then close it.
// Every plate keeps its own aspect ratio — a portrait stays portrait and is
// never cropped into a landscape tile.
const TARGET_ASPECT_SUM = 1.32

export default function Gallery({ photos, onOpen, openLabel, eager }: GalleryProps) {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const [aspects, setAspects] = useState<Record<string, number>>({})
  const [timedOut, setTimedOut] = useState(false)

  const mark = useCallback((src: string, value: number) => {
    setAspects((prev) => (prev[src] === value ? prev : { ...prev, [src]: value }))
  }, [])

  const remember = useCallback(
    (src: string, el: HTMLImageElement) => {
      if (!el.naturalWidth || !el.naturalHeight) return
      mark(src, el.naturalWidth / el.naturalHeight)
    },
    [mark]
  )

  // A row's height depends on its photos' aspect ratios. Until they are known
  // the skeleton would use a 3:2 guess and visibly jump (very obvious when the
  // editor hides the sections above and the gallery remounts). Read every
  // already-cached image and keep the plates hidden until the ratios settle.
  useEffect(() => {
    const root = rootRef.current
    if (root) {
      root.querySelectorAll<HTMLImageElement>("img").forEach((img) => {
        const key = img.getAttribute("src") || img.src
        if (img.complete) remember(key, img)
      })
    }
    const id = window.setTimeout(() => setTimedOut(true), 8000)
    return () => window.clearTimeout(id)
  }, [photos, remember])

  const measured = photos.every((src) => !!aspects[src])

  const rows = useMemo(() => {
    const out: { items: string[]; start: number }[] = []
    let current: string[] = []
    let start = 0
    let sum = 0
    photos.forEach((src, i) => {
      const aspect = aspects[src] || 1.5
      if (current.length === 0) start = i
      current.push(src)
      sum += aspect
      if (sum >= TARGET_ASPECT_SUM) {
        out.push({ items: current, start })
        current = []
        sum = 0
      }
    })
    if (current.length) {
      // A short tail row would stretch to a very tall plate; fold it into the
      // previous row so the last photos keep a sane height.
      if (out.length && sum < TARGET_ASPECT_SUM * 0.75) {
        const prev = out[out.length - 1]
        prev.items = [...prev.items, ...current]
      } else {
        out.push({ items: current, start })
      }
    }
    return out
  }, [photos, aspects])

  if (photos.length === 0) return null

  return (
    <div
      className={`romano-gallery${measured || timedOut ? " is-ready" : ""}`}
      ref={rootRef}
    >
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
                    loading={eager ? "eager" : "lazy"}
                    decoding="async"
                    onLoad={(event) => remember(src, event.currentTarget)}
                    onError={() => mark(src, 1.5)}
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
