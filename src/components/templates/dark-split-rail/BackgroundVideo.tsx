"use client"

import { normalizeVideoUrl } from "../shared/lib"
import AmbientFilm from "../shared/AmbientFilm"

/**
 * Full-bleed looping YouTube film used as a page background.
 *
 * The behaviour (poster until playback, captions off with `clean`) lives in
 * AmbientFilm, which the templates that paint their own finale backdrop
 * (nihara-mist, manjari) use directly so they can keep their own geometry,
 * parallax and filters.
 */
export default function BackgroundVideo({
  embed,
  poster,
  signal = 0,
  dim = false,
  clean = false,
}: {
  embed: string
  poster?: string
  signal?: number
  dim?: boolean
  clean?: boolean
}) {
  const base = normalizeVideoUrl(embed)
  const id = base.split("/").filter(Boolean).pop() || ""

  if (!/\/embed\//.test(base)) return null

  return (
    <div className="pointer-events-none fixed inset-0 z-0">
      <AmbientFilm
        videoId={id}
        poster={poster}
        signal={signal}
        clean={clean}
        className="absolute left-1/2 top-1/2 h-[56.25vw] min-h-full w-[177.78vh] min-w-full -translate-x-1/2 -translate-y-1/2"
      />
      {dim && (
        <div
          className="absolute inset-0"
          aria-hidden
          style={{
            background:
              "radial-gradient(120% 80% at 50% 42%, rgba(0,0,0,0.2), rgba(0,0,0,0.76)), linear-gradient(180deg, rgba(0,0,0,0.55), rgba(0,0,0,0.3) 40%, rgba(0,0,0,0.8))",
          }}
        />
      )}
    </div>
  )
}
