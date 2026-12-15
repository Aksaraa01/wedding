"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import type { TemplateProps } from "@/types/template"
import { ASSETS } from "@/lib/assets"
import { resolveCoupleName, resolveCoupleShortName } from "@/lib/coupleName"
import { formatDate, normalizeLanguage, t } from "@/lib/i18n"
import InvitationOverlay from "@/components/InvitationOverlay"
import { countdownTarget, coverPhoto, gcalLink, groomPhoto, bridePhoto, photoList, videoSource } from "../shared/lib"
import Cover from "./sections/Cover"
import Backdrop from "./sections/Backdrop"
import Welcome from "./sections/Welcome"
import Opening from "./sections/Opening"
import Couple from "./sections/Couple"
import Countdown from "./sections/Countdown"
import PhotoBand from "./sections/PhotoBand"
import Event from "./sections/Event"
import Inviting from "./sections/Inviting"
import Rundown from "./sections/Rundown"
import Dresscode from "./sections/Dresscode"
import GiftTeaser from "./sections/GiftTeaser"
import GiftModal from "./sections/GiftModal"
import Story from "./sections/Story"
import Livestream from "./sections/Livestream"
import VideoGallery from "./sections/VideoGallery"
import WishesSection from "./sections/WishesSection"
import Closing from "./sections/Closing"
import Footer from "./sections/Footer"
import { DividerA, DividerB, DividerC, DividerD, DividerE, DividerF } from "./sections/Dividers"
import "./romano-vendor.css"
import "./romano.css"

const INTRO_MS = 3000
// The reference's opening film is theme art, not the couple's prewedding video:
// it always plays behind the welcome panel. `profile.video_url` feeds only the
// "Prewedding Video" section further down.
const OPENING_FILM = "/templates/romano/opening.mp4"
const MAX_GALLERY = 24

function pad2(n: number) {
  return String(n).padStart(2, "0")
}

function parseDate(value?: string | null): Date | null {
  const raw = String(value || "").trim()
  if (!raw) return null
  const m = raw.match(/^(\d{4})-(\d{2})-(\d{2})/)
  const d = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(raw)
  return isNaN(d.getTime()) ? null : d
}

function dottedDate(value?: string | null): string {
  const d = parseDate(value)
  if (!d) return ""
  return `${pad2(d.getDate())} . ${pad2(d.getMonth() + 1)} . ${pad2(d.getFullYear() % 100)}`
}

function instagramUrl(handle?: string | null): string | undefined {
  const raw = (handle || "").trim()
  if (!raw) return undefined
  if (/^https?:\/\//i.test(raw)) return raw
  return `https://instagram.com/${raw.replace(/^@+/, "").replace(/\s+/g, "")}`
}

function parentsLine(parents: string | undefined, relationKey: "sonOf" | "daughterOf", lang: "id" | "en"): string {
  const raw = (parents || "").trim()
  if (!raw) return ""
  // A couple may type the relationship themselves ("Putri dari Bapak …").
  if (/^(putra|putri|anak|son|daughter|child|bapak|ibu|mr\.|mrs\.)\b/i.test(raw)) return raw
  return `${t(relationKey, lang)} ${raw}`
}

function eventName(name: string | undefined, lang: "id" | "en"): string {
  const value = (name || "").trim()
  return value || t("weddingEventFallback", lang)
}

export default function Romano(profile: TemplateProps) {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [introDone, setIntroDone] = useState(false)
  const [introPct, setIntroPct] = useState(0)
  const [opened, setOpened] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [giftOpen, setGiftOpen] = useState(false)
  const [lightbox, setLightbox] = useState<number | null>(null)
  const [now, setNow] = useState<number | null>(null)

  const lang = normalizeLanguage(profile.language)
  const tc = profile.template_content || {}
  const gates = profile.feature_gates || {}
  const coupleShort = resolveCoupleShortName(profile) || t("theWeddingOf", lang)
  const coupleFull = resolveCoupleName(profile) || coupleShort
  const groomName = (profile.groom_name || "").trim()
  const brideName = (profile.bride_name || "").trim()
  const groomFull = (profile.groom_full_name || groomName).trim()
  const brideFull = (profile.bride_full_name || brideName).trim()

  /* --------------------------------------------------------------- copy */
  const copy = {
    coverKicker: tc.cover_kicker || (lang === "en" ? "The Wedding of" : "Pernikahan"),
    openLabel: tc.open_button || (lang === "en" ? "Open Invitation" : "Buka Undangan"),
    dear: lang === "en" ? "Dear," : "Kepada Yth.,",
    guest: (profile.guest_name || "").trim() || t("guestHonored", lang),
    welcomeAnd: lang === "en" ? "and" : "dan",
    openingTitle: tc.quote_title || (lang === "en" ? "Endless Love" : "Cinta yang Abadi"),
    openingQuote:
      (profile.quote_text || "").trim() ||
      (lang === "en"
        ? "What greater thing is there for two human souls than to feel that they are joined for life — to strengthen each other in every labour, to rest on each other in every sorrow, and to walk together until the very last parting."
        : "Tidak ada yang lebih indah daripada dua jiwa yang dipersatukan untuk seumur hidup — saling menguatkan dalam setiap usaha, saling menopang dalam setiap duka, dan saling menemani hingga akhir perjalanan."),
    openingSource: (profile.quote_source || "").trim(),
    mempelaiTitle: tc.mempelai_title || (lang === "en" ? "Groom & Bride" : "Kedua Mempelai"),
    mempelaiIntro:
      tc.profiles_intro ||
      (lang === "en"
        ? "The pleasure of your company is requested at the marriage of"
        : "Dengan penuh rasa hormat, kami mengundang Anda untuk menghadiri pernikahan"),
    countdownTitle: tc.countdown_title || (lang === "en" ? "Count the Date" : "Menuju Hari Bahagia"),
    saveDate: tc.save_date_label || (lang === "en" ? "Save the Date" : "Simpan Tanggal"),
    invitingTitle: tc.inviting_title || (lang === "en" ? "With the Blessing of" : "Turut Mengundang"),
    invitingIntro:
      tc.inviting_intro ||
      (lang === "en"
        ? "With deepest gratitude, we also invite our beloved family and friends:"
        : "Dengan penuh rasa syukur, kami turut mengundang keluarga dan sahabat tercinta:"),
    rundownTitle: tc.rundown_title || (lang === "en" ? "Order of Events" : "Susunan Acara"),
    rundownIntro:
      tc.rundown_intro ||
      (lang === "en"
        ? "We would be delighted to have you join us for the following programme."
        : "Kami akan senang bila Anda berkenan hadir mengikuti rangkaian acara kami."),
    dresscodeTitle: tc.dresscode_title || (lang === "en" ? "Dress Code" : "Tema Busana"),
    dresscodeIntro:
      tc.dresscode_intro ||
      (lang === "en"
        ? "We kindly request our favourite people to dress in our colour palette on our special day."
        : "Dengan senang hati, kami mengundang Anda untuk memakai palet warna berikut pada hari istimewa kami."),
    giftTitle: tc.gift_intro_title || (lang === "en" ? "Wedding Gift" : "Tanda Kasih"),
    giftIntro:
      tc.gift_intro_description ||
      (lang === "en"
        ? "Your presence is a present in itself. But if you do wish to give us something else, please tap the button below for further information."
        : "Kehadiran Anda adalah hadiah terindah bagi kami. Namun apabila Anda ingin memberikan tanda kasih, silakan ketuk tombol di bawah ini."),
    giftButton: tc.gift_button || (lang === "en" ? "Wedding Gift" : "Tanda Kasih"),
    giftPopupIntro:
      tc.gift_popup_intro ||
      (lang === "en"
        ? "Please send a gift via the following account number, digital wallet or shipping address:"
        : "Anda dapat mengirimkan tanda kasih melalui rekening, dompet digital, atau alamat pengiriman berikut:"),
    addressTitle: tc.gift_address_note || (lang === "en" ? "Gift Delivery Address" : "Alamat Pengiriman Hadiah"),
    storyTitle: tc.love_story_title || (lang === "en" ? "Our Love Story" : "Perjalanan Cinta"),
    livestreamTitle: tc.livestream_title || (lang === "en" ? "Live Streaming" : "Siaran Langsung"),
    livestreamIntro:
      tc.livestream_intro ||
      (lang === "en"
        ? "We invite those of you who cannot attend in person to join our special moment through a virtual live stream by clicking the following:"
        : "Bagi Anda yang tidak dapat hadir secara langsung, kami mengundang Anda untuk turut menyaksikan momen istimewa kami melalui siaran langsung berikut:"),
    livestreamCta: tc.livestream_cta || (lang === "en" ? "Live Streaming" : "Siaran Langsung"),
    videoTitle: tc.video_title || (lang === "en" ? "Prewedding Video" : "Video"),
    videoIntro:
      tc.video_intro ||
      (lang === "en"
        ? "If there are any problems when playing the video above, please press the button below."
        : "Jika video di atas tidak dapat diputar, silakan gunakan tombol di bawah ini."),
    videoPlay: tc.video_caption || (lang === "en" ? "Play Video" : "Putar Video"),
    galleryTitle: tc.gallery_title || (lang === "en" ? "Our Moments" : "Momen Kami"),
    galleryQuote:
      tc.gallery_quote ||
      (lang === "en"
        ? "Happy marriages begin when we marry the ones we love, and they blossom when we love the ones we marry."
        : "Pernikahan yang bahagia dimulai ketika kita menikah dengan orang yang kita cintai, dan akan terus berbunga ketika kita merawat cinta itu setiap hari."),
    wishesTitle: tc.wishes_title || (lang === "en" ? "Best Wishes" : "Doa & Ucapan"),
    wishesIntro:
      tc.wishes_intro ||
      (lang === "en"
        ? "Leave us your beautiful wishes and most sincere prayers here as we are so excited to embark on this new journey together:"
        : "Tinggalkan doa dan ucapan terbaik Anda untuk kami, karena kami sangat bahagia menyambut awal perjalanan baru ini bersama:"),
    wishesNameLabel: tc.wishes_name_label || (lang === "en" ? "Name" : "Nama"),
    wishesNamePlaceholder: tc.wishes_name_placeholder || (lang === "en" ? "Your name" : "Nama Anda"),
    wishesMessageLabel: tc.wishes_message_label || (lang === "en" ? "Your Best Wishes" : "Ucapan Terbaik Anda"),
    wishesMessagePlaceholder:
      tc.wishes_message_placeholder || (lang === "en" ? "Write your wishes and prayers…" : "Tuliskan doa dan ucapan Anda…"),
    wishesSubmit: tc.wishes_submit || (lang === "en" ? "Send Wishes" : "Kirim Ucapan"),
    wishesEmpty: tc.wishes_empty || (lang === "en" ? "No wishes yet. Be the first." : "Belum ada ucapan. Jadilah yang pertama."),
    closingTitle: tc.closing_title || (lang === "en" ? "Thank You" : "Terima Kasih"),
    closingMessage:
      tc.closing_message ||
      (lang === "en"
        ? "It is a pleasure and honour for us if you are willing to attend and give us your blessing."
        : "Merupakan suatu kebahagiaan dan kehormatan bagi kami apabila Anda berkenan hadir dan memberikan doa restu kepada kami."),
    mapLabel: tc.maps_label || (lang === "en" ? "View Location" : "Lihat Lokasi"),
    copyLabel: t("copy", lang),
    copiedLabel: t("copied", lang),
    closeLabel: t("close", lang),
    aksaraa: t("weddingByAksaraa", lang),
    aksaraaCta: t("weddingByAksaraa", lang),
  }

  /* --------------------------------------------------------------- media */
  const cover = coverPhoto(profile)
  const coverSlots = photoList(profile.cover_photos)
  const gallery = useMemo(
    () => photoList(profile.gallery_photos).slice(0, MAX_GALLERY),
    [profile.gallery_photos]
  )
  // Cover slots are semantic: 0 cover, 1 desktop backdrop, 2 quote portrait,
  // 3 full-bleed band after the countdown, 4 band after the gallery,
  // 5 closing portrait. Empty slots fall back to the gallery.
  const backdropPhoto = coverSlots[1] || gallery[0] || cover
  const heroPhoto = coverSlots[2] || gallery[0] || cover
  const photoBandA = coverSlots[3] || gallery[0] || cover
  const photoBandB = coverSlots[4] || gallery[1] || photoBandA
  const closingPhoto = coverSlots[5] || gallery[0] || cover

  const rawVideoUrl = (profile.video_url || "").trim()
  // Local assets (demo/template preview) are root-relative; the shared helper
  // only accepts absolute URLs, so allow a local mp4/webm here as well.
  const video =
    videoSource(rawVideoUrl) ||
    (rawVideoUrl.startsWith("/") && /\.(mp4|webm|mov|m4v|ogv)(\?|#|$)/i.test(rawVideoUrl)
      ? { kind: "file" as const, src: rawVideoUrl }
      : null)
  const videoEnabled = !!video && gates.video !== false && profile.video_section_visible !== false
  const videoUrl = videoEnabled ? video!.src : ""
  const welcomeVideo = OPENING_FILM
  const welcomePoster = "/templates/romano/rome-fallback-revisi-2.webp"

  /* -------------------------------------------------------------- events */
  const sessions = Array.isArray(profile.sessions) ? profile.sessions : []
  const events = sessions.map((session) => ({
    name: eventName(session.name, lang),
    date: formatDate(session.date, lang),
    time: (session.time || "").trim(),
    venue: (session.venue || "").trim(),
    address: (session.address || "").trim(),
    mapsUrl: (session.maps_url || "").trim(),
  }))
  const firstSession = sessions[0]
  const calendarUrl = gcalLink(firstSession, groomName || coupleShort, brideName)

  const target = countdownTarget(sessions, profile.estimated_wedding_date)
  const targetMs = target ? target.getTime() : null

  const countdownCells = useMemo(() => {
    const diff = targetMs === null ? 0 : Math.max(0, targetMs - (now ?? targetMs))
    const values = [
      Math.floor(diff / 86_400_000),
      Math.floor((diff / 3_600_000) % 24),
      Math.floor((diff / 60_000) % 60),
      Math.floor((diff / 1000) % 60),
    ]
    const labels = [t("days", lang), t("hours", lang), t("minutes", lang), t("seconds", lang)]
    return values.map((value, i) => ({ value: pad2(value), label: labels[i] }))
  }, [targetMs, now, lang])

  /* ---------------------------------------------------------- gate checks */
  const stories =
    gates.story !== false && profile.story_visible !== false
      ? (profile.stories || []).filter((story) => (story.title || story.description || story.image_url))
      : []
  const storyPhotos = stories.map((story) => story.image_url).filter(Boolean) as string[]
  const inviting =
    gates.inviting_families !== false && profile.inviting_families_visible !== false
      ? (profile.inviting_families || []).map((name) => String(name).trim()).filter(Boolean)
      : []
  const rundown =
    profile.rundown_visible !== false
      ? (profile.rundown || []).filter((row) => (row.time || row.description || "").trim())
      : []
  const dresscodeColors = profile.dresscode?.colors?.filter((color) => color?.hex) || []
  const showDresscode = profile.dresscode_visible !== false && dresscodeColors.length > 0
  const accounts = (profile.gift_section_visible !== false ? profile.gift_accounts || [] : []).filter(
    (account) => (account.account_number || "").trim() || (account.provider_name || "").trim()
  )
  const giftAddress = gates.gift_address !== false ? (profile.gift_address || "").trim() : ""
  const hasGift = accounts.length > 0 || !!giftAddress
  const wishesOn = profile.wish_section_visible !== false
  const livestream = profile.livestream
  const livestreamUrl = profile.livestream_visible !== false ? (livestream?.url || "").trim() : ""
  const dresscodeTitle = (profile.dresscode?.title || "").trim() || copy.dresscodeTitle
  const dresscodeIntro = (profile.dresscode?.description || "").trim() || copy.dresscodeIntro

  /* --------------------------------------------------------------- music */
  const trackUrl = profile.track_url || (profile.template_demo ? ASSETS.defaultMusic : "")

  const playMusic = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    void audio
      .play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false))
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
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "auto" })
  }, [playMusic])

  useEffect(() => {
    const step = 100 / (INTRO_MS / 120)
    const tick = window.setInterval(() => {
      setIntroPct((value) => (value >= 100 ? 100 : Math.min(100, value + step)))
    }, 120)
    const id = window.setTimeout(() => setIntroDone(true), INTRO_MS)
    return () => {
      window.clearInterval(tick)
      window.clearTimeout(id)
    }
  }, [])

  useEffect(() => {
    if (!opened) return
    const audio = audioRef.current
    if (audio) audio.addEventListener("play", () => setPlaying(true))
    const onPause = () => setPlaying(false)
    audio?.addEventListener("pause", onPause)
    return () => {
      audio?.removeEventListener("pause", onPause)
    }
  }, [opened])

  useEffect(() => {
    if (targetMs === null) return
    const tick = () => setNow(Date.now())
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [targetMs])

  /* ------------------------------------------------------------- reveals */
  // Elementor reveals an element when it arrives in the viewport by adding
  // `.animated <animation-name>` and dropping `.elementor-invisible`. A scroll
  // pass (rAF-coalesced) is used instead of a single IntersectionObserver: the
  // page is one long column whose height changes as images load, and a missed
  // intersection would leave a section permanently hidden.
  useEffect(() => {
    const root = rootRef.current
    if (!root || !opened) return
    const els = Array.from(root.querySelectorAll<HTMLElement>("[data-anim], .elementor-invisible"))
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const instant = reduce
    const previewCap = profile.preview_mode ? 500 : Number.POSITIVE_INFINITY
    for (const el of els) {
      // The reference reveals the welcome copy at the end of the film
      // (`_animation_delay:16000`); keep that timing on every surface,
      // including the editor preview, so the panel reads like the reference
      // (curtains → film → names).
      const opening = el.closest(".elementor-element-369495d8")
      const delay = Number(el.dataset.delay || 0)
      el.style.animationDelay = `${opening ? delay : Math.min(delay, previewCap)}ms`
    }
    const reveal = (el: HTMLElement) => {
      if (el.dataset.revealed === "1") return
      el.dataset.revealed = "1"
      const name = el.dataset.anim
      // `animated` also drives the theme's own compound motions
      // (`.bg-house.zoom-out.animated img`, `.ftr-img-1.scale-up.animated img`).
      el.classList.add("animated")
      if (name) el.classList.add(name)
      el.classList.remove("elementor-invisible")
    }
    if (instant) {
      els.forEach(reveal)
      return
    }
    let frame = 0
    const pass = () => {
      frame = 0
      const vh = window.innerHeight || document.documentElement.clientHeight
      for (const el of els) {
        if (el.dataset.revealed === "1") continue
        const rect = el.getBoundingClientRect()
        if (rect.top < vh * 0.97 && rect.bottom > -40) reveal(el)
      }
    }
    const schedule = () => {
      if (frame) return
      frame = window.requestAnimationFrame(pass)
    }
    pass()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    const timer = window.setInterval(schedule, 1500)
    return () => {
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
      window.clearInterval(timer)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [opened, profile.preview_mode, profile.template_demo])

  /* ------------------------------------------------------------ lightbox */
  useEffect(() => {
    if (lightbox === null) return
    const onKey = (event: KeyboardEvent) => {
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
    !giftOpen &&
    (!!profile.guest_id || (profile.guest_link_strict === false && !!profile.guest_slug)) &&
    !!profile.wedding_profile_id

  const openPhotoLabel = (n: number, total: number) =>
    t("openPhoto", lang).replace("{n}", String(n)).replace("{total}", String(total))

  return (
    <div ref={rootRef} className={`elementor romano-root${opened ? " is-open" : " is-locked"}`}>
      {!introDone ? (
        <div className="romano-intro" aria-hidden>
          <div className="romano-intro__inner">
            <p className="romano-intro__kicker">{t("weddingInvitation", lang)}</p>
            <p className="romano-intro__names">{coupleShort}</p>
            <p className="romano-intro__progress">{Math.floor(introPct)}%</p>
          </div>
        </div>
      ) : null}

      <Cover
        kicker={copy.coverKicker}
        couple={coupleShort}
        dear={copy.dear}
        guest={copy.guest}
        openLabel={copy.openLabel}
        coverUrl={cover}
        onOpen={openInvitation}
      />

      <Backdrop photo={backdropPhoto} texture="/templates/romano/rome-39.webp" />

      <section className="elementor-section elementor-top-section elementor-element elementor-element-88069bd elementor-section-full_width elementor-section-height-min-height elementor-section-items-stretch elementor-section-content-middle elementor-section-height-default">
        <div className="elementor-container elementor-column-gap-default">
          <div className="elementor-column elementor-col-50 elementor-top-column elementor-element elementor-element-2c721b9f side-col">
            <div className="elementor-widget-wrap"></div>
          </div>
          <div className="elementor-column elementor-col-50 elementor-top-column elementor-element elementor-element-10ed04d3 main-col">
            <div className="elementor-widget-wrap elementor-element-populated">
              <Welcome
                kicker={copy.coverKicker}
                groom={groomName || coupleShort}
                and={copy.welcomeAnd}
                bride={brideName || coupleShort}
                date={dottedDate(profile.estimated_wedding_date || firstSession?.date)}
                videoUrl={welcomeVideo}
                videoKind="file"
                poster={welcomePoster}
                started={opened}
              />

              <DividerA />

              <Opening title={copy.openingTitle} quote={copy.openingQuote} source={copy.openingSource} photo={heroPhoto} />

              <Couple
                title={copy.mempelaiTitle}
                intro={copy.mempelaiIntro}
                groom={{
                  name: groomName,
                  fullName: groomFull,
                  parents: parentsLine(profile.groom_parents, "sonOf", lang),
                  instagram: instagramUrl(profile.groom_instagram),
                  photo: groomPhoto(profile.groom_photo_url),
                  side: "groom",
                  parentsLabel: t("sonOf", lang),
                }}
                instagramLabel={t("instagramLabel", lang)}
                bride={{
                  name: brideName,
                  fullName: brideFull,
                  parents: parentsLine(profile.bride_parents, "daughterOf", lang),
                  instagram: instagramUrl(profile.bride_instagram),
                  photo: bridePhoto(profile.bride_photo_url),
                  side: "bride",
                  parentsLabel: t("daughterOf", lang),
                }}
              />

              <DividerB />

              <Countdown
                title={copy.countdownTitle}
                cells={countdownCells}
                calendarUrl={calendarUrl}
                saveLabel={copy.saveDate}
              />

              <PhotoBand photo={photoBandA} variant="a" />

              <DividerC />

              {events.map((event, i) => (
                <Event
                  key={`event-${i}`}
                  name={event.name}
                  date={event.date}
                  time={event.time}
                  venue={event.venue}
                  address={event.address}
                  mapsUrl={event.mapsUrl}
                  mapLabel={copy.mapLabel}
                />
              ))}

              <Inviting title={copy.invitingTitle} intro={copy.invitingIntro} names={inviting} />

              <Rundown title={copy.rundownTitle} intro={copy.rundownIntro} items={rundown} />

              {showDresscode ? (
                <Dresscode title={dresscodeTitle} description={dresscodeIntro} colors={dresscodeColors} />
              ) : null}

              {hasGift ? (
                <GiftTeaser
                  title={copy.giftTitle}
                  intro={copy.giftIntro}
                  buttonLabel={copy.giftButton}
                  onOpen={() => setGiftOpen(true)}
                />
              ) : null}

              {stories.length > 0 ? (
                <Story
                  title={copy.storyTitle}
                  photos={storyPhotos}
                  items={stories.map((story) => ({
                    title: (story.title || "").trim(),
                    description: (story.description || "").trim(),
                  }))}
                />
              ) : null}

              <DividerD />

              {livestreamUrl ? (
                <Livestream
                  title={copy.livestreamTitle}
                  intro={copy.livestreamIntro}
                  buttonLabel={copy.livestreamCta}
                  url={livestreamUrl}
                />
              ) : null}

              <VideoGallery
                showVideo={videoEnabled}
                videoTitle={copy.videoTitle}
                videoIntro={copy.videoIntro}
                videoPlayLabel={copy.videoPlay}
                videoUrl={videoUrl}
                videoHref={(profile.video_url || "").trim() || videoUrl}
                videoThumb={heroPhoto}
                galleryTitle={copy.galleryTitle}
                galleryQuote={copy.galleryQuote}
                photos={gallery}
                eagerPhotos={!!profile.preview_mode || !!profile.template_demo}
                onOpenPhoto={(index) => setLightbox(index)}
                openLabel={openPhotoLabel}
              />

              <PhotoBand photo={photoBandB} variant="b" />

              <DividerE />

              {wishesOn && (
                <WishesSection
                  title={copy.wishesTitle}
                  intro={copy.wishesIntro}
                  copy={{
                    nameLabel: copy.wishesNameLabel,
                    namePlaceholder: copy.wishesNamePlaceholder,
                    messageLabel: copy.wishesMessageLabel,
                    messagePlaceholder: copy.wishesMessagePlaceholder,
                    submit: copy.wishesSubmit,
                    empty: copy.wishesEmpty,
                  }}
                  profile={{
                    weddingProfileId: profile.wedding_profile_id,
                    guestId: profile.guest_id,
                    guestName: profile.guest_name,
                    guestLinkStrict: profile.guest_link_strict,
                    language: lang,
                  }}
                />
              )}

              <Closing title={copy.closingTitle} message={copy.closingMessage} couple={coupleShort} photo={closingPhoto} />

              <DividerF />

              <Footer couple={coupleFull} cta={copy.aksaraa} brand={profile.brand} />
            </div>
          </div>
        </div>
      </section>

      {trackUrl ? (
        <audio ref={audioRef} src={trackUrl} loop preload="metadata" data-warm-audio onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      ) : null}

      <button
        type="button"
        className="romano-audio"
        onClick={toggleMusic}
        aria-label={t(playing ? "pauseMusic" : "playMusic", lang)}
      >
        {playing ? (
          <svg viewBox="0 0 448 512" aria-hidden="true">
            <path d="M144 479H48c-26.5 0-48-21.5-48-48V79c0-26.5 21.5-48 48-48h96c26.5 0 48 21.5 48 48v352c0 26.5-21.5 48-48 48zm304-48V79c0-26.5-21.5-48-48-48h-96c-26.5 0-48 21.5-48 48v352c0 26.5 21.5 48 48 48h96c26.5 0 48-21.5 48-48z" />
          </svg>
        ) : (
          <svg viewBox="0 0 512 512" aria-hidden="true">
            <path d="M470.38 1.51L150.41 96A32 32 0 0 0 128 126.51v261.41A139 139 0 0 0 96 384c-53 0-96 28.66-96 64s43 64 96 64 96-28.66 96-64V214.32l256-75v184.61a138.4 138.4 0 0 0-32-3.93c-53 0-96 28.66-96 64s43 64 96 64 96-28.65 96-64V32a32 32 0 0 0-41.62-30.49z" />
          </svg>
        )}
      </button>

      {giftOpen ? (
        <GiftModal
          title={copy.giftTitle}
          intro={copy.giftPopupIntro}
          accounts={accounts}
          address={giftAddress}
          addressName={profile.gift_address_name}
          addressTitle={copy.addressTitle}
          copyLabel={copy.copyLabel}
          copiedLabel={copy.copiedLabel}
          closeLabel={copy.closeLabel}
          onClose={() => setGiftOpen(false)}
        />
      ) : null}

      {lightbox !== null && gallery[lightbox] ? (
        <div className="romano-lightbox" role="dialog" aria-modal="true" onClick={() => setLightbox(null)}>
          <button type="button" className="romano-lightbox__close" onClick={() => setLightbox(null)} aria-label={t("closeViewer", lang)}>
            ×
          </button>
          {gallery.length > 1 ? (
            <button
              type="button"
              className="romano-lightbox__nav romano-lightbox__nav--prev"
              onClick={(event) => {
                event.stopPropagation()
                setLightbox((i) => (i === null ? i : (i - 1 + gallery.length) % gallery.length))
              }}
              aria-label={t("prevPhoto", lang)}
            >
              ‹
            </button>
          ) : null}
          <img
            className="romano-lightbox__img"
            src={gallery[lightbox]}
            alt=""
            onClick={(event) => event.stopPropagation()}
          />
          {gallery.length > 1 ? (
            <button
              type="button"
              className="romano-lightbox__nav romano-lightbox__nav--next"
              onClick={(event) => {
                event.stopPropagation()
                setLightbox((i) => (i === null ? i : (i + 1) % gallery.length))
              }}
              aria-label={t("nextPhoto", lang)}
            >
              ›
            </button>
          ) : null}
        </div>
      ) : null}

      {showGuestDock ? (
        <InvitationOverlay
          guestId={profile.guest_id}
          guestSlug={profile.guest_slug}
          allowFlexibleRsvp={profile.guest_link_strict === false}
          guestName={profile.guest_name || t("guestHonored", lang)}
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
    </div>
  )
}
