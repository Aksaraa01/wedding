"use client"

import { useEffect, useState } from "react"
import SafeImage from "@/components/wo-site/SafeImage"
import { youtubeVideoId } from "@/lib/woThemes"

/**
 * Portfolio media: image stays as the poster, a YouTube link adds a play
 * overlay and opens the film in a lightbox. Items without a video keep the
 * plain image, so old portfolios render exactly as before.
 */
export default function WoPortfolioVideo({
  videoUrl,
  imageUrl,
  alt,
  imageClassName = "h-full w-full object-cover",
  placeholderClassName = "h-full w-full",
}: {
  videoUrl?: string | null
  imageUrl: string
  alt: string
  imageClassName?: string
  placeholderClassName?: string
}) {
  const videoId = youtubeVideoId(videoUrl)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener("keydown", onKey)
    }
  }, [open])

  if (!videoId) {
    return <SafeImage src={imageUrl} alt={alt} className={imageClassName} placeholderClassName={placeholderClassName} />
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group relative block h-full w-full"
        aria-label={`Putar video ${alt}`}
      >
        <SafeImage src={imageUrl} alt={alt} className={imageClassName} placeholderClassName={placeholderClassName} />
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-[#1A1817] shadow-lg transition-transform group-hover:scale-105">
            <span className="material-symbols-outlined text-[28px]">play_arrow</span>
          </span>
        </span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-4"
          onClick={() => setOpen(false)}
          role="presentation"
        >
          <div
            className="relative w-full max-w-4xl overflow-hidden rounded-2xl bg-black shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-label={`Video ${alt}`}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup"
              className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-black"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
            <div className="aspect-video w-full">
              <iframe
                src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`}
                title={`Video ${alt}`}
                className="h-full w-full"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </>
  )
}
