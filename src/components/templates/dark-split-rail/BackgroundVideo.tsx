"use client"

import { useEffect, useRef, useState } from "react"
import { normalizeVideoUrl } from "../shared/lib"
import AutoplayYouTube from "../shared/AutoplayYouTube"

/**
 * Full-bleed looping YouTube film used as a page background.
 *
 * Two YouTube behaviours make a raw `<iframe>` unsuitable here:
 *  - captions/subtitles stay on for viewers whose CC preference is enabled
 *    (`cc_load_policy=0` only sets a default, it cannot override it), and
 *  - the player paints its own chrome (title bar, share button, transport strip)
 *    over the first seconds of playback.
 * So the film is driven through the IFrame API (captions unloaded on ready) and
 * the poster stays on top until the player reports PLAYING and that startup
 * chrome has faded. If autoplay is blocked the poster simply stays — the guest
 * never sees a title bar on what is supposed to be a background.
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
  const [started, setStarted] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const startedRef = useRef(false)

  const onPlay = () => {
    if (startedRef.current) return
    startedRef.current = true
    setStarted(true)
  }

  // ~7 s is how long YouTube keeps its start chrome over a playing embed.
  useEffect(() => {
    if (!started) return
    const timer = window.setTimeout(() => setRevealed(true), 7000)
    return () => window.clearTimeout(timer)
  }, [started])

  if (!/\/embed\//.test(base)) return null

  return (
    <div className="pointer-events-none fixed inset-0 z-0">
      <div className="absolute left-1/2 top-1/2 h-[56.25vw] min-h-full w-[177.78vh] min-w-full -translate-x-1/2 -translate-y-1/2">
        <AutoplayYouTube videoId={id} title="Video Latar" signal={signal} clean={clean} onPlay={onPlay} />
      </div>
      <div
        className={`absolute inset-0 bg-black transition-opacity duration-1000 ${revealed ? "opacity-0" : "opacity-100"}`}
        aria-hidden
      >
        {poster && <img src={poster} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" />}
      </div>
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
