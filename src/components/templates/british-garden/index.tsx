"use client"

import BrandFooterMark from "@/components/templates/shared/BrandFooterMark"
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react"
import type { TemplateProps } from "@/types/template"
import { AKSARAA_WA_NUMBER } from "@/lib/contact"
import { copyPlainText } from "@/lib/clipboard"
import { resolveCoupleName } from "@/lib/coupleName"
import { normalizeLanguage, t } from "@/lib/i18n"
import { formatDate } from "@/lib/formatDate"
import InvitationOverlay from "@/components/InvitationOverlay"
import AutoplayYouTube from "../shared/AutoplayYouTube"
import {
  bridePhoto as bridePhotoOf,
  countdownTarget,
  coverPhoto,
  flattenPhotos,
  gcalLink,
  groomPhoto as groomPhotoOf,
  initialsOf,
  normalizeVideoUrl,
  videoSource,
} from "../shared/lib"
import Wishes from "./Wishes"
import Ornaments from "./OrnTree"
import { ORNS } from "./ornaments"
import { BG, COVER_SCENE_LAYERS } from "./assets"
import "./british-garden.css"
import "./british-garden-extra.css"
import { brandWhatsapp } from "@/lib/brandContact"

const EN_DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
const ID_DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"]
const EN_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
const ID_MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"]

type Lang = "id" | "en"

function parseDate(value?: string | null): Date | null {
  if (!value) return null
  const raw = String(value).trim()
  const m = raw.match(/^(\d{4})-(\d{2})-(\d{2})/)
  const d = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(raw)
  return isNaN(d.getTime()) ? null : d
}

function ordinal(n: number): string {
  if (n % 100 >= 11 && n % 100 <= 13) return "th"
  return n % 10 === 1 ? "st" : n % 10 === 2 ? "nd" : n % 10 === 3 ? "rd" : "th"
}

type DateParts = { weekday: string; day: string; month: string; year: string; ord: string }

function dateParts(value: string | undefined | null, lang: Lang): DateParts | null {
  const d = parseDate(value)
  if (!d) return null
  const en = lang === "en"
  const day = d.getDate()
  return {
    weekday: (en ? EN_DAYS : ID_DAYS)[d.getDay()],
    day: String(day).padStart(2, "0"),
    month: (en ? EN_MONTHS : ID_MONTHS)[d.getMonth()],
    year: String(d.getFullYear()),
    ord: en ? ordinal(day) : "",
  }
}

function youtubeId(url?: string | null): string {
  const raw = (url || "").trim()
  if (!raw) return ""
  const short = raw.match(/youtu\.be\/([A-Za-z0-9_-]{11})/)
  if (short) return short[1]
  const v = raw.match(/[?&]v=([A-Za-z0-9_-]{11})/)
  if (v) return v[1]
  const embed = raw.match(/youtube\.com\/(?:embed|shorts|live|v)\/([A-Za-z0-9_-]{11})/)
  if (embed) return embed[1]
  return ""
}

function igHandle(value?: string | null): string {
  const raw = (value || "").trim()
  if (!raw) return ""
  if (/^https?:\/\//i.test(raw)) {
    const m = raw.match(/instagram\.com\/([^/?#]+)/i)
    return m ? `@${m[1].replace(/^@/, "")}` : ""
  }
  return raw.startsWith("@") ? raw : `@${raw}`
}

type LightboxState = { photos: string[]; index: number } | null

function SectionVideo({ src, poster, title }: { src: string; poster?: string; title: string }) {
  const ref = useRef<HTMLVideoElement | null>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === "undefined") {
      el.muted = true
      void el.play().catch(() => {})
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          try {
            if (entry.isIntersecting) {
              el.muted = true
              void el.play().catch(() => {})
            } else {
              el.pause()
            }
          } catch {
            /* ignore */
          }
        }
      },
      { threshold: 0.35 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <video
      ref={ref}
      className="bg-video__player"
      src={src}
      title={title}
      controls
      playsInline
      muted
      preload="metadata"
      poster={poster}
    />
  )
}

export default function BritishGarden(profile: TemplateProps) {
  const lang = normalizeLanguage(profile.language)
  const gates = profile.feature_gates || {}
  const tc = profile.template_content || {}

  const groomShort = (profile.groom_name || "").trim()
  const brideShort = (profile.bride_name || "").trim()
  const coupleShort =
    [groomShort, brideShort].filter(Boolean).join(" & ") || resolveCoupleName(profile) || (lang === "en" ? "The Couple" : "Mempelai")
  const groomName = (profile.groom_full_name || groomShort).trim()
  const brideName = (profile.bride_full_name || brideShort).trim()
  const guestName = (profile.guest_name || "").trim()
  const guestLabel = guestName || t("honoredGuest", lang)

  const rootRef = useRef<HTMLDivElement | null>(null)
  const paneRef = useRef<HTMLElement | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const toastTimer = useRef<number | null>(null)
  const storyRef = useRef<HTMLElement | null>(null)
  const preloadedStories = useRef<Set<string>>(new Set())

  const [opened, setOpened] = useState(false)
  const [gateMounted, setGateMounted] = useState(true)
  const [playing, setPlaying] = useState(false)
  const [now, setNow] = useState<number | null>(null)
  const [galleryIndex, setGalleryIndex] = useState(0)
  const [storyIndex, setStoryIndex] = useState(0)
  const [storyEpoch, setStoryEpoch] = useState(0)
  const [storyInView, setStoryInView] = useState(false)
  const [lightbox, setLightbox] = useState<LightboxState>(null)
  const [openAccount, setOpenAccount] = useState<number | null>(null)
  const [toast, setToast] = useState("")

  const coverSlots = flattenPhotos(profile.cover_photos)
  const cover = coverSlots[0] || coverPhoto(profile) || ""
  const panePhoto = coverSlots[1] || cover || coverSlots[2] || ""
  const groomPhoto = groomPhotoOf(profile.groom_photo_url) || ""
  const bridePhoto = bridePhotoOf(profile.bride_photo_url) || ""
  const gallery = flattenPhotos(profile.gallery_photos)
  const sessions = useMemo(
    () => (profile.sessions || []).filter((s) => s && (s.name || s.date || s.venue)),
    [profile.sessions]
  )
  const stories = gates.story !== false && profile.story_visible !== false ? (profile.stories || []).filter((s) => s && (s.title || s.description)) : []
  const rundown = profile.rundown_visible !== false ? (profile.rundown || []).filter((r) => r && (r.time || r.description)) : []
  const honored =
    gates.inviting_families !== false && profile.inviting_families_visible !== false
      ? (profile.inviting_families || []).map((s) => String(s)).filter(Boolean)
      : []
  const accounts =
    profile.gift_section_visible !== false
      ? (profile.gift_accounts || []).filter((a) => a && (a.provider_name || a.account_number))
      : []
  const giftAddressName = (profile.gift_address_name || "").trim()
  const giftAddress =
    profile.gift_section_visible !== false && gates.gift_address !== false ? (profile.gift_address || "").trim() : ""
  const dresscode = profile.dresscode_visible !== false ? profile.dresscode : undefined
  const dresscodeColors = (dresscode?.colors || []).filter((c) => c && (c.hex || c.name))
  const dresscodeTitle = tc.dresscode_title || dresscode?.title || t("secDresscode", lang)
  const dresscodeIntro = tc.dresscode_intro || dresscode?.description || ""
  const hasDresscode = !!dresscode && (dresscodeColors.length > 0 || !!dresscodeIntro)
  const wishesOn = profile.wish_section_visible !== false

  const video = videoSource(profile.video_url)
  const hasVideo = !!video && gates.video !== false && profile.video_section_visible !== false
  const poster = gallery[0] || cover || panePhoto

  const dateText = formatDate(profile.estimated_wedding_date || sessions[0]?.date || "", lang)
  const target = useMemo(() => countdownTarget(sessions, profile.estimated_wedding_date), [sessions, profile.estimated_wedding_date])
  const calendar = sessions[0] ? gcalLink(sessions[0], groomName || groomShort, brideName || brideShort) : ""
  const trackUrl = profile.track_url || (profile.template_demo ? "" : "")

  const greeting = tc.cover_guest_label || t("guestGreetingDear", lang)
  const initials = (profile.couple_initials || initialsOf(groomName || groomShort, brideName || brideShort) || "").trim()
  // The closing monogram is always generated from the couple's names, never an upload.
  const closingInitials = initialsOf(groomName || groomShort, brideName || brideShort)
  // Keep the three cover lines on one line each; only shrink when a name is long.
  const longestShortName = Math.max(groomShort.length, brideShort.length, 1)
  const coverNameScale = Math.min(1, Math.max(0.55, 12 / longestShortName))

  const openingTitle = (profile.opening_title || "").trim() || t("secOpening", lang)
  const openingDescription = (profile.opening_description || "").trim()
  const quoteText = (profile.quote_text || "").trim()
  const quoteSource = (profile.quote_source || "").trim()

  const mempelaiTitle = tc.mempelai_title || t("theBrideAndGroom", lang)
  const mempelaiIntro = tc.mempelai_intro || t("coupleInviteLine", lang)

  const eventGroups = useMemo(() => {
    const map = new Map<string, typeof sessions>()
    for (const s of sessions) {
      const key = (s.date || "").trim() || "__none"
      const list = map.get(key) || []
      list.push(s)
      map.set(key, list)
    }
    return Array.from(map.entries())
  }, [sessions])

  const gallerySafe = Math.min(galleryIndex, Math.max(0, gallery.length - 1))
  const story = stories[Math.min(storyIndex, Math.max(0, stories.length - 1))]
  const hasStoryPhoto = stories.some((item) => (item.image_url || "").trim())

  const showGuestDock =
    !profile.preview_mode &&
    !profile.template_demo &&
    opened &&
    lightbox === null &&
    (!!profile.guest_id || (profile.guest_link_strict === false && !!profile.guest_slug)) &&
    !!profile.wedding_profile_id

  const showToast = useCallback((message: string) => {
    setToast(message)
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(""), 2400)
  }, [])

  const copyValue = useCallback(
    async (value: string, message: string) => {
      if (!value) return
      await copyPlainText(value)
      showToast(message)
    },
    [showToast]
  )

  const playMusic = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    void audio.play().then(
      () => setPlaying(true),
      () => setPlaying(false)
    )
  }, [])

  const toggleMusic = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) playMusic()
    else {
      audio.pause()
      setPlaying(false)
    }
  }, [playMusic])

  const openInvitation = useCallback(() => {
    setOpened(true)
    playMusic()
    const pane = rootRef.current?.querySelector<HTMLElement>(".kat-page__side-to-side")
    if (pane) pane.scrollTop = 0
    window.scrollTo(0, 0)

    // Replay the cover ornaments, the frame/photo and the text exactly like the
    // reference's startTheJourney(): hide with no transition, then let each
    // target re-enter after its own delay.
    window.setTimeout(() => {
      const root = rootRef.current
      if (!root) return
      root
        .querySelectorAll<HTMLElement>(
          ".bg-scene__orn, .head [data-aos], .body.highlight[data-aos], .orn-cover-frame [data-aos]"
        )
        .forEach((el) => {
        if (!el.classList.contains("aos-animate")) return
        const duration = parseInt(el.dataset.aosDuration || "0", 10)
        const delay = parseInt(el.dataset.aosDelay || "0", 10)
        el.style.transitionDuration = "0ms"
        el.style.transitionDelay = "0ms"
        el.style.opacity = "0"
        el.classList.remove("aos-animate")
        window.setTimeout(() => {
          el.style.opacity = "1"
          el.style.transitionDuration = `${duration}ms`
          el.style.transitionDelay = ""
          el.classList.add("aos-animate")
        }, delay)
      })
    }, 50)
  }, [playMusic])

  // Desktop has no splash (reference behaviour): the split pane is the cover.
  useEffect(() => {
    if (typeof window === "undefined") return
    const mq = window.matchMedia("(min-width: 961px)")
    const sync = () => {
      if (mq.matches) setOpened(true)
    }
    sync()
    mq.addEventListener("change", sync)
    return () => mq.removeEventListener("change", sync)
  }, [])

  // `?opened=1` lets the preview/QA skip the gate without touching the design.
  useEffect(() => {
    if (!profile.preview_mode || typeof window === "undefined") return
    if (new URLSearchParams(window.location.search).get("opened") === "1") setOpened(true)
  }, [profile.preview_mode])

  useEffect(() => {
    if (!opened) {
      setGateMounted(true)
      return
    }
    const timer = window.setTimeout(() => setGateMounted(false), 1900)
    return () => window.clearTimeout(timer)
  }, [opened])

  // Desktop starts the track on the first interaction (there is no gate).
  useEffect(() => {
    if (!opened || typeof window === "undefined") return
    const audio = audioRef.current
    if (!audio || !audio.paused || !trackUrl) return
    const kick = () => {
      playMusic()
      window.removeEventListener("pointerdown", kick)
      window.removeEventListener("keydown", kick)
    }
    window.addEventListener("pointerdown", kick, { once: true })
    window.addEventListener("keydown", kick, { once: true })
    return () => {
      window.removeEventListener("pointerdown", kick)
      window.removeEventListener("keydown", kick)
    }
  }, [opened, playMusic, trackUrl])

  // One IntersectionObserver drives every ported AOS target (reference timings
  // travel on data-aos-duration/data-aos-delay).
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const els = Array.from(root.querySelectorAll<HTMLElement>("[data-aos]"))
    const gateLayout = window.matchMedia("(max-width: 960px)").matches
    for (const el of els) {
      const duration = el.dataset.aosDuration
      const delay = el.dataset.aosDelay
      if (duration) el.style.setProperty("--aos-dur", `${duration}ms`)
      if (delay) el.style.setProperty("--aos-delay", `${delay}ms`)
      // Behind the splash the garden is already planted (the reference has a
      // playing film there); the entrance replays when the invitation opens.
      if (gateLayout && el.closest(".bg-cover-scene")) {
        el.style.transitionDuration = "0ms"
        el.style.transitionDelay = "0ms"
        el.classList.add("aos-animate")
      }
    }
    if (typeof IntersectionObserver === "undefined") {
      els.forEach((el) => el.classList.add("aos-animate"))
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add("aos-animate")
          io.unobserve(entry.target)
        }
      },
      { threshold: 0.05, rootMargin: "0px 0px 120px 0px" }
    )
    els.forEach((el) => {
      if (gateLayout && el.closest(".bg-cover-scene")) return
      io.observe(el)
    })
    return () => io.disconnect()
  }, [])

  // Love story: slick autoplay in the reference is 10s between slides, 500ms
  // opacity crossfade, loops forever. Start only while the section is visible.
  useEffect(() => {
    const el = storyRef.current
    if (!el || stories.length < 2) return
    if (typeof IntersectionObserver === "undefined") {
      setStoryInView(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) setStoryInView(entry.isIntersecting)
      },
      { threshold: 0.25 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [stories.length])

  useEffect(() => {
    if (!storyInView || stories.length < 2) return
    const timer = window.setInterval(() => {
      setStoryIndex((index) => (index + 1) % stories.length)
    }, 10000)
    return () => window.clearInterval(timer)
  }, [storyInView, stories.length, storyEpoch])

  useEffect(() => {
    if (!storyInView) return
    for (const item of stories) {
      const url = (item.image_url || "").trim()
      if (!url || preloadedStories.current.has(url)) continue
      preloadedStories.current.add(url)
      const image = new window.Image()
      image.src = url
    }
  }, [storyInView, stories.length])

  useEffect(() => {
    setNow(Date.now())
    if (!target) return
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [target])

  useEffect(() => {
    if (!lightbox) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightbox(null)
      if (event.key === "ArrowRight") setLightbox((state) => (state ? { ...state, index: (state.index + 1) % state.photos.length } : state))
      if (event.key === "ArrowLeft")
        setLightbox((state) => (state ? { ...state, index: (state.index - 1 + state.photos.length) % state.photos.length } : state))
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [lightbox])

  const countdown = useMemo(() => {
    if (!target || now === null) return { days: "00", hours: "00", minutes: "00", seconds: "00" }
    const diff = Math.max(0, target.getTime() - now)
    const days = Math.floor(diff / 86_400_000)
    const hours = Math.floor((diff % 86_400_000) / 3_600_000)
    const minutes = Math.floor((diff % 3_600_000) / 60_000)
    const seconds = Math.floor((diff % 60_000) / 1000)
    return {
      days: String(days).padStart(2, "0"),
      hours: String(hours).padStart(2, "0"),
      minutes: String(minutes).padStart(2, "0"),
      seconds: String(seconds).padStart(2, "0"),
    }
  }, [target, now])

  const openLightbox = useCallback((photos: string[], index: number) => {
    if (!photos.length) return
    setLightbox({ photos, index })
  }, [])

  const stepLightbox = useCallback((delta: number) => {
    setLightbox((state) => {
      if (!state) return state
      return { ...state, index: (state.index + delta + state.photos.length) % state.photos.length }
    })
  }, [])

  const renderVideoPlayer = () => {
    if (!video) return null
    if (video.kind === "file") {
      return <SectionVideo src={video.src} poster={poster} title={t("secVideo", lang)} />
    }
    const id = youtubeId(profile.video_url)
    if (id) {
      return (
        <AutoplayYouTube
          videoId={id}
          title={t("secVideo", lang)}
          controls
          autoplay
          playOnView
          loop={false}
          clean
        />
      )
    }
    return (
      <iframe
        className="bg-video__player"
        src={normalizeVideoUrl(profile.video_url)}
        title={t("secVideo", lang)}
        allow="autoplay; fullscreen; picture-in-picture"
        allowFullScreen
      />
    )
  }

  const storyCount = stories.length

  return (
    <div ref={rootRef} className={`british-garden-root${opened ? " is-open" : " is-locked"}`}>
      <noscript>
        <span className="bg-nojs-flag" aria-hidden />
      </noscript>
      <section className="kat-page__side-to-side" ref={paneRef}>
        {/* ───────── fixed cover pane (desktop) ───────── */}
        <section className="primary-pane" aria-label={t("weddingInvitation", lang)}>
          <div className="inner">
            <div className="ornaments-wrapper">
              <Ornaments nodes={[ORNS["top-cover"][0]]} eager />
            </div>
            <div
              className="bg-pane"
              style={panePhoto ? { backgroundImage: `url("${panePhoto}")` } : undefined}
              aria-hidden
            />
            <div className="inner-wrapper">
              <div className="head-wrap">
                <h1
                  className="primary-pane-title"
                  style={{ "--bg-name-scale": coverNameScale } as CSSProperties}
                >
                  <span className="bg-cover-name">{groomShort}</span>
                  <span className="bg-cover-amp">&amp;</span>
                  <span className="bg-cover-name">{brideShort}</span>
                </h1>
              </div>
              <div className="details">
                <p>
                  {greeting}
                  <br />
                  {guestLabel}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ───────── right / scrolling invitation ───────── */}
        <section className="secondary-pane">
          {/* 3. welcome */}
          <section className="cover" aria-label={t("theWeddingOf", lang)}>
            <div className="bg-cover-scene" aria-hidden>
              <div className="bg-scene-fit">
                <img className="bg-scene__base" src={BG.coverSceneBase} alt="" loading="eager" decoding="async" fetchPriority="high" />
                {COVER_SCENE_LAYERS.map((layer) => (
                  <div
                    key={layer.key}
                    className={`bg-scene__orn bg-scene__orn--${layer.key}`}
                    data-aos="zoom-in"
                    data-aos-duration={layer.d}
                    data-aos-delay={layer.y}
                    style={{ left: `${layer.left}%`, top: `${layer.top}%`, width: `${layer.width}%`, height: `${layer.height}%` }}
                  >
                    <img src={layer.src} alt="" loading="eager" decoding="async" />
                  </div>
                ))}
              </div>
            </div>
            <div className="inner">
              <div className="head">
                {initials ? (
                  <div className="logo-wrap bg-monogram" data-aos="fade-down" data-aos-duration="3200" data-aos-delay="2500">
                    {initials}
                  </div>
                ) : null}
                <p className="top-text" data-aos="fade-down" data-aos-duration="3200" data-aos-delay="2500">
                  {tc.cover_kicker || t("theWeddingOf", lang)}
                </p>
                <h1 className="prime-title" data-aos="fade-down" data-aos-duration="3200" data-aos-delay="2500">
                  {groomShort} &amp;<br />
                  {brideShort}
                </h1>
                {dateText ? (
                  <p className="date" data-aos="fade-up" data-aos-duration="3200" data-aos-delay="2500">
                    {dateText}
                  </p>
                ) : null}
              </div>
              <div className="body highlight" data-aos="zoom-in" data-aos-duration="1200" data-aos-delay="500">
                <div className="orn-cover-frame">
                  <div className="cover-frame">
                    <div className="cover-picture">
                      <div className="picture">{cover ? <img src={cover} alt="" loading="eager" decoding="async" /> : null}</div>
                    </div>
                  </div>
                  <div className="image-wrap">
                    <img src={BG.frameCover} alt="" width={600} height={907} loading="eager" decoding="async" />
                  </div>
                  <Ornaments nodes={ORNS["cover-frame"]} />
                </div>
              </div>
            </div>
          </section>

          {/* quote — the reference keeps it directly after the welcome */}
          {quoteText ? (
            <section className="quote-wrap" aria-label={t("secOpening", lang)}>
              <Ornaments nodes={ORNS["quote-wrap"]} />
              <div className="p-relative quote-frame-wrap">
                <div className="quote" data-aos="fade-up" data-aos-duration="1200" data-aos-delay="120">
                  <p className="quote-caption">
                    “{quoteText}”
                    <span className="bg-quote__source">— {quoteSource || coupleShort} —</span>
                  </p>
                </div>
              </div>
            </section>
          ) : null}

          {/* 5. mempelai */}
          <section className="couple-wrap" aria-label={t("secCouple", lang)}>
            <div className="couple">
              <div className="couple-head">
                <div className="couple-head-wrap-1" data-aos="fade-up" data-aos-duration="1100">
                  <h1 className="couple-title">{mempelaiTitle}</h1>
                </div>
                <div className="couple-head-wrap-1" data-aos="fade-up" data-aos-duration="1100" data-aos-delay="120">
                  <p className="couple-description">{mempelaiIntro}</p>
                </div>
              </div>
              <div className="couple-body show-picture">
                <div className="couple-info groom">
                  <div className="couple-details" data-aos="fade-up" data-aos-duration="1100">
                    <h2 className="couple-name">{groomName || groomShort}</h2>
                    {profile.groom_instagram ? (
                      <div className="couple-link-wrap">
                        <a
                          className="couple-link"
                          href={`https://instagram.com/${igHandle(profile.groom_instagram).replace(/^@/, "")}`}
                          target="_blank"
                          rel="nofollow noopener noreferrer"
                        >
                          <span className="bg-ig-icon" aria-hidden />
                          {igHandle(profile.groom_instagram)}
                        </a>
                      </div>
                    ) : null}
                  </div>
                  <div className="couple-preview" data-aos="zoom-out" data-aos-duration="1300" data-aos-delay="120">
                    <div className="couple-frame">
                      <Ornaments nodes={ORNS["couple-frame-full"]} photo={groomPhoto} photoAlt={groomName} />
                    </div>
                  </div>
                  <div className="couple-details" data-aos="fade-up" data-aos-duration="1100" data-aos-delay="180">
                    <Ornaments nodes={[ORNS["couple-wrap"][0]]} />
                    {profile.groom_parents ? <p className="couple-parents">{profile.groom_parents}</p> : null}
                  </div>
                </div>

                <div className="separator-wrap">
                  <Ornaments nodes={[ORNS["couple-wrap"][1]]} />
                  <div className="separator">
                    <h2 className="couple-separator">&amp;</h2>
                  </div>
                </div>

                <div className="couple-info bride">
                  <div className="couple-details" data-aos="fade-up" data-aos-duration="1100">
                    <h2 className="couple-name">{brideName || brideShort}</h2>
                    {profile.bride_instagram ? (
                      <div className="couple-link-wrap">
                        <a
                          className="couple-link"
                          href={`https://instagram.com/${igHandle(profile.bride_instagram).replace(/^@/, "")}`}
                          target="_blank"
                          rel="nofollow noopener noreferrer"
                        >
                          <span className="bg-ig-icon" aria-hidden />
                          {igHandle(profile.bride_instagram)}
                        </a>
                      </div>
                    ) : null}
                  </div>
                  <div className="couple-preview" data-aos="zoom-out" data-aos-duration="1300" data-aos-delay="120">
                    <div className="couple-frame">
                      <Ornaments nodes={ORNS["couple-frame-full"]} photo={bridePhoto} photoAlt={brideName} />
                    </div>
                  </div>
                  <div className="couple-details" data-aos="fade-up" data-aos-duration="1100" data-aos-delay="180">
                    <Ornaments nodes={[ORNS["couple-wrap"][2]]} />
                    {profile.bride_parents ? <p className="couple-parents">{profile.bride_parents}</p> : null}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 6. event */}
          {eventGroups.length > 0 ? (
            <section className="agenda-wrap" aria-label={t("secEvent", lang)}>
              <div className="agenda-inner">
                <div className="agenda-head">
                  <h2 className="agenda-title" data-aos="zoom-in" data-aos-duration="1100">
                    {tc.agenda_title || t("theDayIs", lang)}
                  </h2>
                  {tc.events_intro ? <p className="bg-events__intro">{tc.events_intro}</p> : null}
                  <div className="divid-agenda" data-aos="fade-up" data-aos-duration="1100" data-aos-delay="100">
                    <div className="image-wrap">
                      <img src={BG.divider} alt="" loading="lazy" decoding="async" />
                    </div>
                  </div>
                </div>
                <div className="agenda-body">
                  {eventGroups.map(([dateKey, list]) => {
                    const parts = dateParts(dateKey === "__none" ? undefined : dateKey, lang)
                    return (
                      <div className="event-item" key={dateKey}>
                        <div className="event-head">
                          <Ornaments nodes={[ORNS["agenda-wrap"][0]]} />
                          <div className="event-head-wrapper" data-aos="fade-up" data-aos-duration="1100">

                            {parts ? (
                              <>
                                <h3 className="event-day">{parts.weekday},</h3>
                                <h3 className="event-day">
                                  {parts.day}
                                  {parts.ord ? <sup>{parts.ord}</sup> : null}
                                  {parts.ord ? "," : ","} {parts.month} {parts.year}
                                </h3>
                              </>
                            ) : null}
                          </div>
                        </div>
                        <div className="activity-wrap same-location">
                          {list.map((session, index) => {
                            const sessionParts = dateParts(
                              session.date || (dateKey === "__none" ? undefined : dateKey),
                              lang
                            )
                            const sessionDate = sessionParts
                              ? `${sessionParts.weekday}, ${sessionParts.day}${sessionParts.ord} ${sessionParts.month} ${sessionParts.year}`
                              : ""
                            return (
                            <div className="activity-item" key={`${dateKey}-${index}`}>
                              <div className="frame-wrap">
                                <Ornaments nodes={[ORNS["agenda-wrap"][1 + (index % 2) * 2]]} />
                                <div
                                  className={`activity-frame${index === 0 ? " first" : ""}`}
                                  data-aos="zoom-in"
                                  data-aos-duration="1300"
                                  data-aos-delay="100"
                                >
                                  <div className="image-wrap">
                                    <img src={BG.frameEvent} alt="" width={600} height={606} loading="lazy" decoding="async" />
                                  </div>
                                </div>
                                <Ornaments nodes={[ORNS["agenda-wrap"][2 + (index % 2) * 2]]} />
                              </div>
                              <div className="activity-content no-scrollbar" data-aos="fade-up" data-aos-duration="1200" data-aos-delay="220">
                                <div className="activity-content-inner no-scrollbar">
                                  <div className="activity-head">
                                    <h3 className="activity-title">{session.name || t("weddingEventFallback", lang)}</h3>
                                    {sessionDate ? <p className="activity-date">{sessionDate}</p> : null}
                                    {session.time ? <p className="activity-time">{session.time}</p> : null}
                                  </div>
                                  <div className="event-details no-scrollbar">
                                    <div className="act-place-wrap">
                                      <div className="hc-wrap">
                                        {session.venue ? <p className="event-hall">{session.venue}</p> : null}
                                      </div>
                                      {session.address ? <p className="event-address">{session.address}</p> : null}
                                    </div>
                                    {session.maps_url ? (
                                      <div className="event-link-wrap">
                                        <a className="event-link" href={session.maps_url} target="_blank" rel="nofollow noopener noreferrer">
                                          {tc.maps_label || t("viewLocation", lang)}
                                        </a>
                                      </div>
                                    ) : null}
                                  </div>
                                </div>
                              </div>
                            </div>
                            )
                          })}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </section>
          ) : null}

          {/* opening words — the owner wants this pair between the event and Save the Date */}
          {openingDescription || (profile.opening_title || "").trim() ? (
            <section className="bg-opening-words" aria-label={t("secOpening", lang)}>
              <div className="bg-opening-words__inner">
                <h2 className="bg-opening__title" data-aos="fade-up" data-aos-duration="1100">
                  {openingTitle}
                </h2>
                {openingDescription ? (
                  <p className="bg-opening__desc" data-aos="fade-up" data-aos-duration="1100" data-aos-delay="120">
                    {openingDescription}
                  </p>
                ) : null}
              </div>
            </section>
          ) : null}

          {/* 7. countdown */}
          {target ? (
            <section className="save-date-wrap" aria-label={t("countdownAria", lang)}>
              <Ornaments nodes={[ORNS["save-date-wrap"][0]]} />
              <div className="save-date-head">
                <h1 className="save-date-title" data-aos="zoom-in" data-aos-duration="1100">
                  {tc.countdown_title || t("saveTheDate", lang)}
                </h1>
              </div>
              <div className="save-date-frame" data-aos="zoom-in" data-aos-duration="1400" data-aos-delay="120">
                <Ornaments nodes={[ORNS["save-date-wrap"][1]]} />
                <div className="image-wrap">
                  <img src={BG.frameCountdown} alt="" width={600} height={823} loading="lazy" decoding="async" />
                </div>
                <Ornaments nodes={[ORNS["save-date-wrap"][2]]} />
                <div className="save-date">
                  <div className="save-date-body">
                    <div className="countdown">
                      <div className="count-item" data-aos="fade-down-right" data-aos-duration="1200" data-aos-delay="100">
                        <h2 className="count-num count-day">{countdown.days}</h2>
                        <small className="count-text">{tc.countdown_days || t("days", lang)}</small>
                      </div>
                      <div className="count-item" data-aos="fade-down-left" data-aos-duration="1200" data-aos-delay="300">
                        <h2 className="count-num count-hour">{countdown.hours}</h2>
                        <small className="count-text">{tc.countdown_hours || t("hours", lang)}</small>
                      </div>
                      <div className="count-item" data-aos="fade-up-right" data-aos-duration="1200" data-aos-delay="500">
                        <h2 className="count-num count-minute">{countdown.minutes}</h2>
                        <small className="count-text">{tc.countdown_minutes || t("minutes", lang)}</small>
                      </div>
                      <div className="count-item" data-aos="fade-up-left" data-aos-duration="1200" data-aos-delay="700">
                        <h2 className="count-num count-second">{countdown.seconds}</h2>
                        <small className="count-text">{tc.countdown_seconds || t("seconds", lang)}</small>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              {calendar ? (
                <div className="add-to-calendar-wrap" data-aos="fade-up" data-aos-duration="1000" data-aos-delay="1100">
                  <a className="add-to-calendar" href={calendar} target="_blank" rel="nofollow noopener noreferrer">
                    {tc.calendar_button || t("saveToCalendar", lang)}
                  </a>
                </div>
              ) : null}
            </section>
          ) : null}

          {/* 8. love story */}
          {stories.length > 0 && story ? (
            <section className="love-story" ref={storyRef} aria-label={t("secStory", lang)}>
              <div className="story-inner">
                <div className="story-head">
                  <h1 className="story-title" data-aos="zoom-in" data-aos-duration="1200">
                    {tc.love_story_title || t("secStory", lang)}
                  </h1>
                </div>
                <div className="story-body">
                  {hasStoryPhoto ? (
                    <div className="story__slider-preview" data-aos="zoom-in" data-aos-duration="1300" data-aos-delay="100">
                      <div className="story-preview">
                        <div className="preview-wrap">
                          <Ornaments nodes={[ORNS["love-story"][0]]} />
                          <div className="story-picture">
                            {stories.map((item, i) => {
                              const src = (item.image_url || "").trim()
                              if (!src) return null
                              return (
                                <button
                                  key={`${item.title || "story"}-${i}`}
                                  type="button"
                                  className={`bg-photo-btn${i === storyIndex ? " is-active" : ""}`}
                                  onClick={() => openLightbox([src], 0)}
                                  aria-label={t("openPhoto", lang).replace("{n}", String(i + 1)).replace("{total}", String(storyCount))}
                                  aria-hidden={i !== storyIndex}
                                  tabIndex={i === storyIndex ? 0 : -1}
                                >
                                  <img src={src} alt={item.title || ""} loading="lazy" decoding="async" />
                                </button>
                              )
                            })}
                          </div>
                          <Ornaments nodes={[ORNS["love-story"][1]]} />
                        </div>
                      </div>
                    </div>
                  ) : null}
                  <div className="p-relative">
                    <Ornaments nodes={[ORNS["love-story"][4]]} />
                    <div className="story__slider-caption-wrap" data-aos="fade-up" data-aos-duration="1200" data-aos-delay="180">
                      <div className="story__slider-caption">
                        <div className="story-details-card">
                          {stories.map((item, i) => (
                            <div
                              key={`${item.title || "story"}-${i}`}
                              className={`story-details${i === storyIndex ? " is-active" : ""}`}
                              aria-hidden={i !== storyIndex}
                            >
                              {item.title ? <p className="story-sub-title">{item.title}</p> : null}
                              {item.description ? <p className="story-caption">{item.description}</p> : null}
                            </div>
                          ))}
                        </div>
                      </div>
                      {storyCount > 1 ? (
                        <div className="story-chitra__slider-nav">
                          {stories.map((s, i) => (
                            <button
                              type="button"
                              key={`${s.title || "story"}-${i}`}
                              className={`story-chitra__slider-nav__item__manual${i === storyIndex ? " is-active" : ""}`}
                              onClick={() => {
                                setStoryIndex(i)
                                setStoryEpoch((value) => value + 1)
                              }}
                              aria-label={t("storyPart", lang).replace("{n}", String(i + 1))}
                            />
                          ))}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            </section>
          ) : null}

          {/* 9. rundown */}
          {rundown.length > 0 ? (
            <section className="rundown-container" aria-label={t("secRundown", lang)}>
              <Ornaments nodes={ORNS["rundown-container"]} />
              <div className="rundown-inner">
                <h3 className="rundown-title" data-aos="fade-up" data-aos-duration="1100">
                  {tc.rundown_title || t("secRundown", lang)}
                </h3>
                <div className="rundown-event-list">
                  <div className="rundown-event-outer">
                    <div className="rundown-event">
                      <h5 className="rundown-event-title">{sessions[0]?.name || t("rundownHeading", lang)}</h5>
                      <div className="rundown-agenda-list">
                        {rundown.map((row, i) => (
                          <div
                            className="rundown-agenda"
                            key={`${row.time || "t"}-${i}`}
                            data-aos="fade-up"
                            data-aos-duration="900"
                            data-aos-delay={String(Math.min(240, i * 70))}
                          >
                            <div className="rundown-agenda-content">
                              {row.time ? <p className="rundown-agenda-time">{row.time}</p> : null}
                              {row.description ? <p className="rundown-agenda-text">{row.description}</p> : null}
                            </div>
                            <div className="rundown-divider">
                              <div className="rundown-line" />
                              <div className="rundown-circle" />
                            </div>
                            <div className="rundown-agenda-content hide" aria-hidden />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          ) : null}

          {/* 10. gallery */}
          {gallery.length > 0 ? (
            <section className="photo-wrap" aria-label={t("secGallery", lang)}>
              <div className="photo-inner">
                <div className="photo-head">
                  <h1 className="photo-title" data-aos="fade-up" data-aos-duration="1100">
                    {tc.gallery_title || t("secGallery", lang)}
                  </h1>
                  {tc.gallery_intro ? <p className="photo-caption">{tc.gallery_intro}</p> : null}
                </div>
                <div className="photo-body">
                  <div className="photo-nav-wrap">
                    <div className="photo-nav" data-aos="zoom-in" data-aos-duration="1300" data-aos-delay="100">
                      <div className="photo-item">
                        <div className="photo-img-wrap">
                          <button
                            type="button"
                            className="photo-link bg-photo-btn"
                            onClick={() => openLightbox(gallery, gallerySafe)}
                            aria-label={t("openPhoto", lang).replace("{n}", String(gallerySafe + 1)).replace("{total}", String(gallery.length))}
                          >
                            <img className="photo-img" src={gallery[gallerySafe]} alt="" loading="lazy" decoding="async" />
                          </button>
                        </div>
                      </div>
                    </div>
                    {gallery.length > 1 ? (
                      <>
                        <button
                          type="button"
                          className="story-chitra__arrow-btn prev"
                          onClick={() => setGalleryIndex((gallerySafe - 1 + gallery.length) % gallery.length)}
                          aria-label={t("previous", lang)}
                        >
                          <svg width="18" height="32" viewBox="0 0 108 198" fill="none" aria-hidden>
                            <path d="M100 190L8 99L100 8" stroke="currentColor" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          className="story-chitra__arrow-btn next"
                          onClick={() => setGalleryIndex((gallerySafe + 1) % gallery.length)}
                          aria-label={t("next", lang)}
                        >
                          <svg width="18" height="32" viewBox="0 0 108 198" fill="none" aria-hidden>
                            <path d="M8 190L100 99L8 8" stroke="currentColor" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </button>
                      </>
                    ) : null}
                  </div>
                  {gallery.length > 1 ? (
                    <div className="photo-slider-wrap">
                      <div className="photo-slider bg-gallery__thumbs" data-aos="fade-up" data-aos-duration="1100" data-aos-delay="180">
                        {gallery.map((src, i) => (
                          <button
                            type="button"
                            className={`photo-item bg-gallery__thumb${i === gallerySafe ? " is-active" : ""}`}
                            key={`${src}-${i}`}
                            onClick={() => setGalleryIndex(i)}
                            aria-label={t("openPhoto", lang).replace("{n}", String(i + 1)).replace("{total}", String(gallery.length))}
                          >
                            <div className="photo-img-wrap">
                              <img className="photo-img" src={src} alt="" loading="lazy" decoding="async" />
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
            </section>
          ) : null}

          {/* 11. video */}
          {hasVideo ? (
            <section className="video-gallery" aria-label={t("secVideo", lang)}>
              <Ornaments nodes={ORNS["video-gallery"]} />
              <div className="inner">
                <div className="title" data-aos="zoom-in" data-aos-duration="1100">
                  <h1>{tc.video_title || t("secVideo", lang)}</h1>
                </div>
                <div className="video-outer" data-aos="zoom-in" data-aos-duration="1300" data-aos-delay="100">
                  <div className="video">
                    <div className="bg-video">{renderVideoPlayer()}</div>
                    {tc.video_caption ? (
                      <div className="title">
                        <p>{tc.video_caption}</p>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            </section>
          ) : null}

          {/* 12. wedding gift */}
          {accounts.length > 0 ? (
            <section className="wedding-gift-wrap" aria-label={t("secGift", lang)}>
              <Ornaments nodes={ORNS["wedding-gift-wrap"]} />
              <div className="wedding-gift-inner">
                <div className="wedding-gift-head">
                  <h1 className="wedding-gift-title" data-aos="zoom-in" data-aos-duration="1100">
                    {tc.gift_intro_title || t("secGift", lang)}
                  </h1>
                  {tc.gift_intro_description ? (
                    <p className="wedding-gift-description" data-aos="fade-up" data-aos-duration="1100" data-aos-delay="100">
                      {tc.gift_intro_description}
                    </p>
                  ) : null}
                </div>
                <div className="wedding-gift-body-wrap">
                  <div className="wedding-gift-body">
                    <div className="bg-gift" data-aos="fade-up" data-aos-duration="1100" data-aos-delay="150">
                      {accounts.map((account, i) => {
                        const isOpen = openAccount === i
                        const accountNumber = (account.account_number || "").trim()
                        return (
                          <div className={`bg-gift__account${isOpen ? " is-open" : ""}`} key={`${account.provider_name || "bank"}-${i}`}>
                            <button
                              type="button"
                              className={`bank-btn-accordion${isOpen ? " active" : ""}`}
                              onClick={() => setOpenAccount(isOpen ? null : i)}
                              aria-expanded={isOpen}
                            >
                              <p className="bank-btop-txt">{account.provider_name || t("accountNumber", lang)}</p>
                              <span className="bg-gift__chev" aria-hidden />
                            </button>
                            {isOpen ? (
                              <div className="bg-gift__detail">
                                <p className="bg-gift__name">{account.provider_name || t("accountNumber", lang)}</p>
                                <div className="bg-gift__field">
                                  <span className="bg-gift__label">{tc.gift_account_label || t("accountNumber", lang)}</span>
                                  <div className="bg-gift__row">
                                    <span className="bank-account-number">{accountNumber}</span>
                                    {accountNumber ? (
                                      <button
                                        type="button"
                                        className="bg-gift__copy"
                                        onClick={() => void copyValue(accountNumber, tc.copy_account_toast || t("copied", lang))}
                                        aria-label={tc.copy_account_button || t("copy", lang)}
                                      >
                                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                                          <rect x="9" y="9" width="12" height="12" rx="2" />
                                          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                                        </svg>
                                      </button>
                                    ) : null}
                                  </div>
                                </div>
                                {account.account_name ? (
                                  <div className="bg-gift__field">
                                    <span className="bg-gift__label">{tc.gift_name_label || t("accountName", lang)}</span>
                                    <span className="bank-account-name">{account.account_name}</span>
                                  </div>
                                ) : null}
                              </div>
                            ) : null}
                          </div>
                        )
                      })}

                    </div>
                  </div>
                </div>
              </div>
            </section>
          ) : null}

          {/* gift delivery address — the reference keeps a separate "Send us a gift" block */}
          {giftAddress ? (
            <section className="bg-gift-address" aria-label={t("sendGift", lang)}>
              <div className="bg-gift-address__inner">
                <h2 className="bg-gift-address__title">{tc.gift_address_title || t("sendGift", lang)}</h2>
                {giftAddressName ? <p className="bg-gift-address__name">{giftAddressName}</p> : null}
                <p className="bg-gift-address__text">{giftAddress}</p>
                <button
                  type="button"
                  className="bg-gift-address__copy"
                  onClick={() => void copyValue(giftAddress, tc.copy_address_toast || t("copied", lang))}
                >
                  {tc.copy_address_button || t("copyAddress", lang)}
                </button>
              </div>
            </section>
          ) : null}

          {/* 13. dress code */}
          {hasDresscode ? (
            <section className="bg-dresscode" aria-label={t("secDresscode", lang)}>
              <div className="dress-wrapper">
                <div className="dress-inner-wrap">
                  <div className="dress-inner">
                    <div className="dress-header" data-aos="fade-up" data-aos-duration="1100">
                      <h2 className="dress-title">{dresscodeTitle}</h2>
                    </div>
                    <div className="dress-body">
                      <div className="dress-list" data-aos="fade-up" data-aos-duration="1000">
                        {[0, 1].map((row) => (
                          <div className={`dress-item${row === 1 ? " wm" : ""}`} key={`dress-${row}`}>
                            <div className="ornaments-wrapper">
                              <Ornaments nodes={[ORNS["dress"][row * 4], ORNS["dress"][row * 4 + 1]]} />
                            </div>
                            <div className="dress-inwrap" data-aos="zoom-in" data-aos-duration="1300" data-aos-delay="120">
                              <div className="dress-color-list">
                                {dresscodeColors.map((color, i) => (
                                  <div
                                    className="dress-color-item"
                                    key={`${row}-${color.hex || color.name || i}`}
                                    style={{ "--bg-color": color.hex || "#ffffff" } as CSSProperties}
                                    title={color.name || color.hex || ""}
                                  />
                                ))}
                              </div>
                            </div>
                            <div className="ornaments-wrapper">
                              <Ornaments nodes={[ORNS["dress"][row * 4 + 2], ORNS["dress"][row * 4 + 3]]} />
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="dress-img-outer" data-aos="fade-up" data-aos-duration="1000">
                        <div className="dress-preview man-preview">
                          <div className="dress-icon">
                            <img className="dress-icon-img" src={BG.dressMan} alt="" loading="lazy" decoding="async" width={36} height={36} />
                            <p className="dress-icon-label">{dresscode?.title || t("secDresscode", lang)}</p>
                          </div>
                        </div>
                        <div className="dress-preview woman-preview">
                          <div className="dress-icon">
                            <img className="dress-icon-img" src={BG.dressWoman} alt="" loading="lazy" decoding="async" width={36} height={36} />
                            <p className="dress-icon-label">{dresscode?.title || t("secDresscode", lang)}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    {dresscodeIntro ? (
                      <div className="dress-footer" data-aos="fade-up" data-aos-duration="1000">
                        <p className="dress-note">{dresscodeIntro}</p>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            </section>
          ) : null}

          {/* 14. wishes */}
          {wishesOn && (
            <section className="wedding-wish-wrap" aria-label={t("secWishes", lang)}>
              <Ornaments nodes={ORNS["wedding-wish-wrap"]} />
              <div className="wedding-wish-inner">
                <div className="wedding-wish-head">
                  <h1 className="wedding-wish-title" data-aos="fade-up" data-aos-duration="1100">
                    {tc.wishes_title || t("secWishes", lang)}
                  </h1>
                  {tc.wishes_intro ? (
                    <p className="wedding-wish-description" data-aos="fade-up" data-aos-duration="1100" data-aos-delay="100">
                      {tc.wishes_intro}
                    </p>
                  ) : null}
                </div>
                <div className="wedding-wish-body">
                  <Wishes
                    weddingProfileId={profile.wedding_profile_id}
                    guestId={profile.guest_id}
                    guestName={guestName}
                    guestLinkStrict={profile.guest_link_strict}
                    nameFallback={t("honoredGuest", lang)}
                    language={lang}
                    copy={{
                      namePlaceholder: tc.wishes_name_placeholder || t("namePlaceholder", lang),
                      nameLabel: tc.wishes_name_label || t("yourName", lang),
                      messagePlaceholder: tc.wishes_message_placeholder || t("messagePlaceholder", lang),
                      messageLabel: tc.wishes_message_label || t("yourMessage", lang),
                      submit: tc.wishes_submit || t("send", lang),
                      empty: tc.wishes_empty || t("noWishesYet", lang),
                      more: tc.wishes_more || t("showMoreWishes", lang),
                    }}
                  />
                </div>
              </div>
            </section>
          )}

          {/* 15. turut mengundang */}
          {honored.length > 0 ? (
            <section className="bg-inviting" aria-label={t("secInviting", lang)}>
              <div className="bg-inviting__inner">
                <span className="bg-inviting__sprig bg-inviting__sprig--left" aria-hidden />
                <span className="bg-inviting__sprig bg-inviting__sprig--right" aria-hidden />
                <h2 className="bg-inviting__title" data-aos="fade-up" data-aos-duration="1100">
                  {tc.inviting_title || t("secInviting", lang)}
                </h2>
                {tc.inviting_intro ? (
                  <p className="bg-inviting__intro" data-aos="fade-up" data-aos-duration="1100" data-aos-delay="100">
                    {tc.inviting_intro}
                  </p>
                ) : null}
                <div className="bg-inviting__rule" data-aos="fade-up" data-aos-duration="1100" data-aos-delay="140" aria-hidden />
                <ul className="bg-inviting__list" data-aos="fade-up" data-aos-duration="1100" data-aos-delay="180">
                  {honored.map((family, i) => (
                    <li key={`${family}-${i}`}>{family}</li>
                  ))}
                </ul>
              </div>
            </section>
          ) : null}

          {/* 16. closing */}
          <section className="notes-container" aria-label={t("secClosing", lang)}>
            <Ornaments nodes={ORNS["notes-container"]} />
            <div className="note" data-aos="zoom-in" data-aos-duration="1500" data-aos-delay="100">
              <h4 className="note-title">{tc.closing_title || t("thankYouTitle", lang)}</h4>
              <p className="note-description">
                {tc.closing_message || t("closingBlessingDefault", lang)}
                <br />
                <br />
                {t("withLove", lang)},
                <br />
                {coupleShort}
              </p>
            </div>
          </section>

          <section className="footnote-wrap" aria-label={t("secClosing", lang)}>
            <Ornaments nodes={ORNS["footnote-wrap"]} />
            <div className="footnote">
              <div className="content" data-aos="fade-up" data-aos-duration="1200">
                {closingInitials ? (
                  <div className="bg-fn-monogram" aria-hidden>
                    {closingInitials}
                  </div>
                ) : null}
                <p className="top-text">{t("theWeddingOf", lang)}</p>
                <h2 className="footnote-title">
                  {groomShort}
                  <br />
                  &amp;
                  <br />
                  {brideShort}
                </h2>
                {profile.display_name ? <p className="bottom-text">{profile.display_name}</p> : null}
              </div>
            </div>
          </section>

          <footer className="bg-footer" data-aos="fade-up" data-aos-duration="1000">
            <a
              className="tpl-footer__link"
              href={`https://wa.me/${brandWhatsapp(profile)}`}
              target="_blank"
              rel="nofollow noopener noreferrer"
              aria-label={t("contactWhatsapp", lang)}
            >
              <BrandFooterMark
                profile={profile}
                fallbackLogo={BG.aksaraaLogo}
                badgeClassName="tpl-footer__badge"
                logoClassName="tpl-footer__logo"
                ctaClassName="tpl-footer__cta"
              >
                {profile.brand ? `Wedding by ${profile.brand.name}` : t("weddingByAksaraa", lang)}
              </BrandFooterMark>
            </a>
          </footer>
        </section>
      </section>

      {/* ───────── mobile splash gate ───────── */}
      {gateMounted ? (
        <section className={`top-cover${opened ? " hide" : ""}`} aria-label={t("weddingInvitation", lang)}>
          <div className="ornaments-wrapper">
            <Ornaments nodes={[ORNS["top-cover"][0]]} eager />
          </div>
          <div className="inner">
            <div className="tc-content-wrap">
              <div className="head-tc">
                <h1 className="top-cover-title">
                  {groomShort}
                  <br />
                  &amp;
                  <br />
                  {brideShort}
                </h1>
              </div>
              <div className="details">
                <p>
                  {greeting}
                  <br />
                  {guestLabel}
                </p>
                <div className="link-wrap">
                  <button type="button" className="link" onClick={openInvitation}>
                    {tc.open_button || t("openInvitation", lang)}
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="ornaments-wrapper">
            <Ornaments nodes={[ORNS["top-cover"][1]]} eager />
          </div>
        </section>
      ) : null}

      {trackUrl ? (
        <audio
          ref={audioRef}
          src={trackUrl}
          loop
          preload="metadata"
          data-warm-audio
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
      ) : null}

      {trackUrl && opened ? (
        <button
          type="button"
          className={`bg-music${playing ? " is-playing" : ""}`}
          onClick={toggleMusic}
          aria-label={playing ? t("pauseMusic", lang) : t("playMusic", lang)}
        >
          <span className="bg-vinyl" aria-hidden>
            <span className="bg-vinyl-groove bg-vinyl-groove-1" />
            <span className="bg-vinyl-groove bg-vinyl-groove-2" />
            <span className="bg-vinyl-label" />
            <span className="bg-vinyl-hole" />
          </span>
          <span className="bg-tonearm" aria-hidden>
            <span className="bg-tonearm-pivot" />
            <span className="bg-tonearm-arm" />
            <span className="bg-tonearm-head" />
          </span>
        </button>
      ) : null}

      {showGuestDock ? (
        <InvitationOverlay
          guestId={profile.guest_id}
          guestSlug={profile.guest_slug}
          allowFlexibleRsvp={profile.guest_link_strict === false}
          guestName={guestLabel}
          coupleName={coupleShort}
          weddingProfileId={profile.wedding_profile_id!}
          guestQrUrl={profile.guest_qr_url}
          guestTableNumber={profile.guest_table_number}
          guestRsvpStatus={profile.guest_rsvp_status}
          guestRsvpMessage={profile.guest_rsvp_message || undefined}
          rsvpMaxPax={profile.rsvp_max_pax ?? 2}
          qrEnabled={profile.feature_gates?.qr_code_book === true}
          anchor="center"
          language={lang}
        />
      ) : null}

      {toast ? (
        <div className="bg-toast" role="status">
          {toast}
        </div>
      ) : null}

      {lightbox ? (
        <div className="bg-lightbox" role="dialog" aria-modal="true" aria-label={t("photoViewer", lang)} onClick={() => setLightbox(null)}>
          <button
            type="button"
            className="bg-lightbox__close"
            onClick={() => setLightbox(null)}
            aria-label={t("close", lang)}
          >
            ×
          </button>
          {lightbox.photos.length > 1 ? (
            <button
              type="button"
              className="bg-lightbox__nav prev"
              onClick={(event) => {
                event.stopPropagation()
                stepLightbox(-1)
              }}
              aria-label={t("previous", lang)}
            >
              <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
          ) : null}
          <img src={lightbox.photos[lightbox.index]} alt="" onClick={(event) => event.stopPropagation()} />
          {lightbox.photos.length > 1 ? (
            <button
              type="button"
              className="bg-lightbox__nav next"
              onClick={(event) => {
                event.stopPropagation()
                stepLightbox(1)
              }}
              aria-label={t("next", lang)}
            >
              <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M9 6l6 6-6 6" />
              </svg>
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
