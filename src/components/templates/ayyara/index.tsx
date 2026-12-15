"use client"

import BrandFooterMark from "@/components/templates/shared/BrandFooterMark"
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react"
import type { TemplateProps } from "@/types/template"
import { copyPlainText } from "@/lib/clipboard"
import { resolveCoupleName } from "@/lib/coupleName"
import { normalizeLanguage, t } from "@/lib/i18n"
import InvitationOverlay from "@/components/InvitationOverlay"
import AutoplayYouTube from "../shared/AutoplayYouTube"
import {
  bridePhoto as bridePhotoOf,
  countdownTarget,
  coverPhoto,
  flattenPhotos,
  gcalLink,
  groomPhoto as groomPhotoOf,
  videoSource,
} from "../shared/lib"
import Wishes from "./Wishes"
import "./ayyara.css"

const GUEST_FALLBACK_ID = "Tamu Undangan"
const GUEST_FALLBACK_EN = "Guest"

const ID_DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"]
const EN_DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
const ID_MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"]
const EN_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]

const pad2 = (n: number) => String(n).padStart(2, "0")

function ordinal(n: number): string {
  const mod100 = n % 100
  if (mod100 >= 11 && mod100 <= 13) return "th"
  const mod10 = n % 10
  if (mod10 === 1) return "st"
  if (mod10 === 2) return "nd"
  if (mod10 === 3) return "rd"
  return "th"
}

function parseDate(value?: string | null): Date | null {
  const raw = String(value || "").trim()
  if (!raw) return null
  const m = raw.match(/^(\d{4})-(\d{2})-(\d{2})/)
  const d = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(raw)
  return isNaN(d.getTime()) ? null : d
}

function fullDate(value: string | null | undefined, lang: "id" | "en"): string {
  const d = parseDate(value)
  if (!d) return ""
  if (lang === "en") {
    return `${EN_DAYS[d.getDay()]}, ${EN_MONTHS[d.getMonth()]} ${d.getDate()}${ordinal(d.getDate())} ${d.getFullYear()}`
  }
  return `${ID_DAYS[d.getDay()]}, ${d.getDate()} ${ID_MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

function shortDate(value: string | null | undefined, lang: "id" | "en"): string {
  const d = parseDate(value)
  if (!d) return ""
  if (lang === "en") {
    return `${EN_MONTHS[d.getMonth()]} ${d.getDate()}${ordinal(d.getDate())}, ${d.getFullYear()}`
  }
  return `${d.getDate()} ${ID_MONTHS[d.getMonth()]} ${d.getFullYear()}`
}


function nameScale(name: string): number {
  const length = name.replace(/\s+/g, " ").trim().length
  if (length <= 16) return 1
  if (length <= 24) return 0.86
  if (length <= 32) return 0.72
  if (length <= 42) return 0.6
  return 0.5
}

function parentsLine(parents: string | undefined, relationKey: "sonOf" | "daughterOf", lang: "id" | "en"): string {
  const raw = (parents || "").trim()
  if (!raw) return ""
  // Couples sometimes type the whole sentence ("Putri dari Bapak …"). Do not
  // prepend a second relationship prefix in that case.
  if (/^(putra|putri|anak|son|daughter|child|first|second|third|ke-?\d+)\b/i.test(raw)) return raw
  return `${t(relationKey, lang)} ${raw}`
}

function dayName(value: string | null | undefined, lang: "id" | "en"): string {
  const d = parseDate(value)
  if (!d) return ""
  return lang === "en" ? `${EN_DAYS[d.getDay()]},` : `${ID_DAYS[d.getDay()]},`
}

function eventOrnament(name: string | undefined, index: number): string {
  const label = (name || "").toLowerCase()
  // The reference only has two ornaments. A ceremony keeps the rings; every
  // reception/other event keeps the glass. With more than two sessions the
  // extra events reuse the glass rather than inventing a third icon.
  if (/(akad|matrimony|ceremony|pemberkatan|ijab|sakramen|holy|nikah)/i.test(label)) {
    return "/templates/ayyara/event-rings.svg"
  }
  if (/(resepsi|reception|syukuran|ramah tamah|makan|rehearsal)/i.test(label)) {
    return "/templates/ayyara/event-wine.svg"
  }
  return index === 0 ? "/templates/ayyara/event-rings.svg" : "/templates/ayyara/event-wine.svg"
}

function youtubeId(url?: string | null): string {
  const raw = (url || "").trim()
  if (!raw) return ""
  const short = raw.match(/youtu\.be\/([A-Za-z0-9_-]{11})/)
  if (short) return short[1]
  const v = raw.match(/[?&]v=([A-Za-z0-9_-]{11})/)
  if (v) return v[1]
  const embed = raw.match(/youtube\.com\/embed\/([A-Za-z0-9_-]{11})/)
  if (embed) return embed[1]
  const live = raw.match(/youtube\.com\/live\/([A-Za-z0-9_-]{11})/)
  if (live) return live[1]
  return ""
}

function InstagramIcon() {
  return (
    <svg className="couple-link__icon" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" />
    </svg>
  )
}

function Bars({ className = "" }: { className?: string }) {
  return (
    <span className={`ayyara-bars${className ? ` ${className}` : ""}`} aria-hidden>
      <i />
      <i />
      <i />
      <i />
    </span>
  )
}

export default function Ayyara(profile: TemplateProps) {
  const lang = normalizeLanguage(profile.language)
  const gates = profile.feature_gates || {}
  const tc = profile.template_content || {}

  const groomShort = (profile.groom_name || "").trim()
  const brideShort = (profile.bride_name || "").trim()
  const coupleShort =
    [groomShort, brideShort].filter(Boolean).join(" & ") ||
    resolveCoupleName(profile) ||
    (lang === "en" ? "The Couple" : "Mempelai")
  const groomName = (profile.groom_full_name || groomShort).trim()
  const brideName = (profile.bride_full_name || brideShort).trim()
  const guestName = (profile.guest_name || "").trim()
  const guestLabel = guestName || (lang === "en" ? GUEST_FALLBACK_EN : GUEST_FALLBACK_ID)

  const rootRef = useRef<HTMLDivElement | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const toastTimer = useRef<number | null>(null)

  const [opened, setOpened] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [now, setNow] = useState<number | null>(null)
  const [lightbox, setLightbox] = useState<number | null>(null)
  const [videoOn, setVideoOn] = useState(false)
  const [accountIndex, setAccountIndex] = useState(0)
  const [toast, setToast] = useState("")

  const cover = coverPhoto(profile)
  const coverSlides = flattenPhotos(profile.cover_photos)
  const gateCover = coverSlides[1] || cover
  const groomPhoto = groomPhotoOf(profile.groom_photo_url)
  const bridePhoto = bridePhotoOf(profile.bride_photo_url)
  const gallery = flattenPhotos(profile.gallery_photos)

  const sessions = (profile.sessions || []).filter((s) => s && (s.name || s.date || s.venue))
  const stories =
    gates.story !== false && profile.story_visible !== false
      ? (profile.stories || []).filter((s) => s && (s.title || s.description || s.image_url))
      : []
  const rundown =
    profile.rundown_visible !== false ? (profile.rundown || []).filter((r) => r && (r.time || r.description)) : []
  const honored =
    gates.inviting_families !== false && profile.inviting_families_visible !== false
      ? (profile.inviting_families || []).map((s) => String(s)).filter(Boolean)
      : []

  const giftOn = profile.gift_section_visible !== false
  const accounts = giftOn
    ? (profile.gift_accounts || []).filter((a) => a && (a.provider_name || a.account_number))
    : []
  const giftAddressName = (profile.gift_address_name || "").trim()
  const giftAddress = giftOn && gates.gift_address !== false ? (profile.gift_address || "").trim() : ""
  const hasGift = accounts.length > 0 || !!giftAddress
  const wishesOn = profile.wish_section_visible !== false
  const activeAccount = accounts[Math.min(accountIndex, Math.max(accounts.length - 1, 0))]

  const dresscodeOn = profile.dresscode_visible !== false
  const dresscode = dresscodeOn ? profile.dresscode : undefined
  const dresscodeColors = (dresscode?.colors || []).filter((c) => c && (c.hex || c.name))
  const dresscodeTitle = tc.dresscode_title || dresscode?.title || t("secDresscode", lang)
  const dresscodeIntro = tc.dresscode_intro || dresscode?.description || ""
  const hasDresscode = dresscodeOn && (dresscodeColors.length > 0 || !!dresscodeIntro)

  const video = videoSource(profile.video_url)
  const hasVideo = !!video && gates.video !== false && profile.video_section_visible !== false
  const videoPoster = video ? youtubeId(video.src) : ""

  const livestream = profile.livestream || {}
  const liveUrl = (livestream.url || "").trim()
  const liveId = youtubeId(liveUrl)
  const livePoster = liveId ? `https://i.ytimg.com/vi/${liveId}/maxresdefault.jpg` : cover
  const hasLivestream = profile.livestream_visible !== false && !!liveUrl

  const ceremony = sessions[0]
  const coverDate = fullDate(profile.estimated_wedding_date || ceremony?.date, lang)
  const coverDateShort = shortDate(profile.estimated_wedding_date || ceremony?.date, lang)
  const coverDay = dayName(profile.estimated_wedding_date || ceremony?.date, lang)
  // The red Acara card takes the SAMPUL editor date only; each event block
  // takes its own date from the Acara editor (session.date).
  const sampulDate = (profile.estimated_wedding_date || "").trim()
  const sampulDateShort = shortDate(sampulDate, lang)
  const sampulDay = dayName(sampulDate, lang)
  const sessionDates = (profile.sessions || []).map((s) => (s?.date ? String(s.date) : "")).join("|")
  const targetMs = useMemo(
    () => countdownTarget(profile.sessions || [], profile.estimated_wedding_date)?.getTime() ?? null,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sessionDates, profile.estimated_wedding_date]
  )
  const calendar = gcalLink(ceremony, groomName, brideName)
  const trackUrl = profile.track_url || ""
  const hashtag = (profile.display_name || "").trim()

  const kicker = tc.cover_kicker || t("weddingInvitation", lang)
  const guestPrefix = tc.cover_guest_label || t("toGuest", lang)
  const openLabel = tc.open_button || t("openInvitation", lang)
  const quoteText = (profile.quote_text || "").trim()
  const quoteBody = quoteText ? (/^[“"'«]/.test(quoteText) ? quoteText : `“${quoteText}”`) : ""
  const quoteSource = (profile.quote_source || "").trim()
  const mempelaiTitle = tc.mempelai_title || t("theWeddingOf", lang)
  const mempelaiIntro = tc.mempelai_intro || ""
  const agendaTitle = tc.agenda_title || t("secEvent", lang)
  const eventsIntro = tc.events_intro || ""
  const mapsLabel = tc.maps_label || t("viewLocation", lang)
  const countdownTitle = tc.countdown_title || t("secCountdown", lang)
  const calendarLabel = tc.calendar_button || t("saveToCalendar", lang)
  const storyTitle = tc.love_story_title || t("secStory", lang)
  const rundownTitle = tc.rundown_title || t("secRundown", lang)
  const galleryTitle = tc.gallery_title || t("secGallery", lang)
  const galleryIntro = tc.gallery_intro || ""
  const videoTitle = tc.video_title || t("secVideo", lang)
  const videoCaption = tc.video_caption || ""
  const giftTitle = tc.gift_section_title || tc.gift_intro_title || t("secGift", lang)
  const giftIntro = tc.gift_intro_description || ""
  const copyAccountLabel = tc.copy_account_button || t("copyNumber", lang)
  const addressTitle = tc.gift_address_title || t("sendGift", lang)
  const copyAddressLabel = tc.copy_address_button || t("copyAddress", lang)
  const copyAccountToast = tc.copy_account_toast || t("copied", lang)
  const copyAddressToast = tc.copy_address_toast || t("copied", lang)
  const wishesTitle = tc.wishes_title || t("secWishes", lang)
  const wishesIntro = tc.wishes_intro || ""
  const invitingTitle = tc.inviting_title || t("secInviting", lang)
  const invitingIntro = tc.inviting_intro || ""
  const closingBrand = tc.closing_brand || t("digitalWeddingInvitation", lang)
  const liveTitle = livestream.title || t("secLivestream", lang)
  const liveDescription = livestream.description || ""
  const liveButton = livestream.buttonLabel || t("watch", lang)

  const countdownLabels = [
    { key: "days", label: tc.countdown_days || t("days", lang) },
    { key: "hours", label: tc.countdown_hours || t("hours", lang) },
    { key: "minutes", label: tc.countdown_minutes || t("minutes", lang) },
    { key: "seconds", label: tc.countdown_seconds || t("seconds", lang) },
  ]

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
    if (typeof window !== "undefined") window.scrollTo({ top: 0 })
  }, [playMusic])

  // Desktop has no gate: the fixed cover pane is the opening screen.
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

  // Desktop starts the track on the first interaction (there is no gate click).
  useEffect(() => {
    if (!opened || typeof window === "undefined") return
    const audio = audioRef.current
    if (!audio || !audio.paused) return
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
  }, [opened, playMusic])

  useEffect(() => {
    if (targetMs === null) return
    const tick = () => setNow(Date.now())
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [targetMs])

  const countdown = useMemo(() => {
    if (targetMs === null) return null
    const diff = Math.max(0, targetMs - (now ?? targetMs))
    return {
      days: Math.floor(diff / 86_400_000),
      hours: Math.floor((diff / 3_600_000) % 24),
      minutes: Math.floor((diff / 60_000) % 60),
      seconds: Math.floor((diff / 1000) % 60),
    }
  }, [targetMs, now])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const els = Array.from(root.querySelectorAll<HTMLElement>("[data-aos]"))
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    for (const el of els) {
      const dur = el.dataset.aosDuration
      const delay = el.dataset.aosDelay
      if (dur) el.style.transitionDuration = `${dur}ms`
      if (delay) el.style.transitionDelay = `${delay}ms`
    }
    if (reduce) {
      for (const el of els) el.classList.add("aos-animate")
      return
    }
    for (const el of els) {
      if (el.closest(".top-cover") || el.closest(".primary-pane")) el.classList.add("aos-animate")
    }
    const observe = els.filter((el) => !el.classList.contains("aos-animate"))
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add("aos-animate")
          io.unobserve(entry.target)
        }
      },
      { rootMargin: "0px 100% 160px 100%", threshold: 0.01 }
    )
    for (const el of observe) io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (lightbox === null) return
      if (event.key === "Escape") setLightbox(null)
      if (event.key === "ArrowRight") setLightbox((i) => (i === null ? i : (i + 1) % gallery.length))
      if (event.key === "ArrowLeft") setLightbox((i) => (i === null ? i : (i - 1 + gallery.length) % gallery.length))
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [lightbox, gallery.length])

  const showGuestDock =
    !profile.preview_mode &&
    !profile.template_demo &&
    opened &&
    lightbox === null &&
    (!!profile.guest_id || (profile.guest_link_strict === false && !!profile.guest_slug)) &&
    !!profile.wedding_profile_id

  const rootStyle = { "--ayyara-cover": `url("${cover}")` } as CSSProperties

  return (
    <div ref={rootRef} className={`ayyara-root${opened ? " is-open" : " is-locked"}`} style={rootStyle}>
      <section className="kat-page__side-to-side">
        <section className="primary-pane">
          <div className="inner">
            <div className="highlight">
              <div className="preview-container cover-show" id="cover-pane">
                <div className="picture">
                  <img src={gateCover} alt="" fetchPriority="high" />
                </div>
              </div>
            </div>
            <div className="details">
              <h1 data-aos="zoom-out" data-aos-duration="1200">
                {coupleShort}
              </h1>
              <p data-aos="fade-up" data-aos-duration="1000" data-aos-delay="100">
                {guestPrefix}
              </p>
              <p className="primary-guest" data-aos="fade-up" data-aos-duration="1000" data-aos-delay="150">
                {guestLabel}
              </p>
            </div>
          </div>
        </section>

        <section className="secondary-pane">
          <section className={`top-cover${opened ? " hide" : ""}`} aria-hidden={opened}>
            <div className="inner">
              <div id="linear-top" />
              <div className="wrap-inner">
                <div className="details">
                  <div className="logo-wrap" data-aos="zoom-out" data-aos-duration="1200">
                    <h1 className="title-cover" data-aos="fade-up" data-aos-duration="1200" data-aos-delay="300">
                      {coupleShort}
                    </h1>
                  </div>
                </div>
                <div className="highlight" data-aos="zoom-out" data-aos-duration="1000">
                  <div className="preview-container cover-show" id="cover-opening">
                    <div className="picture">
                      <img src={gateCover} alt="" />
                    </div>
                  </div>
                </div>
                <div className="bottom-item">
                  <p className="gate-guest-prefix" data-aos="fade-up" data-aos-duration="1200" data-aos-delay="1000">
                    {guestPrefix}
                  </p>
                  <p className="gate-guest-name" data-aos="fade-up" data-aos-duration="1200" data-aos-delay="1100">
                    {guestLabel}
                  </p>
                  <div className="btn-open" data-aos="fade-up" data-aos-duration="1200" data-aos-delay="1200">
                    <button type="button" className="link" onClick={openInvitation}>
                      {openLabel}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 1 — Cover */}
          <section className="cover cover-wrapper">
            <div className="cover-inner">
              <div className="cover-picture-wrap" data-aos="zoom-out" data-aos-duration="1000">
                <div className="cover-picture-slider cover-show" id="cover-main">
                  <div className="cover-img-wrap">
                    <img className="cover-img" src={cover} alt="" fetchPriority="high" />
                  </div>
                </div>
              </div>
              <div className="cover-details" data-aos="zoom-in" data-aos-duration="1000">
                <p className="top-text" data-aos="fade-down" data-aos-duration="1000">
                  {kicker}
                </p>
                <h1 className="prime-title" data-aos="fade-up" data-aos-duration="1000" data-aos-delay="200">
                  {coupleShort}
                </h1>
                <p className="bottom-text" data-aos="fade-up" data-aos-duration="1200" data-aos-delay="300">
                  {hashtag || coverDate}
                </p>
              </div>
              <div className="cover-bars">
                <i />
                <i />
                <i />
                <i />
              </div>
            </div>
          </section>

          {/* 5 — Mempelai */}
          <section className="couple-wrap">
            <div className="couple">
              <div className="couple-head">
                <h1 className="couple-title" data-aos="zoom-in" data-aos-duration="1000">
                  {mempelaiTitle}
                </h1>
                <div className="garis_horizontal" data-aos="fade-right" data-aos-duration="1000">
                  <p className="couple-description" data-aos="fade-left" data-aos-duration="1000" data-aos-delay="200">
                    {mempelaiIntro}
                  </p>
                </div>
              </div>
              <div className="couple-body show-picture">
                <div className="couple-info groom">
                  <div className="couple-preview-wrap">
                    <div className="couple-picture couple-preview" data-aos="zoom-in" data-aos-duration="1500">
                      <div className="lightgallery">
                        <div className="img-wrap">
                          {groomPhoto ? <img className="img" src={groomPhoto} alt="" loading="lazy" /> : null}
                          <div className="couple-details previewed">
                            <h2 className="couple-name" data-aos="fade-up" data-aos-duration="1000" style={{ fontSize: `calc(var(--heading-size) * ${nameScale(groomName || groomShort)})` }}>
                              {groomName || groomShort}
                            </h2>
                            {profile.groom_parents ? (
                              <p className="couple-parents" data-aos="fade-up" data-aos-duration="1000">
                                {parentsLine(profile.groom_parents, "sonOf", lang)}
                              </p>
                            ) : null}
                            {profile.groom_instagram ? (
                              <div className="couple-link-wrap" data-aos="fade-up" data-aos-duration="1000">
                                <a
                                  href={`https://www.instagram.com/${profile.groom_instagram.replace(/^@/, "")}`}
                                  target="_blank"
                                  rel="noreferrer noopener"
                                  className="couple-link"
                                >
                                  <InstagramIcon />
                                  {profile.groom_instagram}
                                </a>
                              </div>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="separator-wrap">
                  <div className="separator" data-aos="zoom-in" data-aos-duration="1500" data-aos-delay="200">
                    <h2 className="couple-separator">&amp;</h2>
                  </div>
                </div>
                <div className="couple-info bride">
                  <div className="couple-preview-wrap">
                    <div className="couple-picture couple-preview" data-aos="zoom-in" data-aos-duration="1500">
                      <div className="lightgallery">
                        <div className="img-wrap">
                          {bridePhoto ? <img className="img" src={bridePhoto} alt="" loading="lazy" /> : null}
                          <div className="couple-details previewed">
                            <h2 className="couple-name" data-aos="fade-up" data-aos-duration="1000" style={{ fontSize: `calc(var(--heading-size) * ${nameScale(brideName || brideShort)})` }}>
                              {brideName || brideShort}
                            </h2>
                            {profile.bride_parents ? (
                              <p className="couple-parents" data-aos="fade-up" data-aos-duration="1000">
                                {parentsLine(profile.bride_parents, "daughterOf", lang)}
                              </p>
                            ) : null}
                            {profile.bride_instagram ? (
                              <div className="couple-link-wrap" data-aos="fade-up" data-aos-duration="1000">
                                <a
                                  href={`https://www.instagram.com/${profile.bride_instagram.replace(/^@/, "")}`}
                                  target="_blank"
                                  rel="noreferrer noopener"
                                  className="couple-link"
                                >
                                  <InstagramIcon />
                                  {profile.bride_instagram}
                                </a>
                              </div>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 6 — Love story */}
          {stories.length > 0 ? (
            <section className="love-story-wrap">
              <div className="story-inner">
                <div className="story-head">
                  <h1 className="story-title" data-aos="fade-up" data-aos-duration="1200">
                    {storyTitle}
                  </h1>
                </div>
                <div className="story-body">
                  <div className="stories-wrap" id="loveStorySlider">
                    {stories.map((story, index) => (
                      <div className="story-item" key={`${story.title || "story"}-${index}`}>
                        <div className="story-number-wrap">
                          <h1 className="story-number" data-aos="fade-right" data-aos-duration="1000" data-aos-delay="250">
                            {index + 1}
                          </h1>
                        </div>
                        <div className="story-content" data-aos="fade-up" data-aos-duration="1200">
                          {story.image_url ? (
                            <div className="story-preview" data-aos="fade-up" data-aos-duration="1200" data-aos-delay="500">
                              <img src={story.image_url} alt="" loading="lazy" />
                            </div>
                          ) : null}
                          <div className="story-details">
                            {story.title ? (
                              <h2 className="story-details-title" data-aos="fade-up" data-aos-duration="800" data-aos-delay="500">
                                {story.title}
                              </h2>
                            ) : null}
                            {story.description ? (
                              <p className="story-details-caption" data-aos="fade-up" data-aos-duration="900" data-aos-delay="600">
                                {story.description}
                              </p>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          ) : null}

          {/* 7 — Save the Date */}
          {countdown && coverDateShort ? (
            <section className="save-date-wrap">
              <div className="save-date">
                <div className="save-date-head">
                  <h1 className="save-date-title" data-aos="zoom-in" data-aos-duration="1000">
                    {countdownTitle}
                  </h1>
                </div>
                <div className="save-body">
                  <div className="countdown-body">
                    <div className="save-date-body">
                      <div className="countdown">
                        {countdownLabels.slice(0, 2).map((unit) => (
                          <div className="count-item" key={unit.key} data-aos="fade-up" data-aos-duration="1000">
                            <h2 className="count-num">{pad2(countdown[unit.key as keyof typeof countdown])}</h2>
                            <small className="count-text">{unit.label}</small>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="save-date-body">
                      <div className="countdown">
                        {countdownLabels.slice(2).map((unit) => (
                          <div className="count-item" key={unit.key} data-aos="fade-up" data-aos-duration="1000">
                            <h2 className="count-num">{pad2(countdown[unit.key as keyof typeof countdown])}</h2>
                            <small className="count-text">{unit.label}</small>
                          </div>
                        ))}
                      </div>
                    </div>
                    {calendar ? (
                      <div className="add-to-calendar-wrap" data-aos="fade-up" data-aos-duration="1000" data-aos-delay="500">
                        <a className="add-to-calendar" href={calendar} target="_blank" rel="noreferrer noopener">
                          {calendarLabel}
                        </a>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            </section>
          ) : null}

          {/* 8 — Event */}
          {sessions.length > 0 ? (
            <section className="agenda-wrap">
              <div className="agenda-body">
                <div className="agenda-head">
                  <h2 className="agenda-title" data-aos="zoom-in" data-aos-duration="1200">
                    {agendaTitle}
                  </h2>
                  {eventsIntro ? (
                    <p className="agenda-description" data-aos="fade-up" data-aos-duration="1200">
                      {eventsIntro}
                    </p>
                  ) : null}
                </div>
                {sampulDateShort ? (
                  <div className="event-head" data-aos="zoom-out" data-aos-duration="1000">
                    <div className="event-date-head">
                      <h2 className="event-day" data-aos="fade-right" data-aos-duration="1000" data-aos-delay="250">
                        {sampulDay}
                      </h2>
                      <p className="event-date" data-aos="fade-left" data-aos-duration="1000" data-aos-delay="250">
                        {sampulDateShort}
                      </p>
                    </div>
                  </div>
                ) : null}
                {sessions.map((session, index) => (
                  <div className="event-item ayyara-event" key={`${session.name || "event"}-${index}`}>
                    <div className="activity-head">
                      <img
                        className="activity-icon activity-icon-image"
                        src={eventOrnament(session.name, index)}
                        alt=""
                        loading="lazy"
                        data-aos="fade-up"
                        data-aos-duration="1000"
                      />
                      <h3 className="activity-title" data-aos="fade-up" data-aos-duration="1000">
                        {session.name || t("weddingEventFallback", lang)}
                      </h3>
                    </div>
                    {session.date ? (
                      <p className="event-date-line" data-aos="fade-up" data-aos-duration="1000">
                        {fullDate(session.date, lang)}
                      </p>
                    ) : null}
                    {session.time ? (
                      <p className="activity-time" data-aos="fade-up" data-aos-duration="1000">
                        {session.time}
                      </p>
                    ) : null}
                    {session.venue ? (
                      <p className="event-hall" data-aos="fade-up" data-aos-duration="1000">
                        {session.venue}
                      </p>
                    ) : null}
                    {session.address ? (
                      <p className="event-address" data-aos="fade-up" data-aos-duration="1000">
                        {session.address}
                      </p>
                    ) : null}
                    {session.maps_url ? (
                      <div className="event-link-wrap" data-aos="fade-up" data-aos-duration="1000">
                        <a href={session.maps_url} className="event-link" target="_blank" rel="noreferrer noopener">
                          {mapsLabel}
                        </a>
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {/* 9 — Turut mengundang */}
          {honored.length > 0 ? (
            <section className="inviting-wrap">
              <div className="inviting-inner">
                <h2 className="inviting-title" data-aos="zoom-in" data-aos-duration="1000">
                  {invitingTitle}
                </h2>
                <Bars className="inviting-bars" />
                {invitingIntro ? <p className="inviting-intro">{invitingIntro}</p> : null}
                <ul className="inviting-list">
                  {honored.map((name, index) => (
                    <li className="inviting-name" key={`${name}-${index}`}>
                      {name}
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          ) : null}

          {/* 10 — Rundown */}
          {rundown.length > 0 ? (
            <section className="rundown-container">
              <div className="rundown-inner">
                <h3 className="rundown-title">{rundownTitle}</h3>
                <div className="rundown-event-list">
                  <div className="rundown-event">
                    <div className="rundown-agenda-list">
                      {rundown.map((row, index) => (
                        <div className="rundown-agenda" key={`${row.time || "row"}-${index}`}>
                          <p className="rundown-agenda-time">{row.time}</p>
                          <div className="rundown-divider">
                            <div className="rundown-line" />
                            <div className="rundown-circle" />
                          </div>
                          <div className="rundown-agenda-content">
                            <p className="rundown-agenda-text">{row.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>
          ) : null}

          {/* 11 — Gallery */}
          {gallery.length > 0 ? (
            <section className="photo-wrap">
              <div className="photo-inner">
                <div className="photo-head" data-aos="zoom-out" data-aos-duration="1000">
                  <h1 className="photo-title" data-aos="fade-up" data-aos-duration="1000">
                    {galleryTitle}
                  </h1>
                  {galleryIntro ? <p className="photo-description">{galleryIntro}</p> : null}
                </div>
                <div className="photo-body">
                  <div className="photo-box">
                    {gallery.map((src, index) => (
                      <button
                        type="button"
                        className="photo-item"
                        key={`${src}-${index}`}
                        onClick={() => setLightbox(index)}
                        aria-label={t("viewPhoto", lang).replace("{n}", String(index + 1))}
                      >
                        <img className="photo-img" src={src} alt="" loading="lazy" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          ) : null}

          {/* 12 — Video */}
          {hasVideo && video ? (
            <section className="video-gallery photo-wrap">
              <div className="inner">
                <div className="title" data-aos="zoom-out" data-aos-duration="1000">
                  <h1 className="video-head" data-aos="fade-up" data-aos-duration="1000">
                    {videoTitle}
                  </h1>
                  {videoCaption ? <p className="video-description">{videoCaption}</p> : null}
                </div>
                <div className="video-outer">
                  <div className="video">
                    <div className="preview" data-aos="zoom-in" data-aos-duration="1000">
                      {videoOn ? (
                        video.kind === "file" ? (
                          <video className="video-player" src={video.src} controls autoPlay muted loop playsInline />
                        ) : videoPoster ? (
                          <div className="video-player video-player--embed">
                            <AutoplayYouTube videoId={videoPoster} title={videoTitle} controls autoplay />
                          </div>
                        ) : (
                          <iframe className="video-player" src={video.src} title={videoTitle} allow="autoplay; encrypted-media" />
                        )
                      ) : (
                        <button type="button" className="video-poster" onClick={() => setVideoOn(true)} aria-label={videoTitle}>
                          {videoPoster ? (
                            <img
                              className="video-preview"
                              src={`https://i.ytimg.com/vi/${videoPoster}/maxresdefault.jpg`}
                              alt=""
                              loading="lazy"
                              onError={(event) => {
                                const img = event.currentTarget
                                if (img.dataset.fallback) {
                                  img.style.display = "none"
                                  return
                                }
                                img.dataset.fallback = "1"
                                img.src = `https://i.ytimg.com/vi/${videoPoster}/hqdefault.jpg`
                              }}
                            />
                          ) : null}
                          <span className="play-btn" aria-hidden>
                            <svg viewBox="0 0 24 24">
                              <path d="M8 5v14l11-7z" />
                            </svg>
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </section>
          ) : null}

          {/* Reference-only live stream — data-backed, documented in REA_AYYARA.md */}
          {hasLivestream ? (
            <section className="live-streaming">
              <div className="inner">
                <div className="head">
                  <h1 className="live-head" data-aos="zoom-in" data-aos-duration="1000">
                    {liveTitle}
                  </h1>
                  {liveDescription ? (
                    <p className="live-description" data-aos="fade-up" data-aos-duration="1000">
                      {liveDescription}
                    </p>
                  ) : null}
                </div>
                <div className="body">
                  <div className="streaming-info">
                    <div>
                      {livePoster ? (
                        <a href={liveUrl} target="_blank" rel="noreferrer noopener" className="live-preview-link">
                          <img
                            className="live-preview"
                            src={livePoster}
                            alt=""
                            loading="lazy"
                            onError={(event) => {
                              const img = event.currentTarget
                              if (liveId && !img.dataset.fallback) {
                                img.dataset.fallback = "1"
                                img.src = `https://i.ytimg.com/vi/${liveId}/hqdefault.jpg`
                                return
                              }
                              if (liveId && img.dataset.fallback === "1") {
                                img.dataset.fallback = "2"
                                img.src = cover
                                return
                              }
                              img.style.display = "none"
                            }}
                          />
                        </a>
                      ) : null}
                      <a href={liveUrl} target="_blank" rel="noreferrer noopener" className="play-button">
                        {liveButton}
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          ) : null}

          {/* 13 — Wedding gift */}
          {hasGift ? (
            <section className="wedding-gift-wrap">
              <div className="wedding-gift-inner">
                <div className="wedding-gift-head">
                  <h1 className="wedding-gift-title" data-aos="zoom-in" data-aos-duration="1500">
                    {giftTitle}
                  </h1>
                  {giftIntro ? (
                    <p className="wedding-gift-description" data-aos="fade-up" data-aos-duration="1000">
                      {giftIntro}
                    </p>
                  ) : null}
                </div>
                <div className="wedding-gift-body">
                  <div className="wedding-gift-form">
                    <div className="wedding-gift-details">
                      {accounts.length > 1 ? (
                        <div className="wedding-gift-select-bank-wrap">
                          <select
                            className="form-control ayyara-select"
                            value={String(Math.min(accountIndex, accounts.length - 1))}
                            onChange={(event) => setAccountIndex(Number(event.target.value))}
                            aria-label={giftTitle}
                          >
                            {accounts.map((account, index) => (
                              <option value={String(index)} key={`${account.account_number || "acc"}-${index}`}>
                                {account.provider_name || giftTitle}
                              </option>
                            ))}
                          </select>
                        </div>
                      ) : null}
                      {activeAccount ? (
                        <div className="wedding-gift-bank-wrap">
                          <div className="bank-item show">
                            <div className="bank-detail">
                              <h3 className="bank-name">{activeAccount.provider_name}</h3>
                              <div>
                                <small className="bank-account-number-label">{t("accountNumber", lang)}</small>
                                <h4 className="bank-account-number">
                                  {activeAccount.account_number}
                                  <button
                                    type="button"
                                    className="ayyara-copy"
                                    onClick={() => copyValue(activeAccount.account_number || "", copyAccountToast)}
                                    aria-label={copyAccountLabel}
                                  >
                                    <svg viewBox="0 0 24 24" aria-hidden>
                                      <path d="M8 8V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-3M5 8h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z" />
                                    </svg>
                                  </button>
                                </h4>
                              </div>
                              <div>
                                <small className="bank-account-name-label">{t("accountName", lang)}</small>
                                <h4 className="bank-account-name">{activeAccount.account_name}</h4>
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : null}
                      {giftAddress ? (
                        <div className="wedding-gift-address">
                          <p className="wedding-gift-address__title">{addressTitle}</p>
                          {giftAddressName ? <p className="wedding-gift-address__name">{giftAddressName}</p> : null}
                          <p className="wedding-gift-address__text">{giftAddress}</p>
                          <button
                            type="button"
                            className="wedding-gift-page"
                            onClick={() => copyValue(giftAddress, copyAddressToast)}
                          >
                            {copyAddressLabel}
                          </button>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            </section>
          ) : null}

          {/* 14 — Dress code */}
          {hasDresscode ? (
            <section className="dresscode-wrap">
              <div className="dresscode-inner">
                <h2 className="dresscode-title" data-aos="zoom-in" data-aos-duration="1000">
                  {dresscodeTitle}
                </h2>
                <Bars className="dresscode-bars" />
                {dresscodeIntro ? (
                  <p className="dresscode-intro" data-aos="fade-up" data-aos-duration="1000">
                    {dresscodeIntro}
                  </p>
                ) : null}
                {dresscodeColors.length > 0 ? (
                  <ul className="dresscode-colors">
                    {dresscodeColors.map((color, index) => (
                      <li className="dresscode-color" key={`${color.hex || color.name}-${index}`}>
                        <span className="dresscode-dot" style={{ backgroundColor: color.hex || "transparent" }} aria-hidden />
                        <span className="dresscode-name">{color.name}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </section>
          ) : null}

          {/* 15 — Wishes */}
          {wishesOn && (
            <section className="wedding-wish-wrap">
              <div className="wedding-wish-inner">
                <div className="wedding-wish-head">
                  <h1 className="wedding-wish-title" data-aos="fade-up" data-aos-duration="1200">
                    {wishesTitle}
                  </h1>
                  {wishesIntro ? <p className="wedding-wish-description">{wishesIntro}</p> : null}
                </div>
                <div className="wedding-wish-body">
                  <Wishes
                    weddingProfileId={profile.wedding_profile_id}
                    guestId={profile.guest_id}
                    guestName={guestName}
                    guestLinkStrict={profile.guest_link_strict}
                    nameFallback={guestLabel}
                    language={lang}
                    copy={{
                      nameLabel: tc.wishes_name_label || t("dearGuest", lang),
                      namePlaceholder: tc.wishes_name_placeholder || t("dearGuest", lang),
                      messageLabel: tc.wishes_message_label || t("secWishes", lang),
                      messagePlaceholder: tc.wishes_message_placeholder || t("secWishes", lang),
                      submit: tc.wishes_submit || t("sendWishes", lang),
                      empty: tc.wishes_empty || t("noWishesYet", lang),
                      more: tc.wishes_more || t("loadingWishes", lang),
                      loading: tc.wishes_loading || t("loading", lang),
                    }}
                  />
                </div>
              </div>
            </section>
          )}

          {/* The reference's closing verse */}
          {quoteText ? (
            <div className="quote-wrap">
              <p className="quote-caption" data-aos="fade-up" data-aos-duration="1200">
                {quoteBody}
                {quoteSource ? (
                  <>
                    <br />
                    <br />({quoteSource})
                  </>
                ) : null}
              </p>
            </div>
          ) : null}

          {/* 16 — Closing: the reference footnote carries the names + hashtag. */}
          <section className="footnote-wrap">
            <div className="footnote">
              <p className="top-text-footnote" data-aos="fade-up" data-aos-duration="1200">
                {kicker}
              </p>
              <h1 className="title-footnote" data-aos="fade-up" data-aos-duration="1200" data-aos-delay="200">
                {coupleShort}
              </h1>
              {hashtag ? <p className="footnote-hashtag">{hashtag}</p> : null}
              <p className="footnote-brand">{closingBrand}</p>
            </div>
          </section>

          <section className="footer">
            <div className="footer-inner">
              <p>{t("weddingInvitationByAksaraa", lang)}</p>
              <a href={profile.brand?.url || "https://wedding.aksaraa.com"} target="_blank" rel="noreferrer noopener" className="ayyara-brand">
                <BrandFooterMark
                  profile={profile}
                  fallbackLogo={"/templates/ayyara/aksaraa-logo.jpg"}
                  badgeClassName="ayyara-brand__badge"
                  ctaClassName="ayyara-brand__cta"
                >
                  {profile.brand ? `Wedding by ${profile.brand.name}` : "Wedding by Aksaraa"}
                </BrandFooterMark>
              </a>
            </div>
          </section>
        </section>
      </section>

      {trackUrl ? <audio ref={audioRef} src={trackUrl} loop preload="metadata" data-warm-audio /> : null}

      {trackUrl ? (
        <div className="music-outer" data-aos="fade-up" data-aos-duration="1000" data-aos-delay="300">
          <button
            type="button"
            className={`music-box${playing ? "" : " paused"}`}
            onClick={toggleMusic}
            aria-label={playing ? t("pauseMusic", lang) : t("playMusic", lang)}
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
        </div>
      ) : null}

      {lightbox !== null && gallery[lightbox] ? (
        <div className="ayyara-lightbox" role="dialog" aria-modal="true" aria-label={t("photoViewer", lang)}>
          <button
            type="button"
            className="ayyara-lightbox__close"
            onClick={() => setLightbox(null)}
            aria-label={t("close", lang)}
          >
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
          <img className="ayyara-lightbox__img" src={gallery[lightbox]} alt="" />
          {gallery.length > 1 ? (
            <>
              <button
                type="button"
                className="ayyara-lightbox__arrow ayyara-lightbox__arrow--prev"
                onClick={() => setLightbox((i) => (i === null ? i : (i - 1 + gallery.length) % gallery.length))}
                aria-label={t("previousPhoto", lang)}
              >
                <svg viewBox="0 0 12 22" aria-hidden>
                  <path d="M10 1 2 11l8 10" />
                </svg>
              </button>
              <button
                type="button"
                className="ayyara-lightbox__arrow ayyara-lightbox__arrow--next"
                onClick={() => setLightbox((i) => (i === null ? i : (i + 1) % gallery.length))}
                aria-label={t("nextPhoto", lang)}
              >
                <svg viewBox="0 0 12 22" aria-hidden>
                  <path d="M2 1l8 10-8 10" />
                </svg>
              </button>
              <p className="ayyara-lightbox__count">
                {pad2(lightbox + 1)} / {pad2(gallery.length)}
              </p>
            </>
          ) : null}
        </div>
      ) : null}

      {toast ? (
        <div className="ayyara-toast" role="status">
          {toast}
        </div>
      ) : null}

      <noscript
        dangerouslySetInnerHTML={{
          __html:
            ".ayyara-root [data-aos]{opacity:1!important;translate:none!important;scale:1!important;transform:none!important}",
        }}
      />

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
          anchor="bottom"
          bottom={24}
          language={lang}
        />
      ) : null}
    </div>
  )
}
