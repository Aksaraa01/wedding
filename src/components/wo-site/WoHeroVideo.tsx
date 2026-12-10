"use client"

import { useEffect, useRef, useState } from "react"

type YTPlayer = {
  mute: () => void
  playVideo: () => void
  destroy: () => void
}
type YTNamespace = {
  Player: new (
    element: HTMLElement,
    options: {
      videoId: string
      host?: string
      width?: string
      height?: string
      playerVars?: Record<string, string | number>
      events?: {
        onReady?: (event: { target: YTPlayer }) => void
        onStateChange?: (event: { data: number }) => void
      }
    },
  ) => YTPlayer
}

declare global {
  interface Window {
    YT?: YTNamespace
    onYouTubeIframeAPIReady?: () => void
  }
}

let apiPromise: Promise<YTNamespace | null> | null = null

function loadYouTubeApi(): Promise<YTNamespace | null> {
  if (typeof window === "undefined") return Promise.resolve(null)
  if (window.YT?.Player) return Promise.resolve(window.YT)
  if (apiPromise) return apiPromise
  apiPromise = new Promise((resolve) => {
    const previous = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      previous?.()
      resolve(window.YT || null)
    }
    const script = document.createElement("script")
    script.src = "https://www.youtube.com/iframe_api"
    script.async = true
    script.onerror = () => {
      apiPromise = null
      resolve(null)
    }
    document.head.appendChild(script)
  })
  return apiPromise
}

/**
 * Full-bleed YouTube hero. The poster paints first (LCP), the muted player is
 * mounted after idle, and the player stays invisible until it actually plays so
 * a blocked autoplay leaves the poster instead of a play button. Controls,
 * title, captions, and related videos are off; the 1.2x crop hides the top and
 * bottom player chrome, and pointer events stay disabled.
 */
export default function WoHeroVideo({
  videoId,
  poster,
  posterMobile,
  alt = "",
}: {
  videoId: string | null
  poster: string
  posterMobile?: string
  alt?: string
}) {
  const hostRef = useRef<HTMLDivElement | null>(null)
  const startedRef = useRef(false)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    setPlaying(false)
    startedRef.current = false
    if (!videoId || !hostRef.current) return
    let player: YTPlayer | null = null
    let cancelled = false

    const mount = async () => {
      const YT = await loadYouTubeApi()
      if (cancelled || !YT || !hostRef.current) return
      player = new YT.Player(hostRef.current, {
        videoId,
        host: "https://www.youtube-nocookie.com",
        width: "100%",
        height: "100%",
        playerVars: {
          autoplay: 1,
          mute: 1,
          loop: 1,
          playlist: videoId,
          controls: 0,
          modestbranding: 1,
          rel: 0,
          iv_load_policy: 3,
          cc_load_policy: 0,
          disablekb: 1,
          fs: 0,
          playsinline: 1,
          showinfo: 0,
        },
        events: {
          onReady: (event) => {
            event.target.mute()
            event.target.playVideo()
          },
          onStateChange: (event) => {
            // 1 = playing, 3 = buffering. Buffering only counts after playback
            // has started; the initial cue must stay on the poster so a blocked
            // autoplay never leaves a YouTube play button or title card.
            if (event.data === 1) {
              startedRef.current = true
              setPlaying(true)
            } else {
              setPlaying(event.data === 3 && startedRef.current)
            }
          },
        },
      })
    }

    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number
      cancelIdleCallback?: (id: number) => void
    }
    let idle: number | undefined
    let timer: ReturnType<typeof setTimeout> | undefined
    if (typeof w.requestIdleCallback === "function") {
      idle = w.requestIdleCallback(mount, { timeout: 1500 })
    } else {
      timer = setTimeout(mount, 500)
    }

    return () => {
      cancelled = true
      if (idle !== undefined && typeof w.cancelIdleCallback === "function") w.cancelIdleCallback(idle)
      if (timer) clearTimeout(timer)
      if (player) {
        try {
          player.destroy()
        } catch {
          /* already gone */
        }
      }
    }
  }, [videoId])

  return (
    <div className="absolute inset-0 overflow-hidden bg-black">
      {poster && (
        <>
          {posterMobile ? (
            <img
              src={posterMobile}
              alt={alt}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 md:hidden ${playing ? "opacity-0" : "opacity-100"}`}
              draggable={false}
            />
          ) : null}
          <img
            src={poster}
            alt={posterMobile ? "" : alt}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${posterMobile ? "hidden md:block" : ""} ${playing ? "opacity-0" : "opacity-100"}`}
            draggable={false}
          />
        </>
      )}
      {videoId && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 top-1/2 transition-opacity duration-700 ${playing ? "opacity-100" : "opacity-0"}`}
          style={{
            width: "177.78vh",
            height: "56.25vw",
            minWidth: "120%",
            minHeight: "120%",
            transform: "translate(-50%, -50%) scale(1.2)",
          }}
        >
          <div ref={hostRef} className="h-full w-full" />
        </div>
      )}
    </div>
  )
}
