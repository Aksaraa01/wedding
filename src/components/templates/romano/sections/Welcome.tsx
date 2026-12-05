// Romano — the opening film panel. The reference plays the couple's film once
// behind a dimmed overlay, then reveals the names near the end of the clip
// (Elementor's 16 s `_animation_delay`). Everything else is the reference's own
// Elementor scaffolding so the vendored CSS applies unchanged.
import { useEffect, useRef, useState } from "react"

interface WelcomeProps {
  kicker: string
  groom: string
  and: string
  bride: string
  date: string
  videoUrl: string
  videoKind?: "file" | "embed" | string
  poster?: string
  /** The film is the invitation's opening; it must start on the Open tap, not on load. */
  started: boolean
}

export default function Welcome({
  kicker,
  groom,
  and,
  bride,
  date,
  videoUrl,
  videoKind,
  poster,
  started,
}: WelcomeProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const el = videoRef.current
    if (!el) return
    if (!started) {
      el.pause()
      setPlaying(false)
      return
    }
    try {
      el.currentTime = 0
    } catch {}
    // The reference opens on the curtain/chandelier poster, then the film
    // starts; the copy only arrives at the end of the clip (16 s).
    const id = window.setTimeout(() => {
      void el.play().catch(() => {})
    }, 1500)
    return () => window.clearTimeout(id)
  }, [started, videoUrl])

  return (
    <section className="elementor-section elementor-inner-section elementor-element elementor-element-369495d8 elementor-section-height-min-height elementor-section-content-middle elementor-section-boxed elementor-section-height-default">
      {videoUrl ? (
        <div className="elementor-background-video-container">
          {videoKind === "embed" ? (
            started ? <iframe
              className="elementor-background-video-embed"
              src={videoUrl}
              title={kicker}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              tabIndex={-1}
            /> : null
          ) : (
            <video
              ref={videoRef}
              className="elementor-background-video-hosted"
              src={videoUrl}
              poster={poster}
              muted
              playsInline
              preload="metadata"
              onPlaying={() => setPlaying(true)}
              style={{ opacity: playing ? 1 : 0, transition: "opacity 0.8s ease" }}
            />
          )}
        </div>
      ) : null}
      <div className="elementor-container elementor-column-gap-default">
        <div className="elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-169f8a92">
          <div className="elementor-widget-wrap elementor-element-populated">
            <div
              className="elementor-element elementor-element-55011dc8 animated-slow elementor-invisible elementor-widget elementor-widget-heading"
              data-anim="zoomIn"
              data-delay="16000"
            >
              <div className="elementor-widget-container">
                <h2 className="elementor-heading-title elementor-size-default">{kicker}</h2>
              </div>
            </div>
            <div
              className="elementor-element elementor-element-2e434fe2 animated-slow elementor-invisible elementor-widget elementor-widget-heading"
              data-anim="zoomIn"
              data-delay="16000"
            >
              <div className="elementor-widget-container">
                <h2 className="elementor-heading-title elementor-size-default">{groom}</h2>
              </div>
            </div>
            <div
              className="elementor-element elementor-element-399616c2 animated-slow elementor-invisible elementor-widget elementor-widget-heading"
              data-anim="zoomIn"
              data-delay="16000"
            >
              <div className="elementor-widget-container">
                <h2 className="elementor-heading-title elementor-size-default">{and}</h2>
              </div>
            </div>
            <div
              className="elementor-element elementor-element-24a7da82 animated-slow elementor-invisible elementor-widget elementor-widget-heading"
              data-anim="zoomIn"
              data-delay="16000"
            >
              <div className="elementor-widget-container">
                <h2 className="elementor-heading-title elementor-size-default">{bride}</h2>
              </div>
            </div>
            <div
              className="elementor-element elementor-element-7a6e60a3 animated-slow elementor-invisible elementor-widget elementor-widget-heading"
              data-anim="zoomIn"
              data-delay="16000"
            >
              <div className="elementor-widget-container">
                <h2 className="elementor-heading-title elementor-size-default">{date}</h2>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
