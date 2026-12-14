"use client"

import BrandFooterMark from "@/components/templates/shared/BrandFooterMark"
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent } from "react"
import type { TemplateProps } from "@/types/template"
import { ASSETS } from "@/lib/assets"
import { AKSARAA_WA_NUMBER } from "@/lib/contact"
import { copyPlainText } from "@/lib/clipboard"
import InvitationOverlay from "@/components/InvitationOverlay"
import { formatDate, formatIdDate } from "@/lib/formatDate"
import { normalizeLanguage, t, tf } from "@/lib/i18n"
import {
  bridePhoto as bridePhotoOf,
  countdownTarget,
  coverPhoto,
  flattenPhotos,
  gcalLink,
  groomPhoto as groomPhotoOf,
  videoSource,
} from "../shared/lib"
import Wishes, { type WishesCopy } from "./Wishes"
import { FLOREA_ASSETS } from "./assets"
import "./florea.css"
import { brandWhatsapp } from "@/lib/brandContact"

const GUEST_FALLBACK = "Tamu Undangan"
const MONTHS_ID = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"]
const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
const DAYS_ID = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"]
const DAYS_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

const pad2 = (value: number) => String(value).padStart(2, "0")

function parseDate(value?: string | null): Date | null {
  if (!value) return null
  const raw = String(value).trim()
  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})/)
  const date = match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : new Date(raw)
  return isNaN(date.getTime()) ? null : date
}

function igHandle(raw?: string): string {
  const text = (raw || "").trim()
  if (!text) return ""
  if (/^https?:\/\//i.test(text)) return (text.replace(/\/+$/, "").split("/").pop() || "").replace(/^@/, "")
  return text.replace(/^@/, "")
}

function Countdown({ target, lang }: { target: Date | null; lang: "id" | "en" }) {
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => {
    if (!target) return
    setNow(Date.now())
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [target])

  const diff = target && now !== null ? Math.max(0, target.getTime() - now) : 0
  const units = [
    { value: pad2(Math.floor(diff / 86400000)), label: t("days", lang) },
    { value: pad2(Math.floor((diff % 86400000) / 3600000)), label: t("hours", lang) },
    { value: pad2(Math.floor((diff % 3600000) / 60000)), label: t("minutes", lang) },
    { value: pad2(Math.floor((diff % 60000) / 1000)), label: t("seconds", lang) },
  ]

  return (
    <div className="fl-count" role="group" aria-label={t("countdownAria", lang)}>
      {units.map((unit) => (
        <div className="fl-count__box" key={unit.label}>
          <b>{target ? unit.value : "--"}</b>
          <span>{unit.label}</span>
        </div>
      ))}
    </div>
  )
}

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="fl-ico">
      <rect x="3.5" y="5" width="17" height="15.5" rx="2" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M3.5 9.5h17M8 3.5v3M16 3.5v3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="fl-ico">
      <path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="12" cy="10" r="2.4" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5.2" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="17.2" cy="6.8" r="1.15" fill="currentColor" />
    </svg>
  )
}

export default function Florea(profile: TemplateProps) {
  const lang = normalizeLanguage(profile.language)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const heroVideoRef = useRef<HTMLVideoElement | null>(null)
  const countdownRef = useRef<HTMLElement | null>(null)
  const toastTimer = useRef<number | null>(null)

  const [opened, setOpened] = useState(false)
  const [heroTextOn, setHeroTextOn] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [lightbox, setLightbox] = useState<number | null>(null)
  const [galleryIndex, setGalleryIndex] = useState(0)
  const [giftOpen, setGiftOpen] = useState(false)
  const [toast, setToast] = useState("")
  const [filmOn, setFilmOn] = useState(false)
  const [filmReady, setFilmReady] = useState(false)
  const filmRef = useRef<HTMLDivElement | null>(null)

  const tc = profile.template_content || {}
  const gates = profile.feature_gates || {}

  const slots = useMemo(() => flattenPhotos(profile.cover_photos), [profile.cover_photos])
  const gallery = useMemo(() => flattenPhotos(profile.gallery_photos), [profile.gallery_photos])
  const coverShot = slots[0] || coverPhoto(profile)
  const stageShot = slots[1] || gallery[0] || coverShot
  const mempelaiPhoto = slots[2] || stageShot
  const wishesPhoto = slots[3] || coverShot
  const groomShot = groomPhotoOf(profile.groom_photo_url) || gallery[0] || coverShot
  const brideShot = bridePhotoOf(profile.bride_photo_url) || gallery[1] || groomShot

  const groomName = (profile.groom_name || "").trim()
  const brideName = (profile.bride_name || "").trim()
  const groomFull = (profile.groom_full_name || "").trim() || groomName
  const brideFull = (profile.bride_full_name || "").trim() || brideName
  const coupleLabel = [groomName, brideName].filter(Boolean).join(" & ") || (lang === "en" ? "The Wedding" : "Pernikahan")
  const guestName = (profile.guest_name || "").trim() || GUEST_FALLBACK
  const groomIg = igHandle(profile.groom_instagram)
  const brideIg = igHandle(profile.bride_instagram)

  const dateObject = parseDate(profile.estimated_wedding_date)
  const dateLong = profile.estimated_wedding_date ? formatDate(profile.estimated_wedding_date, lang) : ""
  const dateShort = profile.estimated_wedding_date ? formatIdDate(profile.estimated_wedding_date, lang) : ""
  const dateDots = dateObject
    ? `${pad2(dateObject.getDate())} . ${pad2(dateObject.getMonth() + 1)} . ${String(dateObject.getFullYear()).slice(-2)}`
    : ""
  const months = lang === "en" ? MONTHS_EN : MONTHS_ID
  const days = lang === "en" ? DAYS_EN : DAYS_ID
  const dateWeekday = dateObject ? days[dateObject.getDay()] : ""
  const dateMonth = dateObject ? months[dateObject.getMonth()] : ""

  const events = useMemo(() => (profile.sessions || []).filter(Boolean), [profile.sessions])
  const stories = useMemo(
    () =>
      gates.story === false || profile.story_visible === false
        ? []
        : (profile.stories || []).filter((story) => story && (story.title || story.description || story.image_url)),
    [profile.stories, gates.story, profile.story_visible]
  )
  const rundown =
    profile.rundown_visible !== false ? (profile.rundown || []).filter((row) => row && (row.time || row.description)) : []
  const honored =
    gates.inviting_families !== false && profile.inviting_families_visible !== false
      ? (profile.inviting_families || []).filter((family) => !!family && !!family.trim())
      : []

  const dressColors = (profile.dresscode?.colors || []).filter((color) => color && (color.hex || color.name))
  const dressTitle = (profile.dresscode?.title || "").trim() || (tc.dresscode_title || "").trim()
  const dressBody =
    (profile.dresscode?.description || "").trim() ||
    (tc.dresscode_intro || "").trim() ||
    (lang === "en"
      ? "We kindly request our favourite people to dress in our colour palette on our special day."
      : "Kami dengan senang hati meminta Anda mengenakan palet warna kami di hari bahagia kami.")
  const hasDresscode = profile.dresscode_visible !== false && (!!dressTitle || !!dressBody || dressColors.length > 0)

  const accounts = profile.gift_section_visible !== false ? (profile.gift_accounts || []).filter(Boolean) : []
  const giftAddress =
    profile.gift_section_visible !== false && gates.gift_address !== false ? (profile.gift_address || "").trim() : ""
  const hasGift = accounts.length > 0 || !!giftAddress
  const wishesOn = profile.wish_section_visible !== false

  const film = videoSource(profile.video_url)
  const hasVideo = gates.video !== false && profile.video_section_visible !== false && !!film
  const live = profile.livestream
  const hasLive = profile.livestream_visible !== false && !!live?.url

  const target = useMemo(() => countdownTarget(events, profile.estimated_wedding_date), [events, profile.estimated_wedding_date])
  const calendarHref = useMemo(() => gcalLink(events[0], groomName, brideName), [events, groomName, brideName])

  const openLabel = (tc.open_button || "").trim() || t("openInvitation", lang)
  const coverKicker = (tc.cover_kicker || "").trim() || t("theWeddingOf", lang)
  const guestLabel = (tc.cover_guest_label || "").trim() || (lang === "en" ? "Dear," : "Kepada,")
  const quoteText = (profile.quote_text || "").trim()
  const quoteSource = (profile.quote_source || "").trim()
  const mempelaiKicker = (tc.mempelai_kicker || "").trim() || (lang === "en" ? "Groom & Bride" : "Kedua Mempelai")
  const mempelaiIntro =
    (tc.profiles_intro || "").trim() ||
    (lang === "en" ? "The pleasure of your company is requested at the marriage of" : "Dengan penuh sukacita, kami mengundang Anda untuk menyaksikan pernikahan kami")
  const storyTitle = (tc.love_story_title || "").trim() || (lang === "en" ? "Our Love Story" : "Kisah Cinta Kami")
  const countdownTitle = (tc.countdown_title || "").trim() || t("saveTheDate", lang)
  const countdownIntro = (tc.countdown_intro || "").trim()
  const saveDateLabel = (tc.save_date_label || "").trim() || t("saveToCalendar", lang)
  const eventsTitle = (tc.events_title || "").trim()
  const eventsKicker = (tc.events_kicker || "").trim()
  const eventsNote = (tc.events_note || "").trim()
  const mapsLabel = (tc.maps_label || "").trim() || t("viewLocation", lang)
  const rundownTitle = (tc.rundown_title || "").trim() || t("secRundown", lang)
  const rundownKicker = (tc.rundown_kicker || "").trim() || (lang === "en" ? "Program" : "Program Acara")
  const rundownIntro = (tc.rundown_intro || "").trim()
  const invitingTitle = (tc.inviting_title || "").trim() || t("secInviting", lang)
  const invitingIntro =
    (tc.inviting_intro || "").trim() ||
    (lang === "en" ? "Together with the families who extend this invitation alongside us." : "Bersama keluarga-keluarga yang turut mengundang dalam hari bahagia kami.")
  const dressKicker = (tc.dresscode_title || "").trim() || t("secDresscode", lang)
  const galleryTitle = (tc.gallery_title || "").trim() || t("secGallery", lang)
  const galleryIntro =
    (tc.gallery_intro || "").trim() ||
    (lang === "en" ? "Happy marriages begin when we marry the ones we love, and they blossom when we love the ones we marry." : "Pernikahan yang bahagia dimulai ketika kita menikah dengan orang yang kita cintai, dan tumbuh ketika kita mencintai orang yang kita nikahi.")
  const videoTitle = (tc.video_title || "").trim() || (lang === "en" ? "Prewedding Video" : "Video Prewedding")
  const videoIntro = (tc.video_intro || "").trim()
  const liveTitle = (tc.livestream_title || "").trim() || t("secLivestream", lang)
  const liveCta = (tc.livestream_cta || "").trim() || (lang === "en" ? "Live Streaming" : "Siaran Langsung")
  const giftTitle = (tc.gift_intro_title || "").trim() || t("secGift", lang)
  const giftIntro =
    (tc.gift_intro_description || "").trim() ||
    (lang === "en"
      ? "Your presence is a present in itself. But if you do wish to give us something else, please use the details below."
      : "Kehadiran Anda adalah hadiah terbesar bagi kami. Namun jika Anda ingin memberikan tanda kasih, silakan gunakan detail di bawah ini.")
  const giftWish = (tc.gift_wish || "").trim()
  const wishesTitle = (tc.wishes_title || "").trim() || (lang === "en" ? "Best Wishes" : "Ucapan Terbaik")
  const wishesIntro =
    (tc.wishes_intro || "").trim() ||
    (lang === "en"
      ? "Leave us your beautiful wishes and most sincere prayers here as we are so excited to embark on this new journey together:"
      : "Tinggalkan ucapan dan doa terbaik Anda di sini, karena kami sangat bersemangat memulai perjalanan baru ini bersama:")
  const closingMessage = (tc.closing_message || "").trim()
  const accountToast = (tc.copy_account_toast || "").trim() || (lang === "en" ? "Account number copied" : "Nomor rekening tersalin")
  const addressToast = (tc.copy_address_toast || "").trim() || (lang === "en" ? "Address copied" : "Alamat tersalin")
  const accountButton = (tc.copy_account_button || "").trim() || (lang === "en" ? "Copy" : "Salin")
  const addressButton = (tc.copy_address_button || "").trim() || (lang === "en" ? "Copy" : "Salin")

  const wishCopy: WishesCopy = {
    nameLabel: (tc.wishes_name_label || "").trim() || (lang === "en" ? "Name" : "Nama"),
    namePlaceholder: (tc.wishes_name_placeholder || "").trim() || (lang === "en" ? "Your name" : "Nama Anda"),
    messageLabel: (tc.wishes_message_label || "").trim() || (lang === "en" ? "Your Best Wishes" : "Ucapan Terbaik Anda"),
    messagePlaceholder: (tc.wishes_message_placeholder || "").trim() || (lang === "en" ? "Write your wish…" : "Tulis ucapan Anda…"),
    submit: (tc.wishes_submit || "").trim() || (lang === "en" ? "Send Wishes" : "Kirim Ucapan"),
    empty: (tc.wishes_empty || "").trim() || (lang === "en" ? "No wishes yet. Be the first." : "Belum ada ucapan. Jadilah yang pertama."),
  }

  const trackUrl = profile.track_url || (profile.template_demo ? ASSETS.demoAudio : "")
  const waHref = `https://wa.me/${brandWhatsapp(profile)}?text=${encodeURIComponent(
    lang === "en" ? "Hi Aksaraa Wedding, I'm interested in a digital invitation" : `Halo ${profile.brand?.name || "Aksaraa Wedding"}, saya tertarik membuat undangan digital`
  )}`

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
    toastTimer.current = window.setTimeout(() => setToast(""), 2200)
  }, [])

  const playMusic = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    void audio.play().then(
      () => setPlaying(true),
      () => setPlaying(false)
    )
  }, [])

  const playHero = useCallback(() => {
    const video = heroVideoRef.current
    if (!video) return
    const played = video.play()
    if (played && typeof played.catch === "function") played.catch(() => undefined)
  }, [])

  const openInvitation = useCallback(() => {
    setOpened(true)
    window.scrollTo(0, 0)
    playMusic()
    playHero()
  }, [playMusic, playHero])

  const onHeroTime = useCallback((event: React.SyntheticEvent<HTMLVideoElement>) => {
    const video = event.currentTarget
    if (!video.duration) return
    if (video.currentTime >= video.duration - 2.8) setHeroTextOn(true)
  }, [])

  useEffect(() => {
    if (!opened) {
      setHeroTextOn(false)
      return
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setHeroTextOn(true)
      return
    }
    // Safety net: if the film is blocked or buffering, show the copy before the
    // guest is left staring at a silent hero.
    const timer = window.setTimeout(() => setHeroTextOn(true), 19000)
    return () => window.clearTimeout(timer)
  }, [opened])

  const toggleMusic = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) playMusic()
    else {
      audio.pause()
      setPlaying(false)
    }
  }, [playMusic])

  const copyText = useCallback(
    async (value: string, message: string) => {
      if (!value) return
      await copyPlainText(value)
      showToast(message)
    },
    [showToast]
  )

  const stepGallery = useCallback(
    (direction: number) => {
      if (!gallery.length) return
      setGalleryIndex((current) => (current + direction + gallery.length) % gallery.length)
    },
    [gallery.length]
  )

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const targets = Array.from(root.querySelectorAll<HTMLElement>("[data-fl-reveal]"))
    if (!("IntersectionObserver" in window)) {
      targets.forEach((element) => element.classList.add("is-in"))
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add("is-in")
          observer.unobserve(entry.target)
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    )
    targets.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [stories.length, rundown.length, honored.length, gallery.length, accounts.length, events.length, giftOpen, opened, hasVideo, hasLive])

  useEffect(() => {
    const locked = !opened
    document.body.classList.toggle("fl-locked", locked)
    rootRef.current?.classList.toggle("is-locked", locked)
    return () => {
      document.body.classList.remove("fl-locked")
      rootRef.current?.classList.remove("is-locked")
    }
  }, [opened])

  useEffect(() => {
    if (lightbox === null) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightbox(null)
      if (gallery.length > 1) {
        if (event.key === "ArrowLeft") stepGallery(-1)
        if (event.key === "ArrowRight") stepGallery(1)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [lightbox, gallery.length, stepGallery])

  useEffect(() => {
    if (!hasVideo) return
    const node = filmRef.current
    if (!node || typeof IntersectionObserver === "undefined") {
      setFilmOn(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          setFilmOn(true)
          observer.disconnect()
        }
      },
      { threshold: 0.35 }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [hasVideo])

  useEffect(() => {
    if (opened) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Enter" || event.key === " ") openInvitation()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [opened, openInvitation])

  const current = gallery.length ? gallery[Math.min(galleryIndex, gallery.length - 1)] : ""

  return (
    <div ref={rootRef} className={`florea-root${opened ? " is-open" : ""}`}>
      {trackUrl && <audio ref={audioRef} src={trackUrl} loop preload="auto" data-warm-audio="" />}

      <div className="fl-stage" style={{ backgroundImage: `url(${stageShot})` }} aria-hidden="true" />

      <div className="fl-cover" aria-hidden={opened}>
        <div className="fl-cover__photo" style={{ backgroundImage: `url(${coverShot})` }} />
        <div className="fl-cover__shade" />
        <div className="fl-cover__copy">
          <p className="fl-cover__kicker">{coverKicker}</p>
          <h1 className="fl-cover__names">{coupleLabel}</h1>
          <p className="fl-cover__dear">{guestLabel}</p>
          <p className="fl-cover__guest">{guestName}</p>
          <button type="button" className="fl-btn fl-cover__open" onClick={openInvitation}>
            {openLabel}
          </button>
        </div>
      </div>

      <main className="fl-sheet" aria-hidden={!opened}>
        {/* 1 + 2 — the design's opening film, then the couple's first words */}
        <section className="fl-hero" data-section="sampul">
          <video
            ref={heroVideoRef}
            className="fl-hero__video"
            src={FLOREA_ASSETS.openingVideo}
            poster={FLOREA_ASSETS.openingPoster}
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden="true"
            tabIndex={-1}
            onTimeUpdate={onHeroTime}
          />
          <div className="fl-hero__shade" aria-hidden="true" />
          <div className={`fl-hero__copy${heroTextOn ? " is-in" : ""}`}>
            <p className="fl-hero__kicker">{coverKicker}</p>
            <p className="fl-hero__name">{groomName}</p>
            <p className="fl-hero__and">{t("and", lang)}</p>
            <p className="fl-hero__name">{brideName}</p>
            {dateDots && <p className="fl-hero__date">{dateDots}</p>}
          </div>
          <button
            type="button"
            className="fl-scroll"
            aria-label={t("scrollDown", lang)}
            onClick={() => countdownRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
          >
            ⌄
          </button>
        </section>

        <div className="fl-divider" aria-hidden="true">
          <img src={FLOREA_ASSETS.divider} alt="" loading="eager" draggable={false} />
        </div>

        {/* 3 + 4 — welcome / kalimat pembuka */}
        <section className="fl-welcome" data-section="pembuka">
          <div className="fl-welcome__top" aria-hidden="true">
            <img className="fl-welcome__tree fl-welcome__tree--l" src={FLOREA_ASSETS.treeLeft} alt="" loading="lazy" draggable={false} />
            <img className="fl-welcome__tree fl-welcome__tree--r" src={FLOREA_ASSETS.treeRight} alt="" loading="lazy" draggable={false} />
            <img className="fl-welcome__tree fl-welcome__tree--l2" src={FLOREA_ASSETS.treeRight} alt="" loading="lazy" draggable={false} />
            <img className="fl-welcome__tree fl-welcome__tree--r2" src={FLOREA_ASSETS.treeLeft} alt="" loading="lazy" draggable={false} />
            <img className="fl-welcome__bush8" src={FLOREA_ASSETS.bush8} alt="" loading="lazy" draggable={false} />
          </div>

          <div className="fl-welcome__card">
            <div className="fl-welcome__crest" data-fl-reveal="zoom">
              <img className="fl-welcome__wreath" src={FLOREA_ASSETS.wreath} alt="" loading="lazy" draggable={false} />
              <p className="fl-welcome__mono">{profile.couple_initials || ""}</p>
            </div>
            <p className="fl-welcome__script" data-fl-reveal="up">
              {t("withLove", lang)}
            </p>
            {quoteText && (
              <blockquote className="fl-welcome__quote" data-fl-reveal="up">
                <span className="fl-quote-mark" aria-hidden="true">“</span>
                {quoteText}
                <span className="fl-quote-mark" aria-hidden="true">”</span>
                {quoteSource && <cite>{quoteSource}</cite>}
              </blockquote>
            )}
          </div>
          <img className="fl-welcome__meadow" src={FLOREA_ASSETS.meadow} alt="" loading="lazy" draggable={false} />
          <img className="fl-welcome__bridge" src={FLOREA_ASSETS.bridgeKoi} alt="" loading="lazy" draggable={false} />

          <div className="fl-leaves" aria-hidden="true">
            {[0, 1, 2, 3, 4, 5].map((leaf) => (
              <img
                key={leaf}
                src={FLOREA_ASSETS.leaf}
                alt=""
                className={`fl-leaf fl-leaf--${leaf + 1}`}
                loading="lazy"
                draggable={false}
              />
            ))}
          </div>
        </section>

        {/* 5 — mempelai */}
        {(groomFull || brideFull) && (
          <section className="fl-couple" data-section="mempelai">
            <div className="fl-couple__head">
              <h2 className="fl-couple__kicker" data-fl-reveal="up">
                {mempelaiKicker}
              </h2>
              <p className="fl-couple__intro" data-fl-reveal="up">
                {mempelaiIntro}
              </p>
            </div>

            {[
              { key: "groom", name: groomName, full: groomFull, photo: groomShot, parents: profile.groom_parents, ig: groomIg },
              { key: "bride", name: brideName, full: brideFull, photo: brideShot, parents: profile.bride_parents, ig: brideIg },
            ]
              .filter((person) => !!person.full)
              .map((person, index) => (
                <article className={`fl-person${index % 2 ? " fl-person--alt" : ""}`} key={person.key} data-fl-reveal="up" style={{ "--fl-delay": `${index * 0.08}s` } as CSSProperties}>
                  <div className="fl-person__art">
                    <img className="fl-person__tree" src={FLOREA_ASSETS.tree} alt="" loading="lazy" draggable={false} />
                    <img className="fl-person__bush" src={FLOREA_ASSETS.bush7} alt="" loading="lazy" draggable={false} />
                    <div className="fl-person__portrait">
                      <img src={person.photo} alt={person.full} loading="lazy" draggable={false} />
                      <img className="fl-person__frame" src={FLOREA_ASSETS.pearlFrame} alt="" loading="lazy" draggable={false} />
                    </div>
                    <img className="fl-person__blossom" src={FLOREA_ASSETS.blossom} alt="" loading="lazy" draggable={false} />
                  </div>
                  <h3 className="fl-person__name">{person.name}</h3>
                  <p className="fl-person__full">{person.full}</p>
                  {person.parents && <p className="fl-person__parents">{person.parents}</p>}
                  {person.ig && (
                    <a className="fl-ig" href={`https://instagram.com/${person.ig}`} target="_blank" rel="noopener noreferrer" aria-label={`Instagram @${person.ig}`}>
                      <InstagramIcon />
                    </a>
                  )}
                </article>
              ))}

            <figure className="fl-couple__photo" data-fl-reveal="up">
              <div className="fl-couple__photoFrame">
                <img src={mempelaiPhoto} alt="" loading="lazy" draggable={false} />
                <img className="fl-couple__sprig fl-couple__sprig--l" src={FLOREA_ASSETS.leafSprig} alt="" loading="lazy" draggable={false} />
                <img className="fl-couple__daisyCluster fl-couple__daisyCluster--l" src={FLOREA_ASSETS.daisies} alt="" loading="lazy" draggable={false} />
                <img className="fl-couple__geranium fl-couple__geranium--l" src={FLOREA_ASSETS.blossom} alt="" loading="lazy" draggable={false} />
                <img className="fl-couple__daisy fl-couple__daisy--l" src={FLOREA_ASSETS.daisy} alt="" loading="lazy" draggable={false} />
                <img className="fl-couple__stem fl-couple__stem--lt" src={FLOREA_ASSETS.flowerStem} alt="" loading="lazy" draggable={false} />
                <img className="fl-couple__stem fl-couple__stem--lb" src={FLOREA_ASSETS.flowerStem} alt="" loading="lazy" draggable={false} />
                <img className="fl-couple__sprig fl-couple__sprig--r" src={FLOREA_ASSETS.leafSprig} alt="" loading="lazy" draggable={false} />
                <img className="fl-couple__daisyCluster fl-couple__daisyCluster--r" src={FLOREA_ASSETS.daisies} alt="" loading="lazy" draggable={false} />
                <img className="fl-couple__geranium fl-couple__geranium--r" src={FLOREA_ASSETS.blossom} alt="" loading="lazy" draggable={false} />
                <img className="fl-couple__daisy fl-couple__daisy--r" src={FLOREA_ASSETS.daisy} alt="" loading="lazy" draggable={false} />
                <img className="fl-couple__stem fl-couple__stem--rt" src={FLOREA_ASSETS.flowerStem} alt="" loading="lazy" draggable={false} />
                <img className="fl-couple__stem fl-couple__stem--rb" src={FLOREA_ASSETS.flowerStem} alt="" loading="lazy" draggable={false} />
              </div>
            </figure>
          </section>
        )}

        {/* 6 — love story */}
        {stories.length > 0 && (
          <section className="fl-story" data-section="story">
            <h2 className="fl-script" data-fl-reveal="up">
              {storyTitle}
            </h2>
            <div className="fl-story__cards">
              {stories.map((story, index) => (
                <article className="fl-story__card" key={`${story.title || "story"}-${index}`} data-fl-reveal="up" style={{ "--fl-delay": `${Math.min(index * 0.06, 0.24)}s` } as CSSProperties}>
                  {story.image_url && (
                    <div className="fl-story__image">
                      <img src={story.image_url} alt="" loading="lazy" draggable={false} />
                    </div>
                  )}
                  {story.title && <h3>{story.title}</h3>}
                  {story.description && <p>{story.description}</p>}
                </article>
              ))}
            </div>
            <img className="fl-story__stream" src={FLOREA_ASSETS.pond} alt="" aria-hidden="true" loading="lazy" draggable={false} />
          </section>
        )}

        {/* 7 — countdown / save the date */}
        {dateObject && (
          <section className="fl-save" data-section="countdown" ref={countdownRef}>
            <div className="fl-save__ornaments" aria-hidden="true">
              <img className="fl-save__flower fl-save__flower--l" src={FLOREA_ASSETS.flowers} alt="" loading="lazy" draggable={false} />
              <img className="fl-save__flower fl-save__flower--r" src={FLOREA_ASSETS.flowers} alt="" loading="lazy" draggable={false} />
              <img className="fl-save__branch fl-save__branch--l" src={FLOREA_ASSETS.branchBush} alt="" loading="lazy" draggable={false} />
              <img className="fl-save__branch fl-save__branch--r" src={FLOREA_ASSETS.branchBush} alt="" loading="lazy" draggable={false} />
              <img className="fl-save__grass fl-save__grass--l" src={FLOREA_ASSETS.grassField} alt="" loading="lazy" draggable={false} />
              <img className="fl-save__grass fl-save__grass--r" src={FLOREA_ASSETS.grassField} alt="" loading="lazy" draggable={false} />
              <img className="fl-save__center" src={FLOREA_ASSETS.flowerBed} alt="" loading="lazy" draggable={false} />
            </div>
            <h2 className="fl-script" data-fl-reveal="up">
              {countdownTitle}
            </h2>
            {countdownIntro && <p className="fl-save__intro">{countdownIntro}</p>}
            <Countdown target={target} lang={lang} />
            {calendarHref && (
              <a className="fl-btn fl-save__cta" href={calendarHref} target="_blank" rel="noopener noreferrer" data-fl-reveal="up">
                <CalendarIcon /> {saveDateLabel}
              </a>
            )}
          </section>
        )}

        {/* 8 — events */}
        {events.length > 0 && (
          <section className="fl-events" data-section="acara">
            <div className="fl-events__head">
              {eventsTitle && (
                <h2 className="fl-label" data-fl-reveal="up">
                  {eventsTitle}
                </h2>
              )}
              {eventsKicker && (
                <p className="fl-events__kicker" data-fl-reveal="up">
                  {eventsKicker}
                </p>
              )}
              {eventsNote && (
                <p className="fl-events__note" data-fl-reveal="up">
                  {eventsNote}
                </p>
              )}
            </div>
            <div className="fl-events__list">
              {events.map((event, index) => (
                <article className="fl-event" key={`${event.name || "event"}-${index}`} data-fl-reveal="up" style={{ "--fl-delay": `${Math.min(index * 0.06, 0.18)}s` } as CSSProperties}>
                  <img className="fl-event__branch" src={FLOREA_ASSETS.hangingBranch} alt="" loading="lazy" draggable={false} />
                  <img className="fl-event__tree fl-event__tree--a" src={FLOREA_ASSETS.treeLeft} alt="" loading="lazy" draggable={false} />
                  <img className="fl-event__tree fl-event__tree--b" src={FLOREA_ASSETS.treeLeft} alt="" loading="lazy" draggable={false} />
                  <div className="fl-event__garden" aria-hidden="true">
                    <img className="fl-event__tree5" src={FLOREA_ASSETS.tree5} alt="" loading="lazy" draggable={false} />
                    <img className="fl-event__tree9 fl-event__tree9--a" src={FLOREA_ASSETS.tree9} alt="" loading="lazy" draggable={false} />
                    <img className="fl-event__tree9 fl-event__tree9--b" src={FLOREA_ASSETS.tree9} alt="" loading="lazy" draggable={false} />
                    <img className="fl-event__tree4" src={FLOREA_ASSETS.tree4} alt="" loading="lazy" draggable={false} />
                    <img className="fl-event__arch" src={FLOREA_ASSETS.arch} alt="" loading="lazy" draggable={false} />
                    <img className="fl-event__bush2" src={FLOREA_ASSETS.bushRow} alt="" loading="lazy" draggable={false} />
                    <img className="fl-event__bush7" src={FLOREA_ASSETS.bush7} alt="" loading="lazy" draggable={false} />
                    <img className="fl-event__bush10" src={FLOREA_ASSETS.bush10} alt="" loading="lazy" draggable={false} />
                    <img className="fl-event__flowerbed" src={FLOREA_ASSETS.flowerBed} alt="" loading="lazy" draggable={false} />
                    <img className="fl-event__rabbit" src={FLOREA_ASSETS.rabbit} alt="" loading="lazy" draggable={false} />
                    <img className="fl-event__grass" src={FLOREA_ASSETS.grassStrip} alt="" loading="lazy" draggable={false} />
                    <img className="fl-event__grassfield" src={FLOREA_ASSETS.grassField} alt="" loading="lazy" draggable={false} />
                  </div>
                  <div className="fl-event__body">
                    {event.name && <h3>{event.name}</h3>}
                    {event.date && <p className="fl-event__date">{formatDate(event.date, lang).toUpperCase()}</p>}
                    {event.time && <p className="fl-event__time">{event.time}</p>}
                    <div className="fl-event__rule" aria-hidden="true">
                      <i />
                      <span aria-hidden="true"><CalendarIcon /></span>
                      <i />
                    </div>
                    {event.venue && <p className="fl-event__venue">{event.venue}</p>}
                    {event.address && <p className="fl-event__address">{event.address}</p>}
                    {event.maps_url && (
                      <a className="fl-btn fl-event__map" href={event.maps_url} target="_blank" rel="noopener noreferrer">
                        <span aria-hidden="true"><PinIcon /></span> {mapsLabel}
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* 9 — rundown */}
        {rundown.length > 0 && (
          <section className="fl-rundown" data-section="rundown">
            <h2 className="fl-label" data-fl-reveal="up">
              {rundownTitle}
            </h2>
            <p className="fl-rundown__kicker" data-fl-reveal="up">
              {rundownKicker}
              {dateShort ? ` · ${dateShort}` : ""}
            </p>
            {rundownIntro && (
              <p className="fl-rundown__intro" data-fl-reveal="up">
                {rundownIntro}
              </p>
            )}
            <ol className="fl-rundown__list">
              {rundown.map((row, index) => (
                <li key={`${row.time || "row"}-${index}`} data-fl-reveal="up" style={{ "--fl-delay": `${Math.min(index * 0.04, 0.2)}s` } as CSSProperties}>
                  <span className="fl-rundown__time">{row.time}</span>
                  <span className="fl-rundown__dot" aria-hidden="true" />
                  <span className="fl-rundown__rule" aria-hidden="true" />
                  <span className="fl-rundown__desc">{row.description}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* 10 — dress code */}
        {hasDresscode && (
          <section className="fl-dress" data-section="dresscode">
            <h2 className="fl-label fl-dress__title" data-fl-reveal="up">
              {dressKicker}
            </h2>
            <img className="fl-dress__icon" src={FLOREA_ASSETS.dressIcon} alt="" loading="lazy" draggable={false} />
            {dressTitle && (
              <p className="fl-dress__name" data-fl-reveal="up">
                {dressTitle}
              </p>
            )}
            {dressBody && <p className="fl-dress__body" data-fl-reveal="up">{dressBody}</p>}
            {dressColors.length > 0 && (
              <ul className="fl-swatches">
                {dressColors.map((color, index) => (
                  <li key={`${color.hex || color.name}-${index}`} data-fl-reveal="zoom" style={{ "--fl-delay": `${Math.min(index * 0.05, 0.2)}s` } as CSSProperties}>
                    <i style={{ background: color.hex || "transparent" }} aria-hidden="true" />
                    {color.name && <span>{color.name}</span>}
                  </li>
                ))}
              </ul>
            )}
            <img className="fl-dress__bridge" src={FLOREA_ASSETS.bridgeKoi} alt="" loading="lazy" draggable={false} />
          </section>
        )}

        {/* 11 — turut mengundang */}
        {honored.length > 0 && (
          <section className="fl-inviting" data-section="inviting">
            <div className="fl-inviting__ornaments" aria-hidden="true">
            <img className="fl-inviting__flower fl-inviting__flower--l" src={FLOREA_ASSETS.flowers} alt="" loading="lazy" draggable={false} />
            <img className="fl-inviting__flower fl-inviting__flower--r" src={FLOREA_ASSETS.flowers} alt="" loading="lazy" draggable={false} />
            <img className="fl-inviting__grass fl-inviting__grass--l" src={FLOREA_ASSETS.grassField} alt="" loading="lazy" draggable={false} />
            <img className="fl-inviting__grass fl-inviting__grass--r" src={FLOREA_ASSETS.grassField} alt="" loading="lazy" draggable={false} />
            <img className="fl-inviting__center" src={FLOREA_ASSETS.flowerBed} alt="" loading="lazy" draggable={false} />
          </div>
            <h2 className="fl-script" data-fl-reveal="up">
              {invitingTitle}
            </h2>
            <p className="fl-inviting__intro" data-fl-reveal="up">
              {invitingIntro}
            </p>
            <ul className="fl-inviting__list">
              {honored.map((family, index) => (
                <li key={`${family}-${index}`} data-fl-reveal="up" style={{ "--fl-delay": `${Math.min(index * 0.04, 0.2)}s` } as CSSProperties}>
                  {family}
                </li>
              ))}
            </ul>
            </section>
        )}

        {/* 12 — the couple's film + livestream */}
        {(hasVideo || hasLive) && (
          <section className="fl-film" data-section="video">
            <img className="fl-film__bg" src={FLOREA_ASSETS.clouds} alt="" aria-hidden="true" loading="lazy" draggable={false} />
            <h2 className="fl-script" data-fl-reveal="up">
              {videoTitle}
            </h2>
            {videoIntro && <p className="fl-film__intro" data-fl-reveal="up">{videoIntro}</p>}
            {hasVideo && film && (
              <div className="fl-film__stage" ref={filmRef} data-fl-reveal="up" style={current ? { backgroundImage: `url(${current})` } : undefined}>
                {filmOn && film.kind === "file" ? (
                  <video src={film.src} controls autoPlay muted playsInline poster={current} onLoadedData={() => setFilmReady(true)} />
                ) : filmOn && film.kind === "embed" ? (
                  <iframe
                    src={film.src}
                    title={videoTitle || coupleLabel}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    onLoad={() => setFilmReady(true)}
                  />
                ) : null}
                {!filmReady && (
                  <button type="button" className="fl-film__play" onClick={() => setFilmOn(true)} aria-label={t("playFilm", lang)}>
                    <span aria-hidden="true">▶</span>
                  </button>
                )}
              </div>
            )}
            {hasLive && (
              <div className="fl-live" data-fl-reveal="up">
                <h3 className="fl-label">{liveTitle}</h3>
                {profile.livestream?.description && <p>{profile.livestream.description}</p>}
                <a className="fl-btn" href={live?.url} target="_blank" rel="noopener noreferrer">
                  <span aria-hidden="true">▶</span> {liveCta}
                </a>
              </div>
            )}
          </section>
        )}

        {/* 13 — gallery */}
        {gallery.length > 0 && (
          <section className="fl-gallery" data-section="galeri">
            <img className="fl-gallery__cliff" src={FLOREA_ASSETS.cliff} alt="" aria-hidden="true" loading="lazy" draggable={false} />
            <h2 className="fl-script" data-fl-reveal="up">
              {galleryTitle}
            </h2>
            {galleryIntro && <p className="fl-gallery__intro" data-fl-reveal="up">{galleryIntro}</p>}
            <div className="fl-gallery__stage" data-fl-reveal="up">
              <button type="button" className="fl-gallery__nav fl-gallery__nav--prev" aria-label={t("previousPhoto", lang)} onClick={() => stepGallery(-1)}>
                ‹
              </button>
              <button type="button" className="fl-gallery__main" onClick={() => setLightbox(galleryIndex)} aria-label={tf("openPhoto", lang, { n: galleryIndex + 1, total: gallery.length })}>
                <img src={current} alt="" loading="lazy" draggable={false} />
              </button>
              <button type="button" className="fl-gallery__nav fl-gallery__nav--next" aria-label={t("nextPhoto", lang)} onClick={() => stepGallery(1)}>
                ›
              </button>
            </div>
            <div className="fl-gallery__thumbs">
              {gallery.map((photo, index) => (
                <button
                  type="button"
                  key={`${photo}-${index}`}
                  className={index === galleryIndex ? "is-active" : undefined}
                  onClick={() => setGalleryIndex(index)}
                  aria-label={lang === "en" ? `Photo ${index + 1}` : `Foto ${index + 1}`}
                >
                  <img src={photo} alt="" loading="lazy" draggable={false} />
                </button>
              ))}
            </div>
          </section>
        )}

        {/* 14 — gift */}
        {hasGift && (
          <section className="fl-gift" data-section="gift">
            <img className="fl-gift__branch fl-gift__branch--l" src={FLOREA_ASSETS.hangingBranch} alt="" aria-hidden="true" loading="lazy" draggable={false} />
            <img className="fl-gift__branch fl-gift__branch--r" src={FLOREA_ASSETS.hangingBranch} alt="" aria-hidden="true" loading="lazy" draggable={false} />
            <h2 className="fl-label" data-fl-reveal="up">
              {giftTitle}
            </h2>
            {giftIntro && <p className="fl-gift__intro" data-fl-reveal="up">{giftIntro}</p>}
            {giftWish && <p className="fl-gift__wish" data-fl-reveal="up">{giftWish}</p>}
            {accounts.length > 0 && (
              <button type="button" className="fl-btn fl-gift__toggle" onClick={() => setGiftOpen((value) => !value)} aria-expanded={giftOpen}>
                <span aria-hidden="true">🎁</span> {giftOpen ? (lang === "en" ? "Hide details" : "Sembunyikan detail") : (lang === "en" ? "Wedding Gift" : "Tanda Kasih")}
              </button>
            )}
            {accounts.length > 0 && (
              <div className={`fl-gift__details${giftOpen ? " is-open" : ""}`}>
                {accounts.map((account, index) => (
                  <article className="fl-account" key={`${account.account_number || "account"}-${index}`}>
                    <p className="fl-account__provider">{account.provider_name}</p>
                    <p className="fl-account__number">{account.account_number}</p>
                    <p className="fl-account__name">{account.account_name}</p>
                    <button type="button" className="fl-account__copy" onClick={() => copyText(account.account_number || "", accountToast)}>
                      <span aria-hidden="true">⎘</span> {accountButton}
                    </button>
                  </article>
                ))}
                {giftAddress && (
                  <article className="fl-address">
                    {profile.gift_address_name && <p className="fl-address__name">{profile.gift_address_name}</p>}
                    <p className="fl-address__text">{giftAddress}</p>
                    <button type="button" className="fl-account__copy" onClick={() => copyText(giftAddress, addressToast)}>
                      <span aria-hidden="true">⎘</span> {addressButton}
                    </button>
                  </article>
                )}
              </div>
            )}
            <img className="fl-gift__stream" src={FLOREA_ASSETS.stream} alt="" aria-hidden="true" loading="lazy" draggable={false} />
          </section>
        )}

        {/* 15 — wishes */}
        {wishesOn && (
          <section className="fl-wishes" data-section="wishes">
            <figure className="fl-wishes__photo" data-fl-reveal="up">
              <img src={wishesPhoto} alt="" loading="lazy" draggable={false} />
              <img className="fl-wishes__flower" src={FLOREA_ASSETS.daisyRow} alt="" aria-hidden="true" loading="lazy" draggable={false} />
            </figure>
            <h2 className="fl-script" data-fl-reveal="up">
              {wishesTitle}
            </h2>
            <p className="fl-wishes__intro" data-fl-reveal="up">
              {wishesIntro}
            </p>
            <Wishes
              weddingProfileId={profile.wedding_profile_id}
              guestId={profile.guest_id}
              guestName={profile.guest_name}
              guestLinkStrict={profile.guest_link_strict}
              coupleName={coupleLabel}
              copy={wishCopy}
              language={lang}
            />
          </section>
        )}

        {/* 16 — closing */}
        <footer className="fl-closing" data-section="closing">
          <div className="fl-divider fl-closing__dividerTop" aria-hidden="true">
            <img src={FLOREA_ASSETS.divider} alt="" loading="lazy" draggable={false} />
          </div>
          <div className="fl-closing__trees" aria-hidden="true">
            <img src={FLOREA_ASSETS.treeCanopy} alt="" loading="lazy" draggable={false} />
            <img src={FLOREA_ASSETS.treeCanopy} alt="" loading="lazy" draggable={false} />
          </div>
          {closingMessage && <p className="fl-closing__message" data-fl-reveal="up">{closingMessage}</p>}
          <p className="fl-closing__names" data-fl-reveal="up">
            {coupleLabel}
          </p>
          {dateLong && <p className="fl-closing__date">{dateLong}</p>}
          <img className="fl-closing__waterfall" src={FLOREA_ASSETS.waterfall} alt="" loading="lazy" draggable={false} data-fl-reveal="fade" />

          <div className="fl-divider" aria-hidden="true">
            <img src={FLOREA_ASSETS.divider} alt="" loading="lazy" draggable={false} />
          </div>
          <div className="fl-footer">
            <a className="fl-footer__link" href={waHref} target="_blank" rel="noopener noreferrer" aria-label={t("contactWhatsapp", lang)}>
              <BrandFooterMark
                profile={profile}
                fallbackLogo={ASSETS.galeriEnvelope.aksaraaLogo}
                badgeClassName="fl-footer__badge"
                ctaClassName="fl-footer__cta"
              >
                {profile.brand ? `Wedding by ${profile.brand.name}` : "Wedding by Aksaraa"}
              </BrandFooterMark>
            </a>
            <p className="fl-footer__text">
              © {new Date().getFullYear()} {coupleLabel}. {t("allRightsReserved", lang)}
            </p>
          </div>
        </footer>
      </main>

      {opened && trackUrl && (
        <button
          type="button"
          className="fl-music"
          onClick={toggleMusic}
          aria-label={playing ? (lang === "en" ? "Pause the music" : "Jeda musik") : (lang === "en" ? "Play the music" : "Putar musik")}
          aria-pressed={playing}
        >
          {playing ? <span className="fl-music__pause" aria-hidden="true">❚❚</span> : <span className="fl-music__play" aria-hidden="true">▶</span>}
        </button>
      )}

      {lightbox !== null && gallery[lightbox] && (
        <div className="fl-lightbox" role="dialog" aria-modal="true" aria-label={t("photoViewer", lang)} onClick={() => setLightbox(null)}>
          <button type="button" className="fl-lightbox__close" aria-label={t("close", lang)} onClick={() => setLightbox(null)}>
            ×
          </button>
          {gallery.length > 1 && (
            <button type="button" className="fl-lightbox__nav fl-lightbox__nav--prev" aria-label={t("previousPhoto", lang)} onClick={(event) => { event.stopPropagation(); stepGallery(-1) }}>
              ‹
            </button>
          )}
          <img src={gallery[lightbox]} alt="" onClick={(event) => event.stopPropagation()} />
          {gallery.length > 1 && (
            <button type="button" className="fl-lightbox__nav fl-lightbox__nav--next" aria-label={t("nextPhoto", lang)} onClick={(event) => { event.stopPropagation(); stepGallery(1) }}>
              ›
            </button>
          )}
          <span className="fl-lightbox__count" aria-hidden="true">
            {lightbox + 1} / {gallery.length}
          </span>
        </div>
      )}

      {toast && <div className="fl-toast" role="status">{toast}</div>}

      {showGuestDock && (
        <InvitationOverlay
          guestId={profile.guest_id}
          guestSlug={profile.guest_slug}
          allowFlexibleRsvp={profile.guest_link_strict === false}
          guestName={profile.guest_name || GUEST_FALLBACK}
          coupleName={coupleLabel}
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
      )}
    </div>
  )
}
