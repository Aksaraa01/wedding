"use client"

import BrandFooterMark from "@/components/templates/shared/BrandFooterMark"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import type { TemplateProps } from "@/types/template"
import { ASSETS } from "@/lib/assets"
import { AKSARAA_WA_NUMBER } from "@/lib/contact"
import { coverPhoto, photoList, normalizeVideoUrl, flattenPhotos, initialsGlyphs } from "../shared/lib"
import AutoplayYouTube from "../shared/AutoplayYouTube"
import InvitationOverlay from "@/components/InvitationOverlay"
import Wishes from "./Wishes"
import VideoModalPlayer from "./VideoModalPlayer"
import BackgroundVideo from "../dark-split-rail/BackgroundVideo"
import "./sandhya.css"
import { normalizeLanguage, t, tf } from "@/lib/i18n"
import { brandWhatsapp } from "@/lib/brandContact"

type SceneName = "cover" | "verse" | "couple" | "events" | "dresscode" | "finale"

const SANDHYA_THEMES = [
  { id: "amber", name: "Amber", value: "#e8b57c" },
  { id: "rose", name: "Rose", value: "#d99a8f" },
  { id: "sage", name: "Sage", value: "#a9b39a" },
  { id: "gold", name: "Gold", value: "#d9bc82" },
  { id: "ivory", name: "Ivory", value: "#e7dcc8" },
  { id: "clay", name: "Clay", value: "#c98f6b" },
]

const MONTHS_EN = ["January","February","March","April","May","June","July","August","September","October","November","December"]
const MONTHS_ID = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"]
const DAYS_EN = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"]
const DAYS_ID = ["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"]

function parseIso(iso?: string) {
  const m = (iso || "").slice(0, 10).match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!m) return null
  return { y: Number(m[1]), m: Number(m[2]) - 1, d: Number(m[3]) }
}

function longDate(iso: string | undefined, lang: "id" | "en") {
  const p = parseIso(iso)
  if (!p) return ""
  const date = new Date(Date.UTC(p.y, p.m, p.d))
  const days = lang === "en" ? DAYS_EN : DAYS_ID
  const months = lang === "en" ? MONTHS_EN : MONTHS_ID
  return `${days[date.getUTCDay()]}, ${p.d} ${months[p.m]} ${p.y}`
}

function shortDate(iso?: string) {
  const p = parseIso(iso)
  return p ? `${String(p.d).padStart(2, "0")} . ${String(p.m + 1).padStart(2, "0")} . ${String(p.y).slice(2)}` : ""
}

function initialsOf(groom?: string, bride?: string) {
  const a = (groom || "").trim().charAt(0)
  const b = (bride || "").trim().charAt(0)
  return `${a}${b}`.toUpperCase() || "A"
}

function describePalette(colors: { hex?: string; name?: string }[] | undefined, lang: "id" | "en"): string {
  const names = (colors || []).map((c) => (c.name || "").trim()).filter(Boolean)
  if (!names.length) return ""
  const list =
    names.length === 1
      ? names[0]
      : names.length === 2
        ? `${names[0]} & ${names[1]}`
        : `${names.slice(0, -1).join(", ")} & ${names[names.length - 1]}`
  return lang === "en" ? `Elegant Attire in ${list}.` : `Busana elegan bernuansa ${list}.`
}

function useCountdown(iso?: string) {
  const target = useMemo(() => {
    const p = parseIso(iso)
    if (!p) return null
    return Date.UTC(p.y, p.m, p.d, 1, 0, 0)
  }, [iso])
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => {
    if (!target) return
    setNow(Date.now())
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [target])
  if (!target || now === null) return null
  const diff = Math.max(0, target - now)
  const pad = (n: number) => String(n).padStart(2, "0")
  return {
    d: pad(Math.floor(diff / 86400000)),
    h: pad(Math.floor((diff % 86400000) / 3600000)),
    m: pad(Math.floor((diff % 3600000) / 60000)),
    s: pad(Math.floor((diff % 60000) / 1000)),
  }
}

function calendarUrl(title: string, iso: string | undefined, location: string) {
  const p = parseIso(iso)
  if (!p) return ""
  const stamp = (day: number) => `${p.y}${String(p.m + 1).padStart(2, "0")}${String(day).padStart(2, "0")}T010000Z`
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${stamp(p.d)}/${stamp(p.d + 1)}`,
    location,
    details: title,
  })
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

function youtubeId(url?: string) {
  if (!url) return null
  try {
    const u = new URL(url)
    if (u.hostname === "youtu.be") return u.pathname.slice(1) || null
    if (u.hostname.endsWith("youtube.com")) {
      if (u.pathname === "/watch") return u.searchParams.get("v")
      const m = /^\/(?:embed|shorts|live)\/([^/?]+)/.exec(u.pathname)
      return m ? m[1] : null
    }
    return null
  } catch {
    return null
  }
}

export default function Sandhya(profile: TemplateProps) {
  const lang = normalizeLanguage(profile.language)
  const gates = profile.feature_gates || {}
  const dresscode = profile.dresscode
  const hasDresscode = profile.dresscode_visible !== false && !!dresscode && (dresscode.colors?.length ?? 0) > 0
  const dressDescription = describePalette(dresscode?.colors, lang)
  const livestream = profile.livestream
  const hasLivestream = profile.livestream_visible !== false && !!livestream?.url

  const scenes = useMemo<SceneName[]>(() => {
    const list: SceneName[] = ["cover", "verse", "couple", "events"]
    if (hasDresscode) list.push("dresscode")
    list.push("finale")
    return list
  }, [hasDresscode])
  const finaleIndex = scenes.length - 1
  const events = (profile.sessions || []).filter(Boolean)
  const eventCount = Math.max(events.length + (hasLivestream ? 1 : 0), 1)
  const stepsOf = useCallback((name: SceneName) => (name === "couple" ? 2 : name === "events" ? eventCount : 1), [eventCount])

  const [preloadDone, setPreloadDone] = useState(false)
  const [preloadLeaving, setPreloadLeaving] = useState(false)
  const [opened, setOpened] = useState(false)
  const [scene, setScene] = useState<SceneName>("cover")
  const [step, setStep] = useState(0)
  const [leavingScene, setLeavingScene] = useState<SceneName | null>(null)
  const [dirBack, setDirBack] = useState(false)
  const [hintVisible, setHintVisible] = useState(false)
  const [toast, setToast] = useState("")
  const [lightbox, setLightbox] = useState<number | null>(null)
  const [playing, setPlaying] = useState(false)
  const [videoModal, setVideoModal] = useState(false)
  const [giftOpen, setGiftOpen] = useState(false)
  const [themeOpen, setThemeOpen] = useState(false)
  const [themeId, setThemeId] = useState("amber")
  const [coupleExit, setCoupleExit] = useState<{ index: number; dir: "fwd" | "back" } | null>(null)

  const rootRef = useRef<HTMLDivElement | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const finaleMediaRef = useRef<HTMLDivElement | null>(null)
  const finaleScrollRef = useRef<HTMLDivElement | null>(null)
  const lockRef = useRef(false)
  const lockTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const coupleExitTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const sceneRef = useRef(scene)

  useEffect(() => { sceneRef.current = scene }, [scene])

  useEffect(() => {
    if (!coupleExit) return
    if (coupleExitTimer.current) clearTimeout(coupleExitTimer.current)
    coupleExitTimer.current = setTimeout(() => setCoupleExit(null), 2600)
    return () => { if (coupleExitTimer.current) clearTimeout(coupleExitTimer.current) }
  }, [coupleExit])

  const coupleLabel = [profile.groom_name, profile.bride_name].filter(Boolean).join(" & ") || t("theWeddingOf", lang)
  const groomShort = profile.groom_name || ""
  const brideShort = profile.bride_name || ""
  const groomFull = profile.groom_full_name || ""
  const brideFull = profile.bride_full_name || ""
  const initials = (profile.couple_initials || "").trim() || initialsOf(groomShort, brideShort)
  const initialsList = initialsGlyphs(initials)
  const monogramClass = initialsList.length > 4 ? " is-longer" : initialsList.length > 2 ? " is-long" : ""
  const cover = coverPhoto(profile)
  const gallery = flattenPhotos(profile.gallery_photos)
  const coverList = flattenPhotos(profile.cover_photos)
  const tc = profile.template_content || {}
  const themeValue = SANDHYA_THEMES.find((t) => t.id === themeId)?.value || SANDHYA_THEMES[0].value
  const coverApology = tc.cover_apology || (lang === "en" ? "We apologize for any error in the writing of names & titles" : "Kami memohon maaf atas segala kekeliruan penulisan nama dan gelar.")
  const galleryQuote = tc.gallery_quote || (lang === "en" ? "Every love story is beautiful, but ours is my favorite." : "Setiap kisah cinta itu indah, tetapi kisah kita adalah favoritku.")
  const galleryTitle = tc.gallery_title || t("secGallery", lang)
  const galleryIntro = (tc.gallery_intro || "").trim()
  const giftIntroTitle = tc.gift_intro_title || t("secGift", lang)
  const giftIntroDescription = tc.gift_intro_description || (lang === "en" ? "Your presence is the greatest gift. If you would like to send a token of love, the details are available below." : "Kehadiran Anda adalah hadiah terindah. Jika Anda ingin mengirimkan tanda kasih, detailnya tersedia di bawah ini.")
  const closingMessage = tc.closing_message || (lang === "en" ? "It is an honor and a joy for us if you would be pleased to attend and give your blessing on our wedding day." : "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Anda berkenan hadir dan memberikan restu pada hari pernikahan kami.")
  const openingTitle = profile.opening_title || (lang === "en" ? "Warmest Greetings" : "Salam Hangat")
  const openingDescription = profile.opening_description || (lang === "en" ? "With great joy and gratitude, we invite you to share in the beginning of our forever." : "Dengan penuh sukacita dan rasa syukur, kami mengundang Anda untuk berbagi di awal kisah selamanya kami.")
  // Backgrounds from cover_photos slots (like nihara-mist)
  const bgVerse = coverList[1] || gallery[0] || cover
  const bgEvents = coverList[2] || gallery[1] || bgVerse
  const bgDress = coverList[3] || gallery[2] || bgEvents
  const bgDesk = coverList[1] || gallery[0] || cover
  // "Finale" cover slot — used as the finale background when the video is off.
  const finalePhoto = coverList[4] || gallery[0] || cover
  const videoId = youtubeId(profile.video_url)
  const videoEmbed = normalizeVideoUrl(profile.video_url)
  const hasVideo = !!videoId && gates.video !== false && profile.video_section_visible !== false
  const hasGallery = gallery.length > 0 || hasVideo
  const stories = gates.story !== false && profile.story_visible !== false ? (profile.stories || []).filter((s) => s && (s.title || s.description || s.image_url)) : []
  const accounts = profile.gift_section_visible !== false ? (profile.gift_accounts || []).filter(Boolean) : []
  const giftAddress = profile.gift_section_visible !== false && gates.gift_address !== false ? (profile.gift_address || "") : ""
  const hasGift = profile.gift_section_visible !== false && (accounts.length > 0 || !!giftAddress)
  const wishesOn = profile.wish_section_visible !== false
  const honored = gates.inviting_families !== false && profile.inviting_families_visible !== false
    ? (profile.inviting_families || []).filter(Boolean)
    : []
  const guestName = profile.guest_name || t("honoredGuest", lang)
  const dateLong = longDate(profile.estimated_wedding_date, lang)
  const dateShort = shortDate(profile.estimated_wedding_date)
  const countdown = useCountdown(profile.estimated_wedding_date)
  const hasTrack = !!profile.track_url
  const groomPhoto = photoList(profile.groom_photo_url)[0]
  const bridePhoto = photoList(profile.bride_photo_url)[0]
  const coupleImages = [groomPhoto || bridePhoto || cover, bridePhoto || groomPhoto || cover]
  const galleryLoop = gallery.length > 1 ? [...gallery, ...gallery] : gallery
  const calUrl = calendarUrl(`${t("theWeddingOf", lang)} ${coupleLabel}`, profile.estimated_wedding_date, events[0]?.venue || events[0]?.address || "")
  const showGuestDock =
    opened &&
    lightbox === null &&
    !videoModal &&
    (!!profile.guest_id || (profile.guest_link_strict === false && !!profile.guest_slug)) &&
    !!profile.wedding_profile_id

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(""), 2500)
  }, [])

  // Preloader: hold for 4.5s, then fade out (reference minDuration).
  useEffect(() => {
    const min = window.setTimeout(() => setPreloadLeaving(true), 4500)
    const done = window.setTimeout(() => setPreloadDone(true), 5400)
    return () => { window.clearTimeout(min); window.clearTimeout(done) }
  }, [])

  // Lock page scroll like the reference (html/body.sandhya-active).
  useEffect(() => {
    const doc = rootRef.current?.ownerDocument || document
    doc.documentElement.classList.add("sandhya-active")
    doc.body.classList.add("sandhya-active")
    return () => {
      doc.documentElement.classList.remove("sandhya-active")
      doc.body.classList.remove("sandhya-active")
    }
  }, [])

  const lock = useCallback((ms: number) => {
    lockRef.current = true
    if (lockTimer.current) clearTimeout(lockTimer.current)
    lockTimer.current = setTimeout(() => { lockRef.current = false }, ms)
  }, [])

  const enterFinale = useCallback(() => {
    const el = finaleScrollRef.current
    if (el) {
      el.scrollTop = 0
      el.style.overflowY = "hidden"
      setTimeout(() => { el.style.overflowY = "auto" }, 750)
    }
  }, [])

  const leaveFinale = useCallback(() => {
    // BackgroundVideo handles pause via signal prop
  }, [])

  const go = useCallback((next: SceneName, forward: boolean) => {
    const current = sceneRef.current
    if (current === next) return
    setLeavingScene(current)
    setDirBack(!forward)
    // Backward into a multi-step scene lands on its last step (bride / last
    // event), forward lands on the first — matching the reference.
    setStep(forward ? 0 : stepsOf(next) - 1)
    setCoupleExit(null)
    setHintVisible(false)
    lock(2900)
    if (scenes.indexOf(next) === finaleIndex) {
      enterFinale()
    }
    if (scenes.indexOf(current) === finaleIndex) leaveFinale()
    setScene(next)
    window.setTimeout(() => setLeavingScene(null), 2900)
  }, [scenes, finaleIndex, stepsOf, enterFinale, leaveFinale, lock])

  const advance = useCallback(() => {
    if (!opened || lockRef.current) return
    const current = sceneRef.current
    const idx = scenes.indexOf(current)
    const max = stepsOf(current)
    if (step < max - 1) {
      if (current === "couple" && step === 0) setCoupleExit({ index: 0, dir: "fwd" })
      setStep((v) => v + 1); lock(900); return
    }
    if (idx < scenes.length - 1) go(scenes[idx + 1], true)
  }, [opened, scenes, step, stepsOf, go, lock])

  const retreat = useCallback(() => {
    if (!opened || lockRef.current) return
    const current = sceneRef.current
    const idx = scenes.indexOf(current)
    if (step > 0) {
      if (current === "couple" && step === 1) setCoupleExit({ index: 1, dir: "back" })
      setStep((v) => v - 1); lock(900); return
    }
    if (idx > 0) go(scenes[idx - 1], false)
  }, [opened, scenes, step, go, lock])

  // Deck interaction: wheel, touch, keyboard (reference behaviour).
  useEffect(() => {
    if (!opened) return
    const stage = rootRef.current?.querySelector(".sandhya-stage")
    if (!(stage instanceof HTMLElement)) return
    const isFinale = () => sceneRef.current === "finale"
    let startY: number | null = null
    let lastWheel = 0

    const onWheel = (e: WheelEvent) => {
      if (isFinale()) {
        if (e.deltaY < -30 && (finaleScrollRef.current?.scrollTop ?? 0) <= 0) retreat()
        return
      }
      if (e.cancelable) e.preventDefault()
      if (!opened) return
      const now = Date.now()
      if (now - lastWheel < 900 || Math.abs(e.deltaY) < 24) return
      lastWheel = now
      if (e.deltaY > 0) advance(); else retreat()
    }
    const onTouchStart = (e: TouchEvent) => { startY = e.touches[0]?.clientY ?? null }
    const onTouchMove = (e: TouchEvent) => {
      if (!isFinale() && e.cancelable) e.preventDefault()
    }
    const onTouchEnd = (e: TouchEvent) => {
      if (startY === null) return
      const endY = e.changedTouches[0]?.clientY ?? startY
      const dy = startY - endY
      startY = null
      if (isFinale()) {
        if (dy < -55 && (finaleScrollRef.current?.scrollTop ?? 0) <= 0) retreat()
        return
      }
      if (dy > 55) advance()
      else if (dy < -55) retreat()
    }
    const onKey = (e: KeyboardEvent) => {
      if (!opened) return
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return
      if (["ArrowDown", "PageDown", " "].includes(e.key)) { e.preventDefault(); advance() }
      else if (["ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); retreat() }
      else if (e.key === "Escape") setLightbox(null)
    }

    stage.addEventListener("wheel", onWheel, { passive: false })
    stage.addEventListener("touchstart", onTouchStart, { passive: true })
    stage.addEventListener("touchmove", onTouchMove, { passive: false })
    stage.addEventListener("touchend", onTouchEnd, { passive: true })
    window.addEventListener("keydown", onKey)
    return () => {
      stage.removeEventListener("wheel", onWheel)
      stage.removeEventListener("touchstart", onTouchStart)
      stage.removeEventListener("touchmove", onTouchMove)
      stage.removeEventListener("touchend", onTouchEnd)
      window.removeEventListener("keydown", onKey)
    }
  }, [opened, advance, retreat])

  // Finale reveal + video parallax (reference IntersectionObserver setup).
  useEffect(() => {
    if (!opened || scene !== "finale") return
    const scroller = finaleScrollRef.current
    if (!scroller) return
    const observers: IntersectionObserver[] = []
    scroller.classList.add("io-armed")
    const bind = (cls: string, selector: string, rootMargin: string) => {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add(cls)
          else if (entry.boundingClientRect.top > (entry.rootBounds?.top ?? 0)) entry.target.classList.remove(cls)
        })
      }, { root: scroller, rootMargin, threshold: 0 })
      scroller.querySelectorAll(selector).forEach((el) => io.observe(el))
      observers.push(io)
    }
    bind("io-in", "[data-io]", "-25% 0px -25% 0px")
    bind("is-in", ".chapter, .mist-tile", "0px 0px -22% 0px")

    const onScroll = () => {
      const y = scroller.scrollTop
      const media = finaleMediaRef.current
      if (media) {
        const ty = Math.min(0.06 * y, 36)
        media.style.transform = `translateY(${ty}px) scale(${(1.04 + Math.min(y / 5000, 0.06)).toFixed(3)})`
      }
    }
    scroller.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      observers.forEach((o) => o.disconnect())
      scroller.classList.remove("io-armed")
      scroller.removeEventListener("scroll", onScroll)
    }
  }, [opened, scene])

  // Load the YouTube IFrame API once (shared by BackgroundVideo's play nudge
  // and the video modal's caption removal). Never clobber window.YT — the modal
  // needs the real YT.Player.
  useEffect(() => {
    if (typeof window === "undefined") return
    if ((window as any).YT?.Player) return
    const prev = (window as any).onYouTubeIframeAPIReady
    ;(window as any).onYouTubeIframeAPIReady = () => {
      if (typeof prev === "function") prev()
      window.dispatchEvent(new Event("YouTubeIframeAPIReady"))
    }
    if (!document.getElementById("yt-iframe-api")) {
      const script = document.createElement("script")
      script.id = "yt-iframe-api"
      script.src = "https://www.youtube.com/iframe_api"
      script.async = true
      document.body.appendChild(script)
    }
  }, [])

  const openInvitation = useCallback(() => {
    setOpened(true)
    setStep(0)
    go(scenes[1] || "verse", true)
    window.setTimeout(() => setHintVisible(true), 2000)
    window.setTimeout(() => setHintVisible(false), 11000)
    if (hasTrack && profile.auto_play !== false) {
      setPlaying(false)
      window.setTimeout(() => {
        const el = audioRef.current
        if (!el) return
        el.play().then(() => setPlaying(true), () => setPlaying(false))
      }, 80)
    }
  }, [go, scenes, hasTrack, profile.auto_play])

  const toggleMusic = useCallback(() => {
    const el = audioRef.current
    if (!el) return
    if (el.paused) { el.play().then(() => setPlaying(true), () => undefined) }
    else { el.pause(); setPlaying(false) }
  }, [])

  const copy = useCallback(async (text: string) => {
    try { await navigator.clipboard.writeText(text); showToast(t("copiedToClipboard", lang)) }
    catch { showToast(t("failedToCopy", lang)) }
  }, [showToast])

  const isActive = (name: SceneName) => scene === name
  const isLeaving = (name: SceneName) => leavingScene === name
  const sceneClass = (name: SceneName) => {
    const cls = ["scene", `scene--${name}`]
    if (isActive(name)) cls.push("is-active")
    if (isLeaving(name)) cls.push("is-leaving")
    if (dirBack && (isActive(name) || isLeaving(name))) cls.push("dir-back")
    if (name === "cover" && preloadDone) cls.push("is-ready")
    return cls.join(" ")
  }
  const stageClass = [
    "sandhya-stage",
    scene === "events" && !dirBack ? "stage--punch" : "",
    scene === "events" && leavingScene ? "stage--punch-enter" : "",
    scene === "couple" && !dirBack ? "stage--verse-out" : "",
    leavingScene ? "stage--transit" : "",
  ].filter(Boolean).join(" ")

  const A = ASSETS.galeriEnvelope.aksaraaLogo
  const waHref = `https://wa.me/${brandWhatsapp(profile)}?text=${encodeURIComponent(`Halo ${profile.brand?.name || "Aksaraa Wedding"}, saya tertarik membuat undangan digital`)}`

  return (
    <div ref={rootRef} className="sandhya-root" style={{ "--warm": themeValue, background: "transparent" } as React.CSSProperties}>
      {hasTrack && (
        <audio ref={audioRef} loop preload="metadata" data-warm-audio="">
          <source src={profile.track_url} type="audio/mpeg" />
        </audio>
      )}

      {hasVideo && videoEmbed && opened && (
        createPortal(
          <BackgroundVideo embed={videoEmbed} poster={cover} signal={scene === "finale" ? 1 : 0} clean />,
          document.body
        )
      )}

      {!preloadDone && (
        <div
          className={`tpl-preload-root${preloadLeaving ? " is-leaving" : ""}`}
          role="status"
          aria-live="polite"
          aria-label={lang === "en" ? "Loading invitation" : "Memuat undangan"}
          style={{ "--tpl-preload-font-display": "var(--sandhya-font-heading)", "--tpl-preload-accent": "var(--warm)" } as React.CSSProperties}
        >
          <div className="tpl-preload-vignette" aria-hidden="true" />
          <div className="tpl-preload-stage">
            <p className="tpl-preload-eyebrow">{t("theWeddingOf", lang)}</p>
            <p className="tpl-preload-names" style={{ "--names-len": Math.max(8, groomShort.length + brideShort.length + 3) } as React.CSSProperties}>
              <em>{groomShort}</em>
              <span className="tpl-preload-names__amp" aria-hidden="true">&</span>
              <em>{brideShort}</em>
            </p>
            <div className="tpl-preload-monogram-mask" aria-hidden="true">
              <span className={`tpl-preload-monogram${monogramClass}`}>
                {initialsList.map((char, index) => (
                  <em key={index} className="tpl-preload-monogram__letter">{char}</em>
                ))}
              </span>
            </div>
          </div>
          <div className="tpl-preload-brand">
            <img src={profile.brand ? (profile.brand.logo_url || "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1' height='1'/%3E") : A} alt={profile.brand?.name || "Aksaraa Wedding"} className="tpl-preload-brand__logo" />
          </div>
        </div>
      )}

      <aside className="deskcover" aria-hidden="true">
        <div className="deskcover__bg">{bgDesk && <img src={bgDesk} alt="" decoding="async" />}</div>
        <div className="deskcover__veil" />
        <div className="deskcover__names">
          <p className="label">{t("theWeddingOf", lang)}</p>
          <h2 className="deskcover-sig">{coupleLabel}</h2>
        </div>
      </aside>

      <div className={stageClass} aria-live="polite">
        {/* COVER */}
        <section className={sceneClass("cover")} style={{ "--focus-x": profile.template_demo ? "58%" : "50%", "--focus-y": "34%" } as React.CSSProperties}>
          <div className="scene__bg"><div className="scene__zoom">{cover && <img src={cover} alt="" decoding="async" />}</div></div>
          <div className="scene__veil" />
          <div className="scene__content cover">
            <header className="cover__top">
              <p className="label reveal" style={{ "--d": ".2s" } as React.CSSProperties}>{t("theWeddingOf", lang)}</p>
              <h1 className="cover__names display reveal" style={{ "--d": ".45s" } as React.CSSProperties}>
                {groomShort && <span className="cover__names__row">{groomShort}</span>}
                {groomShort && brideShort && <em className="cover__names__amp" aria-hidden="true">&amp;</em>}
                {brideShort && <span className="cover__names__row">{brideShort}</span>}
              </h1>
              {dateLong && <p className="meta cover__date reveal" style={{ "--d": ".7s" } as React.CSSProperties}>{dateLong}</p>}
            </header>
            <footer className="cover__bottom">
              <div className="cover__guest reveal" style={{ "--d": "1s" } as React.CSSProperties}>
                <p className="label cover__greeting">{lang === "en" ? "Dear," : "Kepada Yth.,"}</p>
                <p className="cover__guest-name">{guestName}</p>
                <p className="cover__apology">{coverApology}</p>
              </div>
              <button type="button" className="btn-open reveal" style={{ "--d": "1.25s" } as React.CSSProperties} onClick={openInvitation}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                  <rect x="2.5" y="5.5" width="19" height="13" rx="1.5" />
                  <path d="M3 6.5l9 7 9-7" />
                </svg>
                <span>{t("openInvitation", lang)}</span>
              </button>
            </footer>
          </div>
        </section>

        {/* VERSE */}
        <section className={sceneClass("verse")} style={{ "--focus-x": "50%", "--focus-y": "30%" } as React.CSSProperties} aria-hidden={!isActive("verse")}>
          <div className="scene__bg"><div className="scene__zoom">{bgVerse && <img src={bgVerse} alt="" decoding="async" />}</div></div>
          <div className="scene__veil scene__veil--deep" />
          <div className="scene__content verse">
            {profile.display_name && (
              <p className="verse__hashtag hand reveal" style={{ "--d": ".3s" } as React.CSSProperties}>{profile.display_name}</p>
            )}
            {profile.quote_text && (
              <blockquote className="verse__text serif-i reveal" style={{ "--d": ".6s" } as React.CSSProperties}>{profile.quote_text}</blockquote>
            )}
            {profile.quote_source && (
              <p className="label verse__attr reveal" style={{ "--d": ".9s" } as React.CSSProperties}>{profile.quote_source}</p>
            )}
          </div>
        </section>

        {/* COUPLE */}
        <section
          className={sceneClass("couple")}
          data-step={isActive("couple") ? step : 0}
          style={{ "--focus-x": "50%", "--focus-y": "100%" } as React.CSSProperties}
          aria-hidden={!isActive("couple")}
        >
          <div className="scene__bg">
            <div className="scene__zoom">
              {coupleImages.map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt=""
                  decoding="async"
                  className={`couple-photo${(isActive("couple") ? step : 0) === i ? " is-front" : ""}${coupleExit?.index === i ? ` is-exit is-exit--${coupleExit.dir}` : ""}`}
                  style={{ objectPosition: "center 24%" }}
                />
              ))}
            </div>
          </div>
          <div className="scene__veil scene__veil--couple" />
          <div className="scene__content couple">
            <article className={`couple-card${isActive("couple") && step === 0 ? " is-current" : ""}`}>
              <h2>{groomShort}</h2>
              {groomFull && groomFull !== groomShort && <p className="couple-card__full">{groomFull}</p>}
              {profile.groom_parents && <p className="couple-card__parents serif">{profile.groom_parents}</p>}
              {profile.groom_instagram && (
                <a className="btn-ig" href={`https://instagram.com/${profile.groom_instagram.replace(/^@/, "")}`} target="_blank" rel="noopener noreferrer">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
                  </svg>
                  <span>{profile.groom_instagram.replace(/^@/, "")}</span>
                </a>
              )}
            </article>
            <article className={`couple-card${isActive("couple") && step === 1 ? " is-current" : ""}`}>
              <h2>{brideShort}</h2>
              {brideFull && brideFull !== brideShort && <p className="couple-card__full">{brideFull}</p>}
              {profile.bride_parents && <p className="couple-card__parents serif">{profile.bride_parents}</p>}
              {profile.bride_instagram && (
                <a className="btn-ig" href={`https://instagram.com/${profile.bride_instagram.replace(/^@/, "")}`} target="_blank" rel="noopener noreferrer">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
                  </svg>
                  <span>{profile.bride_instagram.replace(/^@/, "")}</span>
                </a>
              )}
            </article>
          </div>
        </section>

        {/* EVENTS */}
        <section
          className={sceneClass("events")}
          data-step={isActive("events") ? step : 0}
          style={{ "--focus-x": "64%", "--focus-y": "40%" } as React.CSSProperties}
          aria-hidden={!isActive("events")}
        >
          <div className="scene__bg"><div className="scene__zoom">{bgEvents && <img src={bgEvents} alt="" decoding="async" />}</div></div>
          <div className="scene__veil scene__veil--events" />
          <div className="scene__content events">
            <div className="events__deck">
              {events.map((s, i) => (
                <article key={i} className={`event-card event-card--pos${i % 3}${isActive("events") && step === i ? " is-current" : ""}`}>
                  <h3 className="event-card__title">{s.name}</h3>
                  <p className="event-card__line">{longDate(s.date || profile.estimated_wedding_date, lang)}</p>
                  {s.time && <p className="event-card__line event-card__line--dim">{s.time}</p>}
                  {s.venue && <p className="event-card__venue serif-i">{s.venue}</p>}
                  {s.address && <p className="event-card__addr">{s.address}</p>}
                  {s.maps_url && (
                    <a className="btn-map" href={s.maps_url} target="_blank" rel="noopener noreferrer">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                        <path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z" />
                        <circle cx="12" cy="10" r="2.5" />
                      </svg>
                      <span>{t("viewLocation", lang).toUpperCase()}</span>
                    </a>
                  )}
                </article>
              ))}
              {hasLivestream && (
                <article className={`event-card event-card--pos${events.length % 3}${isActive("events") && step === events.length ? " is-current" : ""}`}>
                  <h3 className="event-card__title">{t("secLivestream", lang)}</h3>
                  <p className="event-card__venue serif-i">{lang === "en" ? "Join us virtually as we exchange our vows, for beloved family and friends who cannot be with us in person." : "Bergabunglah secara virtual saat kami mengucapkan janji suci, bagi keluarga dan sahabat yang belum dapat hadir."}</p>
                  <a className="btn-map" href={livestream.url} target="_blank" rel="noopener noreferrer">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                      <rect x="2.5" y="5.5" width="19" height="13" rx="3.5" />
                      <path d="M10 9.2l5 2.8-5 2.8z" fill="currentColor" stroke="none" />
                    </svg>
                    <span>{t("watchLivestream", lang)}</span>
                  </a>
                </article>
              )}
            </div>
          </div>
        </section>

        {/* DRESS CODE */}
        {hasDresscode && (
          <section className={sceneClass("dresscode")} style={{ "--focus-x": "50%", "--focus-y": "36%" } as React.CSSProperties} aria-hidden={!isActive("dresscode")}>
            <div className="scene__bg"><div className="scene__zoom">{bgDress && <img src={bgDress} alt="" decoding="async" />}</div></div>
            <div className="scene__veil scene__veil--top" />
            <div className="scene__content dresscode">
              <h3 className="dresscode__title reveal" style={{ "--d": ".45s" } as React.CSSProperties}>{tc.dresscode_title || t("secDresscode", lang)}</h3>
              {dressDescription && (
                <p className="dresscode__desc serif-i reveal" style={{ "--d": ".65s" } as React.CSSProperties}>{dressDescription}</p>
              )}
              {(dresscode?.colors?.length ?? 0) > 0 && (
                <div className="dresscode__swatches reveal" style={{ "--d": ".85s" } as React.CSSProperties}>
                  {dresscode!.colors!.map((c, i) => (
                    <span key={i} className="dresscode__swatch">
                      <i style={{ "--c": c.hex || "#ccc" } as React.CSSProperties} title={c.name || c.hex} />
                    </span>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* FINALE */}
        <section className={sceneClass("finale")} aria-hidden={!isActive("finale")}>
          <div className="finale__bg">
            <div className="finale__media" ref={finaleMediaRef}>
              {!hasVideo && finalePhoto && <img src={finalePhoto} alt="" decoding="async" />}
            </div>
          </div>
          <div className="scene__veil scene__veil--deep" />
          <div className="finale__scroll" id="sandhyaFinaleScroll" ref={finaleScrollRef}>
            <div className="finale__hero">
              <h2 className="display finale__std reveal">{tc.countdown_title || t("secCountdown", lang)}</h2>
              <div className="countdown reveal">
                <div className="countdown__cell"><b>{countdown?.d ?? "00"}</b><span>{tc.countdown_days || t("days", lang)}</span></div>
                <i />
                <div className="countdown__cell"><b>{countdown?.h ?? "00"}</b><span>{tc.countdown_hours || t("hours", lang)}</span></div>
                <i />
                <div className="countdown__cell"><b>{countdown?.m ?? "00"}</b><span>{tc.countdown_minutes || t("minutes", lang)}</span></div>
                <i />
                <div className="countdown__cell"><b>{countdown?.s ?? "00"}</b><span>{tc.countdown_seconds || t("seconds", lang)}</span></div>
              </div>
              {calUrl && (
                <a className="btn-open finale__cal reveal" href={calUrl} target="_blank" rel="noopener noreferrer">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                    <rect x="3" y="4.5" width="18" height="16" rx="2" />
                    <path d="M3 9h18M8 2.5v4M16 2.5v4" />
                  </svg>
                  <span>{(tc.save_date_label || t("saveTheDate", lang)).toUpperCase()}</span>
                </a>
              )}
            </div>
            <div className="sheet">
              <section className="sheet__section sheet__section--opening" data-io>
                <h3 className="opening__title">{openingTitle}</h3>
                <p className="opening__text serif-i">{openingDescription}</p>
                <svg className="opening__rings" viewBox="0 0 200 150" fill="none" aria-hidden="true" focusable="false">
                  <defs>
                    <radialGradient id="sd-gold" cx="0.36" cy="0.26" r="0.86">
                      <stop offset="0" stopColor="#fff7d8" />
                      <stop offset="0.18" stopColor="#f6dd9c" />
                      <stop offset="0.38" stopColor="#dcb25a" />
                      <stop offset="0.58" stopColor="#b0832e" />
                      <stop offset="0.78" stopColor="#7d5a17" />
                      <stop offset="0.92" stopColor="#c79a3f" />
                      <stop offset="1" stopColor="#6a4a12" />
                    </radialGradient>
                    <linearGradient id="sd-dia" x1="0" y1="0" x2="0.6" y2="1">
                      <stop offset="0" stopColor="#ffffff" />
                      <stop offset="0.4" stopColor="#fdf4dc" />
                      <stop offset="0.75" stopColor="#e9d3a2" />
                      <stop offset="1" stopColor="#c6a768" />
                    </linearGradient>
                    <filter id="sd-sh" x="-50%" y="-50%" width="200%" height="200%">
                      <feDropShadow dx="0" dy="2.6" stdDeviation="2.2" floodColor="#2b1f0c" floodOpacity="0.38" />
                    </filter>
                    <filter id="sd-soft" x="-60%" y="-60%" width="220%" height="220%">
                      <feGaussianBlur stdDeviation="0.45" />
                    </filter>
                    <filter id="sd-blur" x="-60%" y="-60%" width="220%" height="220%">
                      <feGaussianBlur stdDeviation="3" />
                    </filter>
                  </defs>
                  <ellipse cx="100" cy="130" rx="44" ry="5.5" fill="#2b1f0c" opacity="0.22" filter="url(#sd-blur)" />
                  <g filter="url(#sd-sh)">
                    <circle cx="112" cy="82" r="38" stroke="url(#sd-gold)" strokeWidth="8.2" />
                    <circle cx="112" cy="82" r="42.1" stroke="#2b1f0c" strokeWidth="0.8" opacity="0.16" />
                    <circle cx="112" cy="82" r="33.9" stroke="#2b1f0c" strokeWidth="0.8" opacity="0.14" />
                    <circle cx="112" cy="82" r="34.8" stroke="#ffffff" strokeWidth="0.8" opacity="0.28" />
                    <circle cx="88" cy="82" r="38" stroke="url(#sd-gold)" strokeWidth="8.2" />
                    <circle cx="88" cy="82" r="42.1" stroke="#2b1f0c" strokeWidth="0.8" opacity="0.16" />
                    <circle cx="88" cy="82" r="33.9" stroke="#2b1f0c" strokeWidth="0.8" opacity="0.14" />
                    <circle cx="88" cy="82" r="34.8" stroke="#ffffff" strokeWidth="0.8" opacity="0.28" />
                    <path d="M 76.28 69.08 A 38 38 0 0 1 105.16 44.76" stroke="#fff8dd" strokeWidth="2.4" strokeLinecap="round" opacity="0.75" filter="url(#sd-soft)" />
                    <path d="M 131.76 113.92 A 38 38 0 0 1 146.96 94.92" stroke="#fff8dd" strokeWidth="1.1" strokeLinecap="round" opacity="0.35" />
                    <path d="M 52.28 69.08 A 38 38 0 0 1 81.16 44.76" stroke="#fff8dd" strokeWidth="2.4" strokeLinecap="round" opacity="0.75" filter="url(#sd-soft)" />
                    <path d="M 107.76 113.92 A 38 38 0 0 1 122.96 94.92" stroke="#fff8dd" strokeWidth="1.1" strokeLinecap="round" opacity="0.35" />
                    <path d="M 108.5 118.4 A 38 38 0 0 1 92.5 113.2" stroke="url(#sd-gold)" strokeWidth="8.2" strokeLinecap="butt" />
                    <g fill="#fff3cf" opacity="0.9">
                      <circle cx="62" cy="104" r="1.4" />
                      <circle cx="72" cy="113" r="1.4" />
                      <circle cx="138" cy="104" r="1.4" />
                      <circle cx="128" cy="113" r="1.4" />
                    </g>
                    <path d="M 79 12 L 97 12 L 102 22 L 74 22 Z" fill="url(#sd-dia)" stroke="#9fb3c0" strokeWidth="0.6" />
                    <path d="M 74 22 L 88 35 L 102 22 Z" fill="url(#sd-dia)" stroke="#9fb3c0" strokeWidth="0.6" />
                    <path d="M 79 12 L 88 22 L 97 12 M 88 12 L 88 35 M 74 22 L 88 22 M 102 22 L 88 22" stroke="#ffffff" strokeWidth="0.55" opacity="0.9" />
                    <path d="M 82 15 L 88 13 L 94 15" stroke="#ffffff" strokeWidth="1" opacity="0.95" />
                    <path d="M 75 23 L 80 46 M 101 23 L 96 46" stroke="url(#sd-gold)" strokeWidth="2.3" strokeLinecap="round" />
                    <path d="M 81 45 Q 88 41 95 45" stroke="url(#sd-gold)" strokeWidth="2.1" />
                  </g>
                  <path d="M 58 7 l 2.24 4.76 4.76 2.24 -4.76 2.24 -2.24 4.76 -2.24 -4.76 -4.76 -2.24 4.76 -2.24 Z" fill="#ffffff" opacity="0.95" />
                  <path d="M 122 17 l 1.6 3.4 3.4 1.6 -3.4 1.6 -1.6 3.4 -1.6 -3.4 -3.4 -1.6 3.4 -1.6 Z" fill="#ffffff" opacity="0.75" />
                </svg>
              </section>

              {stories.length > 0 && (
                <section className="sheet__section sheet__section--story" data-io>
                  <h3 className="display story__heading">{tc.love_story_title || t("secStory", lang)}</h3>
                  <div className="chapters">
                    {stories.map((s, i) => (
                      <article key={i} className={`chapter${i % 2 === 1 ? " chapter--alt" : ""}`}>
                        {s.image_url && (
                          <figure className="chapter__photo">
                            <img src={s.image_url} alt="" loading="lazy" />
                          </figure>
                        )}
                        <div className="chapter__plate">
                          <h4 className="serif chapter__title">{s.title}</h4>
                          <p className="chapter__text serif-i">{s.description}</p>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )}

              {hasGallery && (
                <section className="sheet__section sheet__section--gallery" data-io>
                  <h3 className="display gallery__title">{galleryTitle}</h3>
                  {galleryIntro && <p className="gallery__intro serif-i">{galleryIntro}</p>}
                  {gallery.length > 0 && (
                    <div className="car-row">
                      <div className="car-track" style={{ "--dur": `${Math.max(36, gallery.length * 8)}s` } as React.CSSProperties}>
                        {galleryLoop.map((url, i) => (
                          <figure key={`a-${i}`} className="car-tile">
                            <button type="button" aria-label={tf("viewPhoto", lang, { n: (i % gallery.length) + 1 })} onClick={() => setLightbox(i % gallery.length)}>
                              <img src={url} alt="" loading="lazy" />
                            </button>
                          </figure>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="gallery__quote-wrap">
                    <p className="gallery__quote serif-i">{galleryQuote}</p>
                    <p className="gallery__quote-sign hand">{coupleLabel}</p>
                  </div>
                  {gallery.length > 2 && (
                    <div className="car-row car-row--rev">
                      <div className="car-track" style={{ "--dur": `${Math.max(40, gallery.length * 9)}s` } as React.CSSProperties}>
                        {[...gallery].reverse().concat([...gallery].reverse()).map((url, i) => (
                          <figure key={`b-${i}`} className="car-tile">
                            <button type="button" aria-label={tf("viewPhoto", lang, { n: gallery.length - (i % gallery.length) })} onClick={() => setLightbox((gallery.length - 1 - (i % gallery.length) + gallery.length) % gallery.length)}>
                              <img src={url} alt="" loading="lazy" />
                            </button>
                          </figure>
                        ))}
                      </div>
                    </div>
                  )}
                  {hasVideo && (
                    <div className="sandhya-video">
                      <AutoplayYouTube
                        videoId={videoId}
                        title={lang === "en" ? "Our wedding film" : "Film pernikahan kami"}
                        signal={scene === "finale" ? 1 : 0}
                      />
                      <button
                        type="button"
                        className="sandhya-video__hit"
                        onClick={() => setVideoModal(true)}
                        aria-label={lang === "en" ? "Play our wedding film" : "Putar film pernikahan kami"}
                      />
                    </div>
                  )}
                </section>
              )}

              {hasGift && (
                <section className="sheet__section sheet__section--gift" data-io>
                  <h3 className="display story__heading">{giftIntroTitle}</h3>
                  <p className="gift__intro serif-i">{giftIntroDescription}</p>
                  {!giftOpen ? (
                    <button type="button" className="btn-open gift__open" onClick={() => setGiftOpen(true)}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                      <span>{t("openEnvelope", lang)}</span>
                    </button>
                  ) : (
                    <div className="tpl-gift">
                      {accounts.map((a, i) => (
                        <div key={i} className="tpl-gift__account">
                          <p className="tpl-gift__heading">{a.provider_name}</p>
                          <p className="tpl-gift__account-number">{a.account_number}</p>
                          <p className="tpl-gift__account-name">{a.account_name}</p>
                          <button type="button" className="tpl-gift__copy-btn" onClick={() => copy(a.account_number || "")}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <rect x="9" y="9" width="13" height="13" rx="2" />
                              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                            </svg>
                            <span>{t("copy", lang)}</span>
                          </button>
                        </div>
                      ))}
                      {giftAddress && (
                        <div className="tpl-gift__address">
                          <p className="tpl-gift__address-label">{t("sendGift", lang)}</p>
                          <p className="tpl-gift__address-text">{giftAddress}</p>
                          {profile.gift_address_name && <p className="tpl-gift__account-name">{profile.gift_address_name}</p>}
                        </div>
                      )}
                      <button type="button" className="tpl-gift__close" onClick={() => setGiftOpen(false)}>
                        <span className="material-symbols-outlined">close</span>
                      </button>
                    </div>
                  )}
                </section>
              )}

              {honored.length > 0 && (
                <section className="sheet__section sheet__section--honored" data-io>
                  <h3 className="display story__heading">{tc.inviting_title || t("secInviting", lang)}</h3>
                  <div className="honored__grid">
                    <div className="honored__col">
                      <ul className="honored__names">
                        {honored.map((h, i) => (
                          <li key={i} className="honored__name serif">{h}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </section>
              )}

              {wishesOn && (
                <Wishes
                  guestId={profile.guest_id}
                  coupleName={coupleLabel}
                  weddingProfileId={profile.wedding_profile_id!}
                  guestName={guestName}
                  guestLinkStrict={profile.guest_link_strict}
                  language={profile.language}
                  title={tc.wishes_title || t("secWishes", lang)}
                  intro={tc.wishes_intro || (lang === "en" ? `Leave a message of love and a prayer for ${coupleLabel || "the couple"}.` : `Tinggalkan pesan cinta dan doa untuk ${coupleLabel || "kedua mempelai"}.`)}
                />
              )}

              <section className="sheet__section sheet__closing" data-io>
                <div className="closing-portrait">
                  <figure className="gilded">
                    <img src={cover || groomPhoto || bridePhoto || bgDesk} alt={coupleLabel} loading="lazy" />
                  </figure>
                  <img className="closing-flower closing-flower--left" src="/templates/sandhya/flower-1.webp" alt="" aria-hidden="true" />
                  <img className="closing-flower closing-flower--right" src="/templates/sandhya/flower-2.webp" alt="" aria-hidden="true" />
                  <p className="closing-names">{coupleLabel}</p>
                </div>
                <p className="serif-i sheet__pray">{closingMessage}</p>
                {profile.display_name && <p className="hand sheet__tag">{profile.display_name}</p>}
              </section>

<footer className="sheet__footer" data-io>
                <footer className="tpl-footer">
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={lang === "en" ? `Contact ${profile.brand?.name || "Aksaraa Wedding"} via WhatsApp` : `Hubungi ${profile.brand?.name || "Aksaraa Wedding"} via WhatsApp`}
                    className="tpl-footer__link"
                  >
                    <BrandFooterMark
                      profile={profile}
                      fallbackLogo={A}
                      badgeClassName="tpl-footer__badge"
                      logoClassName="tpl-footer__logo"
                      ctaClassName="tpl-footer__cta"
                    >
                      {profile.brand ? `Wedding by ${profile.brand.name}` : "Wedding by Aksaraa"}
                    </BrandFooterMark>
                  </a>
                  <p className="tpl-footer__text">© {new Date().getFullYear()} {coupleLabel}. All rights reserved.</p>
                </footer>
              </footer>
            </div>
          </div>
        </section>
      </div>

      <div className="grain" aria-hidden="true" />

      <div className={`hint${opened && hintVisible && scene !== "finale" ? " is-show" : ""}`} aria-hidden="true">
        <span className="hint__line" />
        <p className="label label--dim">{lang === "en" ? "Swipe up" : "Geser ke atas"}</p>
      </div>

      {hasTrack && (
        <button
          type="button"
          className={`tpl-music-btn${opened ? " visible" : ""}${playing ? "" : " paused"}`}
          aria-label={t("playPauseMusic", lang)}
          onClick={toggleMusic}
        >
          <span className="tpl-vinyl">
            <span className="tpl-vinyl-groove tpl-vinyl-groove-1" />
            <span className="tpl-vinyl-groove tpl-vinyl-groove-2" />
            <span className="tpl-vinyl-label" />
            <span className="tpl-vinyl-hole" />
          </span>
          <span className="tpl-tonearm">
            <span className="tpl-tonearm-pivot" />
            <span className="tpl-tonearm-arm" />
            <span className="tpl-tonearm-head" />
          </span>
        </button>
      )}

      <div className={`sandhya-toast${toast ? " show" : ""}`}>{toast}</div>

      {lightbox !== null && gallery[lightbox] && (
        <div className="fixed inset-0 z-[10000] flex cursor-pointer items-center justify-center bg-black/90 p-4" onClick={() => setLightbox(null)}>
          <div className="absolute left-1/2 top-4 z-10 -translate-x-1/2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium tabular-nums text-white" onClick={(e) => e.stopPropagation()}>
            {lightbox + 1} / {gallery.length}
          </div>
          <button type="button" className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20" onClick={(e) => { e.stopPropagation(); setLightbox(null) }} aria-label={t("close", lang)}>✕</button>
          {gallery.length > 1 && (
            <button type="button" className="absolute left-4 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20" onClick={(e) => { e.stopPropagation(); setLightbox((lightbox - 1 + gallery.length) % gallery.length) }} aria-label={t("prevPhoto", lang)}>‹</button>
          )}
          <img src={gallery[lightbox]} alt="" draggable="false" className="max-h-[90vh] max-w-[95vw] select-none rounded-md object-contain" onClick={(e) => e.stopPropagation()} />
          {gallery.length > 1 && (
            <button type="button" className="absolute right-4 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20" onClick={(e) => { e.stopPropagation(); setLightbox((lightbox + 1) % gallery.length) }} aria-label={t("nextPhoto", lang)}>›</button>
          )}
        </div>
      )}

      {videoModal && videoId && createPortal(
        <div
          className="fixed inset-0 z-[10000] flex items-center justify-center"
          style={{ background: "rgba(0,0,0,0.92)", backdropFilter: "blur(4px)", WebkitBackdropFilter: "blur(4px)", padding: "clamp(12px, 4vw, 48px)" }}
          onClick={() => setVideoModal(false)}
          role="dialog"
          aria-modal="true"
          aria-label={lang === "en" ? "Our wedding film" : "Film pernikahan kami"}
        >
          <button
            type="button"
            className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/50 text-[26px] leading-none text-white"
            onClick={() => setVideoModal(false)}
            aria-label="Close"
          >×</button>
          <div className="relative aspect-video w-full max-w-[1100px] overflow-hidden rounded-lg" style={{ maxHeight: "85vh" }} onClick={(e) => e.stopPropagation()}>
            <VideoModalPlayer videoId={videoId} />
          </div>
        </div>,
        document.body
      )}

      {showGuestDock && (
        <InvitationOverlay
          guestId={profile.guest_id}
          guestSlug={profile.guest_slug}
          allowFlexibleRsvp={profile.guest_link_strict === false}
          guestName={guestName}
          coupleName={coupleLabel}
          weddingProfileId={profile.wedding_profile_id!}
          guestQrUrl={profile.guest_qr_url}
          guestTableNumber={profile.guest_table_number}
          guestRsvpStatus={profile.guest_rsvp_status}
          guestRsvpMessage={profile.guest_rsvp_message || undefined}
          rsvpMaxPax={profile.rsvp_max_pax ?? 2}
          qrEnabled={profile.feature_gates?.qr_code_book === true}
          anchor="bottom"
          bottom={80}
          language={lang}
        />
      )}
    </div>
  )
}
