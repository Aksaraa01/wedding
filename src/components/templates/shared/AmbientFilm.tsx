"use client"

import { useEffect, useRef, useState } from "react"
import AutoplayYouTube from "./AutoplayYouTube"

type Props = {
  videoId: string
  poster?: string
  signal?: number
  clean?: boolean
  title?: string
  className?: string
}

/**
 * A looping YouTube film that behaves like a *background*.
 *
 * Two YouTube behaviours break the illusion on a full-bleed film:
 *  - the player paints its own chrome (title bar, share button, transport
 *    strip) over the first ~7 s of playback, and
 *  - captions stay on for viewers whose CC preference is enabled, because
 *    `cc_load_policy=0` only sets a default.
 * So the film runs through the IFrame API (captions unloaded when `clean`),
 * and the poster stays on top until the player reports PLAYING plus the start
 * chrome window. If autoplay is blocked the poster simply stays — a guest never
 * sees a YouTube title bar on what is meant to be a background.
 *
 * The host element is filled by the caller (`className` + its CSS); the film
 * itself is always 100% of that box.
 */
export default function AmbientFilm({ videoId, poster, signal = 0, clean = false, title = "Video Latar", className }: Props) {
  const [started, setStarted] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const startedRef = useRef(false)

  const onPlay = () => {
    if (startedRef.current) return
    startedRef.current = true
    setStarted(true)
  }

  useEffect(() => {
    if (!started) return
    const timer = window.setTimeout(() => setRevealed(true), 7000)
    return () => window.clearTimeout(timer)
  }, [started])

  return (
    <div className={`relative overflow-hidden ${className || ""}`}>
      <div className="absolute inset-0">
        <AutoplayYouTube videoId={videoId} title={title} signal={signal} clean={clean} onPlay={onPlay} />
      </div>
      <div
        className={`absolute inset-0 bg-black transition-opacity duration-1000 ${revealed ? "opacity-0" : "opacity-100"}`}
        aria-hidden
      >
        {poster && <img src={poster} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" />}
      </div>
    </div>
  )
}
