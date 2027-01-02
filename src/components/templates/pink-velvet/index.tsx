"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import BrandFooterMark from "@/components/templates/shared/BrandFooterMark"
import InvitationOverlay from "@/components/InvitationOverlay"
import { ASSETS } from "@/lib/assets"
import { brandWhatsapp } from "@/lib/brandContact"
import { copyPlainText } from "@/lib/clipboard"
import { formatDate } from "@/lib/formatDate"
import { normalizeLanguage, t, tf } from "@/lib/i18n"
import type { TemplateProps } from "@/types/template"
import {
  countdownTarget,
  coverPhoto as coverSlotPhoto,
  flattenPhotos,
  gcalLink,
  initialsGlyphs,
  initialsOf,
  videoSource,
} from "../shared/lib"
import Wishes, { type WishesCopy } from "./Wishes"
import "./pink-velvet.css"

type Lang = "id" | "en"

const A = (name: string) => `/templates/pink-velvet/${name}`

const ART = {
  panel: A("panel.webp"),
  paper: A("paper.webp"),
  wreath: A("wreath.webp"),
  branch: A("branch.webp"),
  separator: A("separator.webp"),
  bismillah: A("bismillah.webp"),
  logo: A("aksaraa-logo.jpg"),
}

const pad2 = (n: number) => String(n).padStart(2, "0")

function longDate(value: string | null | undefined, lang: Lang): string {
  if (!value) return ""
  const raw = String(value).trim()
  const iso = raw.match(/^(\d{4})-(\d{2})-(\d{2})/)?.[0]
  if (iso) return formatDate(iso, lang)
  const d = new Date(raw)
  if (isNaN(d.getTime())) return ""
  return formatDate(`${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`, lang)
}

function dotDate(value: string | null | undefined): string {
  if (!value) return ""
  const raw = String(value).trim()
  const m = raw.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (m) return `${m[3]} . ${m[2]} . ${m[1]}`
  const d = new Date(raw)
  if (isNaN(d.getTime())) return ""
  return `${pad2(d.getDate())} . ${pad2(d.getMonth() + 1)} . ${d.getFullYear()}`
}

function useCountdown(iso?: string, sessions?: TemplateProps["sessions"]) {
  const target = useMemo(() => countdownTarget(sessions, iso), [sessions, iso])
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => {
    if (!target) return
    setNow(Date.now())
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [target])
  if (!target || now === null) return null
  const diff = Math.max(0, target.getTime() - now)
  return {
    d: pad2(Math.floor(diff / 86400000)),
    h: pad2(Math.floor((diff % 86400000) / 3600000)),
    m: pad2(Math.floor((diff % 3600000) / 60000)),
    s: pad2(Math.floor((diff % 60000) / 1000)),
  }
}

type ClockLabels = { days: string; hours: string; minutes: string; seconds: string }

function CountdownClock({
  iso,
  sessions,
  lang,
  labels,
}: {
  iso?: string
  sessions?: TemplateProps["sessions"]
  lang: Lang
  labels: ClockLabels
}) {
  const c = useCountdown(iso, sessions)
  const cells = [
    { key: "d", value: c?.d ?? "00", label: labels.days },
    { key: "h", value: c?.h ?? "00", label: labels.hours },
    { key: "m", value: c?.m ?? "00", label: labels.minutes },
    { key: "s", value: c?.s ?? "00", label: labels.seconds },
  ]
  return (
    <div className="pv-clock" aria-label={t("countdownAria", lang)}>
      {cells.map((cell) => (
        <div className="pv-clock__cell" key={cell.key}>
          <strong>{cell.value}</strong>
          <span>{cell.label}</span>
        </div>
      ))}
    </div>
  )
}

function IconEnvelope() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3.5 7l8.5 6 8.5-6" />
    </svg>
  )
}

function IconRings() {
  return (
    <svg viewBox="0 0 64 48" width="54" height="40" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <circle cx="24" cy="27" r="14" />
      <circle cx="40" cy="27" r="14" />
      <path d="M32 8l4 4-4 4-4-4z" fill="currentColor" stroke="none" />
    </svg>
  )
}

function IconHeart() {
  return (
    <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true">
      <path d="M12 21s-7.5-4.6-10-9.3C.2 8.2 2 4.5 5.5 3.7 7.7 3.2 9.9 4 11.2 5.7L12 6.7l.8-1c1.3-1.7 3.5-2.5 5.7-2C22 4.5 23.8 8.2 22 11.7 19.5 16.4 12 21 12 21z" />
    </svg>
  )
}

function IconPin() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
      <path d="M12 2a7 7 0 0 0-7 7c0 5.1 5.9 11.4 6.2 11.7a1 1 0 0 0 1.6 0C13.1 20.4 19 14.1 19 9a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 14.5 9 2.5 2.5 0 0 1 12 11.5z" />
    </svg>
  )
}

function IconMap() {
  return (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.4" />
    </svg>
  )
}

function IconGift() {
  return (
    <svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor" aria-hidden="true">
      <path d="M4 10h16v11H4zM3 7h18v3H3zM11 7V4.5a2.5 2.5 0 0 0-5 0V7zM13 7V4.5a2.5 2.5 0 0 1 5 0V7zM11 10h2v11h-2z" />
    </svg>
  )
}

function IconCalendar() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </svg>
  )
}

function IconInstagram() {
  return (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

function IconChevron({ up }: { up: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ rotate: up ? "180deg" : "0deg" }}>
      <path d="M6 9l6 6 6-6" />
    </svg>
  )
}

function IconMusic({ playing }: { playing: boolean }) {
  if (playing) {
    return (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
        <rect x="6" y="4" width="4" height="16" rx="1" />
        <rect x="14" y="4" width="4" height="16" rx="1" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 18V6l10-2v12" />
      <circle cx="7" cy="18" r="2.3" fill="currentColor" />
      <circle cx="17" cy="16" r="2.3" fill="currentColor" />
    </svg>
  )
}

function IconArrow({ dir }: { dir: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={dir === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
    </svg>
  )
}

export default function PinkVelvet(profile: TemplateProps) {
  const lang = normalizeLanguage(profile.language)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const toastTimer = useRef<number | null>(null)
  const scrollTimer = useRef<number | null>(null)

  const [opened, setOpened] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [accountsOpen, setAccountsOpen] = useState(false)
  const [lightbox, setLightbox] = useState<{ photos: string[]; index: number } | null>(null)
  const [videoPlaying, setVideoPlaying] = useState(false)
  const [toast, setToast] = useState("")

  const tc = profile.template_content || {}
  const gates = profile.feature_gates || {}

  const slots = useMemo(() => flattenPhotos(profile.cover_photos), [profile.cover_photos])
  const cover = slots[0] || coverSlotPhoto(profile)
  const closingPhoto = slots[1] || slots[0] || coverSlotPhoto(profile)
  const groomPhoto = flattenPhotos(profile.groom_photo_url)[0] || cover
  const bridePhoto = flattenPhotos(profile.bride_photo_url)[0] || cover

  const groomName = (profile.groom_name || "").trim() || profile.groom_full_name || (lang === "en" ? "Groom" : "Mempelai Pria")
  const brideName = (profile.bride_name || "").trim() || profile.bride_full_name || (lang === "en" ? "Bride" : "Mempelai Wanita")
  const groomFull = (profile.groom_full_name || "").trim()
  const brideFull = (profile.bride_full_name || "").trim()
  const coupleLabel = [groomName, brideName].filter(Boolean).join(" & ")
  const guestName = profile.guest_name || t("honoredGuest", lang)

  const events = (profile.sessions || []).filter(Boolean)
  const weddingDateIso = (profile.estimated_wedding_date || "").trim() || events.find((e) => (e.date || "").trim())?.date || ""
  const dateLong = longDate(weddingDateIso, lang)
  const dateDot = dotDate(weddingDateIso)

  const stories =
    gates.story !== false && profile.story_visible !== false
      ? (profile.stories || []).filter((s) => s && (s.title || s.description))
      : []
  const honored =
    gates.inviting_families !== false && profile.inviting_families_visible !== false
      ? (profile.inviting_families || []).filter((f) => !!f && !!f.trim())
      : []
  const rundown =
    profile.rundown_visible !== false
      ? (profile.rundown || []).filter((i) => i && (i.time || i.description))
      : []
  const dressColors = (profile.dresscode?.colors || []).filter((c) => c && (c.hex || c.name))
  const dressCoupleData = !!(
    (profile.dresscode?.description || "").trim() ||
    (profile.dresscode?.title || "").trim() ||
    dressColors.length > 0
  )
  const hasDresscode = profile.dresscode_visible !== false && dressCoupleData
  const accounts = profile.gift_section_visible !== false ? (profile.gift_accounts || []).filter(Boolean) : []
  const giftAddress =
    profile.gift_section_visible !== false && gates.gift_address !== false ? (profile.gift_address || "").trim() : ""
  const hasGift = accounts.length > 0 || !!giftAddress
  const wishesOn = profile.wish_section_visible !== false

  const film = videoSource(profile.video_url)
  const hasFilm = !!film && gates.video !== false && profile.video_section_visible !== false
  const gallery = useMemo(() => flattenPhotos(profile.gallery_photos), [profile.gallery_photos])

  const trackUrl = profile.track_url || (profile.template_demo ? ASSETS.defaultMusic : "")
  const hasTrack = !!trackUrl

  const openingTitle = (profile.opening_title || "").trim()
  const openingDescription = (profile.opening_description || "").trim()
  const quoteText = (profile.quote_text || "").trim()
  const quoteSource = (profile.quote_source || "").trim()
  const hasOpening = !!(openingTitle || openingDescription || quoteText || quoteSource)

  const calendarSession =
    events.find((event) => (event.date || "").trim()) ||
    (profile.estimated_wedding_date ? { date: profile.estimated_wedding_date } : undefined)
  const calendarUrl = gcalLink(calendarSession, profile.groom_name || "", profile.bride_name || "")
  const countdownIso = weddingDateIso
  const hasCountdown = !!countdownIso

  const initialsText = (profile.couple_initials || "").trim() || initialsOf(groomName, brideName)
  const initialsList = initialsGlyphs(initialsText)

  // Copy defaults: every string is either profile data, an i18n key, or a
  // registered template_content field (see src/lib/templateExtras.ts).
  const coverKicker = (tc.cover_kicker || "").trim() || (lang === "en" ? "The Wedding of" : "Pernikahan Kami")
  const guestLabel = (tc.cover_guest_label || "").trim() || (lang === "en" ? "Dear," : "Kepada Yth.")
  const openLabel = (tc.open_button || "").trim() || t("openInvitation", lang)
  const openingVideoKicker = (tc.opening_video_kicker || "").trim() || (lang === "en" ? "Opening Film" : "Film Pembuka")
  const openingVideoTitle = (tc.opening_video_title || "").trim() || (lang === "en" ? "A Glimpse of Us" : "Sepenggal Cerita")
  const welcomeInvite = (tc.welcome_invite || "").trim() || (lang === "en" ? "Our Wedding" : "Pernikahan Kami")
  const welcomeMessage =
    (tc.welcome_message || "").trim() ||
    (lang === "en"
      ? "With hearts full of gratitude, we invite you to share in our happy day."
      : "Dengan penuh rasa syukur, kami mengundang Bapak/Ibu/Saudara/i untuk hadir di hari bahagia kami.")
  const openingKicker = (tc.opening_kicker || "").trim() || (lang === "en" ? "A Word of Welcome" : "Kalimat Pembuka")
  const mempelaiTitle = (tc.mempelai_title || "").trim() || (lang === "en" ? "We Are Getting Married!" : "Kami Akan Menikah!")
  const mempelaiIntro =
    (tc.mempelai_intro || "").trim() ||
    (lang === "en"
      ? "Peace be upon you. By the grace and mercy of God, we invite you to share in the blessing of our wedding:"
      : "Assalamualaikum Warahmatullahi Wabarakatuh. Maha Suci Allah yang telah menciptakan makhluk-Nya berpasang-pasangan. Ya Allah semoga ridho-Mu tercurah mengiringi pernikahan kami:")
  const eventsIntro =
    (tc.events_intro || "").trim() ||
    (lang === "en"
      ? "By the grace and mercy of God, we invite you to attend the celebration of our wedding:"
      : "Dengan memohon rahmat dan ridho Allah Subhanahu Wa Ta'ala, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami:")
  const eventDateLabel =
    (tc.event_date_label || "").trim() ||
    (lang === "en" ? "God willing, it will be held on:" : "Insya Allah akan dilaksanakan pada:")
  const mapsLabel = (tc.maps_label || "").trim() || (lang === "en" ? "View Maps" : "Lihat Lokasi")
  const countdownTitle = (tc.countdown_title || "").trim() || (lang === "en" ? "Save the Date" : "Simpan Tanggal")
  const countdownDays = (tc.countdown_days || "").trim() || t("days", lang)
  const countdownHours = (tc.countdown_hours || "").trim() || t("hours", lang)
  const countdownMinutes = (tc.countdown_minutes || "").trim() || t("minutes", lang)
  const countdownSeconds = (tc.countdown_seconds || "").trim() || t("seconds", lang)
  const saveDateLabel = (tc.save_date_label || "").trim() || (lang === "en" ? "Add to Calendar" : "Tambah ke Kalender")
  const prayerTitle = (tc.prayer_title || "").trim() || (lang === "en" ? "Prayer for the Couple" : "Doa Pengantin")
  const prayerArabic =
    (tc.prayer_arabic || "").trim() ||
    (lang === "en"
      ? "بَارَكَ اللهُ لَكَ وَبَارَكَ عَلَيْكَ وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ"
      : "بَارَكَ اللهُ لَكَ وَبَارَكَ عَلَيْكَ وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ")
  const prayerTranslation =
    (tc.prayer_translation || "").trim() ||
    (lang === "en"
      ? "May Allah bless you, bless what is entrusted to you, and bring you both together in goodness."
      : "Semoga Allah memberkahimu dan memberkahi apa yang menjadi tanggung jawabmu, serta menyatukan kalian berdua dalam kebaikan.")
  const prayerSource =
    (tc.prayer_source || "").trim() || (lang === "en" ? "(HR. Abu Dawud no. 2130)" : "(HR. Abu Dawud no. 2130)")
  const storyTitle = (tc.love_story_title || "").trim() || (lang === "en" ? "Love Story" : "Cerita Cinta")
  const rundownTitle = (tc.rundown_title || "").trim() || (lang === "en" ? "Rundown" : "Susunan Acara")
  const rundownIntro =
    (tc.rundown_intro || "").trim() ||
    (lang === "en" ? "Here is the order of our celebration." : "Berikut urutan acara di hari bahagia kami.")
  const galleryTitle = (tc.gallery_title || "").trim() || (lang === "en" ? "Our Gallery" : "Galeri Kenangan")
  const videoTitle = (tc.video_title || "").trim() || (lang === "en" ? "Our Film" : "Film Kami")
  const videoCaption =
    (tc.video_caption || "").trim() ||
    (lang === "en" ? "Moments we keep forever." : "Momen yang kami simpan selamanya.")
  const videoCta = (tc.video_cta || "").trim() || (lang === "en" ? "Watch the Film" : "Tonton Film")
  const giftTitle = (tc.gift_intro_title || "").trim() || (lang === "en" ? "Wedding Gift" : "Hadiah Pernikahan")
  const giftIntro =
    (tc.gift_intro_description || "").trim() ||
    (lang === "en"
      ? "Your blessing and presence are a gift to us. If giving is how you express your kindness, we will gladly receive it to complete our happiness."
      : "Doa restu Anda merupakan karunia yang sangat berarti bagi kami. Namun jika memberi adalah ungkapan tanda kasih, kami akan senang hati menerimanya yang tentu akan semakin melengkapi kebahagiaan kami.")
  const giftShowAccounts = (tc.gift_show_accounts || "").trim() || (lang === "en" ? "View Accounts" : "Lihat Rekening")
  const giftHideAccounts = (tc.gift_hide_accounts || "").trim() || (lang === "en" ? "Close" : "Tutup")
  const giftAccountLabel = (tc.gift_account_label || "").trim() || (lang === "en" ? "Account Number" : "Nomor Rekening")
  const giftHolderLabel = (tc.gift_holder_label || "").trim() || (lang === "en" ? "a.n." : "a.n.")
  const giftAddressTitle = (tc.gift_address_title || "").trim() || (lang === "en" ? "Send a Gift:" : "Kirim Kado:")
  const copyAccountLabel =
    (tc.copy_account_button || "").trim() || (lang === "en" ? "Copy Account Number" : "Salin Nomor Rekening")
  const copyAddressLabel = (tc.copy_address_button || "").trim() || (lang === "en" ? "Copy Address" : "Salin Alamat")
  const giftThanks = (tc.gift_thanks || "").trim() || (lang === "en" ? "Thank You" : "Terima Kasih")
  const dressTitle = (tc.dresscode_title || "").trim() || (lang === "en" ? "Dress Code" : "Kode Busana")
  const dressNote =
    (profile.dresscode?.description || "").trim() ||
    (tc.dresscode_intro || "").trim() ||
    (lang === "en"
      ? "We would be delighted if you dressed in the following shades."
      : "Kami akan berbahagia bila Bapak/Ibu berkenan mengenakan busana dengan nuansa berikut.")
  const dressSub = (profile.dresscode?.title || "").trim()
  const wishesTitle = (tc.wishes_title || "").trim() || (lang === "en" ? "Wishes" : "Ucapan & Doa")
  const wishesIntro =
    (tc.wishes_intro || "").trim() ||
    (lang === "en"
      ? "Share your congratulations and kindest wishes as we begin our new chapter."
      : "Sampaikan ucapan selamat dan doa terbaik Anda sebagai pengiring langkah baru kami.")
  const invitingTitle = (tc.inviting_title || "").trim() || (lang === "en" ? "With Honor" : "Turut Mengundang")
  const invitingIntro =
    (tc.inviting_intro || "").trim() ||
    (lang === "en"
      ? "We also thank the families who extend this invitation alongside us."
      : "Kami juga menyampaikan terima kasih kepada keluarga yang turut mengundang.")
  const closingKicker = (tc.closing_kicker || "").trim() || (lang === "en" ? "With Joy," : "Kami Yang Berbahagia,")
  const closingMessage =
    (tc.closing_message || "").trim() ||
    (lang === "en"
      ? "It is our joy and honour to have you with us. Thank you for your presence, your prayers, and your blessings."
      : "Merupakan suatu kebahagiaan dan kehormatan bagi kami, apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu kepada kami. Atas kehadiran serta doa restu, kami ucapkan terima kasih.")

  const wishCopy: WishesCopy = {
    nameLabel: (tc.wishes_name_label || "").trim() || (lang === "en" ? "Name" : "Nama"),
    namePlaceholder: (tc.wishes_name_placeholder || "").trim() || (lang === "en" ? "Your name" : "Nama Anda"),
    messageLabel: (tc.wishes_message_label || "").trim() || (lang === "en" ? "Wishes & Prayers" : "Ucapan & Doa"),
    messagePlaceholder: (tc.wishes_message_placeholder || "").trim() || (lang === "en" ? "Write your kindest wishes" : "Tulis ucapan terbaik Anda"),
    submit: (tc.wishes_submit || "").trim() || (lang === "en" ? "Send" : "Kirim"),
    empty: (tc.wishes_empty || "").trim() || (lang === "en" ? "No wishes yet. Be the first to leave one." : "Belum ada ucapan. Jadilah yang pertama."),
    loading: (tc.wishes_loading || "").trim() || (lang === "en" ? "Loading wishes..." : "Memuat ucapan..."),
    prev: (tc.wishes_prev || "").trim() || (lang === "en" ? "Previous" : "Sebelumnya"),
    next: (tc.wishes_next || "").trim() || (lang === "en" ? "Next" : "Berikutnya"),
  }

  const footerCredit = profile.brand ? `Wedding by ${profile.brand.name}` : "Wedding by Aksaraa"
  const waHref = `https://wa.me/${brandWhatsapp(profile)}?text=${encodeURIComponent(
    `Halo ${profile.brand?.name || "Aksaraa Wedding"}, saya tertarik membuat undangan digital`
  )}`

  const showGuestDock =
    !profile.preview_mode &&
    !profile.template_demo &&
    opened &&
    lightbox === null &&
    (!!profile.guest_id || (profile.guest_link_strict === false && !!profile.guest_slug)) &&
    !!profile.wedding_profile_id

  const openGate = useCallback(() => {
    if (opened) return
    setOpened(true)
    const audio = audioRef.current
    if (audio) audio.play().then(() => setPlaying(true), () => setPlaying(false))
    if (scrollTimer.current) window.clearTimeout(scrollTimer.current)
    scrollTimer.current = window.setTimeout(() => {
      const target = rootRef.current?.querySelector<HTMLElement>("[data-pv-start]")
      const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
      if (target) target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" })
      scrollTimer.current = null
    }, 260)
  }, [opened])

  useEffect(() => {
    return () => {
      if (scrollTimer.current) window.clearTimeout(scrollTimer.current)
      if (toastTimer.current) window.clearTimeout(toastTimer.current)
    }
  }, [])

  useEffect(() => {
    document.body.style.overflow = opened ? "" : "hidden"
    return () => {
      document.body.style.overflow = ""
    }
  }, [opened])

  useEffect(() => {
    if (!opened) return
    const root = rootRef.current
    if (!root) return
    const items = Array.from(root.querySelectorAll<HTMLElement>("[data-pv-reveal]"))
    if (!("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("is-in"))
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.add("is-in")
          io.unobserve(entry.target)
        })
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.06 }
    )
    items.forEach((item) => io.observe(item))
    return () => io.disconnect()
  }, [opened])

  const stepLightbox = useCallback((delta: number) => {
    setLightbox((value) => {
      if (!value) return value
      const total = value.photos.length
      return total > 0 ? { ...value, index: (value.index + delta + total) % total } : value
    })
  }, [])

  useEffect(() => {
    if (lightbox === null) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightbox(null)
      if (event.key === "ArrowRight") stepLightbox(1)
      if (event.key === "ArrowLeft") stepLightbox(-1)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [lightbox, stepLightbox])

  const toggleMusic = () => {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) audio.play().then(() => setPlaying(true), () => setPlaying(false))
    else {
      audio.pause()
      setPlaying(false)
    }
  }

  const showToast = (text: string) => {
    setToast(text)
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(""), 2600)
  }

  const copyValue = (value: string, kind: "account" | "address") => {
    void copyPlainText(value).then((ok) => {
      if (ok) showToast(kind === "account" ? t("accountCopied", lang) : t("copiedToClipboard", lang))
      else showToast(kind === "account" ? t("accountCopyFailed", lang) : t("failedToCopy", lang))
    })
  }

  const countdownLabels: ClockLabels = {
    days: countdownDays,
    hours: countdownHours,
    minutes: countdownMinutes,
    seconds: countdownSeconds,
  }

  const igHref = (value: string) => `https://instagram.com/${value.replace(/^@/, "")}`
  const igLabel = (value: string) => (value.startsWith("@") ? value : `@${value}`)

  const groomFirst = initialsList[0] || ""
  const groomRest = initialsList.slice(1).join("")

  return (
    <div
      ref={rootRef}
      className={`pv-root${opened ? " is-open" : " is-locked"}`}
      data-phase={opened ? "open" : "shut"}
    >
      {hasTrack && (
        <audio
          ref={audioRef}
          loop
          preload="metadata"
          data-warm-audio
          src={trackUrl}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
      )}

      {hasTrack && opened && (
        <button
          type="button"
          className={`pv-music${playing ? " is-playing" : ""}`}
          onClick={toggleMusic}
          aria-label={playing ? t("pauseMusic", lang) : t("playMusic", lang)}
          aria-pressed={playing}
        >
          <IconMusic playing={playing} />
        </button>
      )}

      <div className="pv-layout">
        <aside
          className="pv-left"
          style={{ backgroundImage: `url("${cover}")` }}
          aria-hidden="true"
        >
          <span className="pv-left__shade" />
          <div className="pv-left__copy">
            <p className="pv-left__kicker">{coverKicker}</p>
            <p className="pv-left__names">
              <span>{groomName}</span>
              <em>{"&"}</em>
              <span>{brideName}</span>
            </p>
            {dateLong && <p className="pv-left__date">{dateLong}</p>}
          </div>
        </aside>

        <div className="pv-right">
          {/* 1 — Cover */}
          <section
            className="pv-cover"
            data-section="cover"
            aria-label={openLabel}
            aria-hidden={opened}
          >
            <div className="pv-cover__inner">
              <p className="pv-cover__kicker">{coverKicker}</p>
              <h1 className="pv-cover__names">
                <span className="pv-cover__name">{groomName}</span>
                <em className="pv-cover__amp">{"&"}</em>
                <span className="pv-cover__name">{brideName}</span>
              </h1>
              {dateDot && <p className="pv-cover__date">{dateDot}</p>}
              <div className="pv-cover__guest">
                <span className="pv-cover__guestLabel">{guestLabel}</span>
                <strong className="pv-cover__guestName">{guestName}</strong>
              </div>
              <button type="button" className="pv-cover__btn" onClick={openGate}>
                <IconEnvelope />
                <span>{openLabel}</span>
              </button>
            </div>
          </section>

          <main className="pv-main">
            {/* 2 — Opening video (same video_url as #11; only when the film exists and is allowed) */}
            {hasFilm && film && (
              <section
                className="pv-band pv-band--film"
                data-section="opening-video"
                data-pv-start
                aria-label={openingVideoTitle}
              >
                <div className="pv-band__inner">
                  <p className="pv-kicker">{openingVideoKicker}</p>
                  <h2 className="pv-scriptTitle pv-scriptTitle--film">{openingVideoTitle}</h2>
                  {opened && (
                    <div className="pv-filmFrame pv-reveal" data-pv-reveal>
                      {film.kind === "file" ? (
                        <video
                          src={film.src}
                          autoPlay
                          muted
                          loop
                          playsInline
                          controls
                          preload="metadata"
                          poster={cover}
                        />
                      ) : (
                        <iframe
                          src={film.src}
                          title={openingVideoTitle}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                        />
                      )}
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* 3 + 4 — Welcome & Kalimat pembuka share one reference card */}
            <section className="pv-band pv-band--blush pv-welcomeBand" data-pv-start>
              <div className="pv-band__inner">
                <div className="pv-welcomeCard">
                  <section data-section="welcome" aria-label={welcomeInvite}>
                    <figure className="pv-welcomePhoto pv-reveal" data-pv-reveal>
                      <img src={cover} alt={coupleLabel} loading="eager" draggable={false} />
                    </figure>
                    <div className="pv-wreath pv-reveal" data-pv-reveal>
                      <img src={ART.wreath} alt="" aria-hidden="true" loading="eager" width={800} height={800} />
                      <span className="pv-wreath__initials" aria-hidden="true">
                        {groomFirst && <span className="pv-wreath__initial1">{groomFirst}</span>}
                        {groomRest && <span className="pv-wreath__initial2">{groomRest}</span>}
                      </span>
                    </div>
                    <p className="pv-kicker pv-center">{welcomeInvite}</p>
                    <h2 className="pv-welcomeNames">
                      <span>{groomName}</span>
                      <em>{"&"}</em>
                      <span>{brideName}</span>
                    </h2>
                    {dateLong && <p className="pv-welcomeDate">{dateLong}</p>}
                    {welcomeMessage && (
                      <p className="pv-prose pv-center pv-welcomeMsg">{welcomeMessage}</p>
                    )}
                  </section>

                  {hasOpening && (
                    <section
                      data-section="opening"
                      className="pv-openingBlock"
                      aria-label={t("secOpening", lang)}
                    >
                      {openingTitle && (
                        <div className="pv-reveal" data-pv-reveal>
                          <p className="pv-kicker pv-center">{openingKicker}</p>
                          <h2 className="pv-scriptTitle pv-scriptTitle--md">{openingTitle}</h2>
                        </div>
                      )}
                      {openingDescription && (
                        <p className="pv-prose pv-center pv-openingText pv-reveal" data-pv-reveal>
                          {openingDescription}
                        </p>
                      )}
                      {quoteText && (
                        <blockquote className="pv-quote pv-reveal" data-pv-reveal>
                          <p>{quoteText}</p>
                          {quoteSource && <cite>{quoteSource}</cite>}
                        </blockquote>
                      )}
                      {!quoteText && quoteSource && (
                        <p className="pv-quote__source pv-center">{quoteSource}</p>
                      )}
                    </section>
                  )}
                </div>
              </div>
            </section>

            {/* 5 — Mempelai */}
            <section className="pv-band pv-band--paper pv-coupleBand" data-section="couple" aria-label={mempelaiTitle}>
              <div className="pv-band__inner">
                <div className="pv-rings" aria-hidden="true">
                  <IconRings />
                </div>
                <h2 className="pv-scriptTitle pv-reveal" data-pv-reveal>
                  {mempelaiTitle}
                </h2>
                {mempelaiIntro && (
                  <p className="pv-prose pv-center pv-coupleIntro pv-reveal" data-pv-reveal>
                    {mempelaiIntro}
                  </p>
                )}

                <article className="pv-person pv-reveal" data-pv-reveal>
                  <div className="pv-person__photoWrap">
                    <img
                      className="pv-person__branch"
                      src={ART.branch}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      width={700}
                      height={1116}
                    />
                    <figure className="pv-person__photo">
                      <img src={bridePhoto} alt={brideFull || brideName} loading="lazy" />
                    </figure>
                  </div>
                  <h3 className="pv-person__name">{brideName}</h3>
                  {brideFull && brideFull !== brideName && <p className="pv-person__full">{brideFull}</p>}
                  {profile.bride_parents && <p className="pv-person__parents">{profile.bride_parents}</p>}
                  {profile.bride_instagram && (
                    <a
                      className="pv-ig"
                      href={igHref(profile.bride_instagram)}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={igLabel(profile.bride_instagram)}
                    >
                      <IconInstagram />
                      <span>{igLabel(profile.bride_instagram)}</span>
                    </a>
                  )}
                </article>

                <div className="pv-person__sep pv-reveal" data-pv-reveal aria-hidden="true">
                  <img src={ART.separator} alt="" loading="lazy" width={1024} height={104} />
                </div>

                <article className="pv-person pv-person--groom pv-reveal" data-pv-reveal>
                  <div className="pv-person__photoWrap">
                    <img
                      className="pv-person__branch pv-person__branch--flip"
                      src={ART.branch}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      width={700}
                      height={1116}
                    />
                    <figure className="pv-person__photo">
                      <img src={groomPhoto} alt={groomFull || groomName} loading="lazy" />
                    </figure>
                  </div>
                  <h3 className="pv-person__name">{groomName}</h3>
                  {groomFull && groomFull !== groomName && <p className="pv-person__full">{groomFull}</p>}
                  {profile.groom_parents && <p className="pv-person__parents">{profile.groom_parents}</p>}
                  {profile.groom_instagram && (
                    <a
                      className="pv-ig"
                      href={igHref(profile.groom_instagram)}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={igLabel(profile.groom_instagram)}
                    >
                      <IconInstagram />
                      <span>{igLabel(profile.groom_instagram)}</span>
                    </a>
                  )}
                </article>
              </div>
            </section>

            {/* 6 — Event */}
            {events.length > 0 && (
              <section className="pv-band pv-band--blush pv-events" data-section="events" aria-label={t("secEvent", lang)}>
                <div className="pv-band__inner">
                  <img
                    className="pv-bismillah pv-reveal"
                    src={ART.bismillah}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    width={1024}
                    height={269}
                    data-pv-reveal
                  />
                  {eventsIntro && (
                    <p className="pv-prose pv-center pv-eventsIntro pv-reveal" data-pv-reveal>
                      {eventsIntro}
                    </p>
                  )}
                  <div className="pv-events__list">
                    {events.map((event, index) => {
                      const eventDate = longDate(event.date, lang) || (event.date || "").trim()
                      return (
                        <article className="pv-eventCard pv-reveal" data-pv-reveal key={`${event.name || "event"}-${index}`}>
                          <span className="pv-eventCard__heart" aria-hidden="true">
                            <IconHeart />
                          </span>
                          <h3 className="pv-eventCard__name">{event.name || t("weddingEventFallback", lang)}</h3>
                          {(eventDate || event.time) && (
                            <p className="pv-eventCard__label">{eventDateLabel}</p>
                          )}
                          {eventDate && <p className="pv-eventCard__date">{eventDate}</p>}
                          {event.time && <p className="pv-eventCard__time">{event.time}</p>}
                          {event.venue && (
                            <p className="pv-eventCard__venue">
                              <span className="pv-eventCard__pin">
                                <IconPin />
                              </span>
                              <span>{event.venue}</span>
                            </p>
                          )}
                          {event.address && <p className="pv-eventCard__address">{event.address}</p>}
                          {event.maps_url && (
                            <a
                              className="pv-pill pv-pill--sm pv-eventCard__maps"
                              href={event.maps_url}
                              target="_blank"
                              rel="noreferrer"
                            >
                              <IconMap />
                              <span>{mapsLabel}</span>
                            </a>
                          )}
                        </article>
                      )
                    })}
                  </div>
                </div>
              </section>
            )}

            {/* 7 — Countdown */}
            {hasCountdown && (
              <section className="pv-band pv-band--blush pv-countdown" data-section="countdown" aria-label={countdownTitle}>
                <div className="pv-band__inner">
                  <div className="pv-cdDeck">
                    <span className="pv-cdBranch pv-cdBranch--l" aria-hidden="true">
                      <img src={ART.branch} alt="" loading="lazy" width={700} height={1116} />
                    </span>
                    <span className="pv-cdBranch pv-cdBranch--r" aria-hidden="true">
                      <img src={ART.branch} alt="" loading="lazy" width={700} height={1116} />
                    </span>
                    <div className="pv-cdCard pv-reveal" data-pv-reveal>
                      <h2 className="pv-scriptTitle pv-scriptTitle--md">{countdownTitle}</h2>
                      <CountdownClock
                        iso={countdownIso}
                        sessions={profile.sessions}
                        lang={lang}
                        labels={countdownLabels}
                      />
                    </div>
                  </div>
                  {calendarUrl && (
                    <div className="pv-center pv-cdCta pv-reveal" data-pv-reveal>
                      <a className="pv-pill pv-pill--sm" href={calendarUrl} target="_blank" rel="noreferrer">
                        <IconCalendar />
                        <span>{saveDateLabel}</span>
                      </a>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Approved reference extra — Doa Pengantin card */}
            <section className="pv-band pv-band--paper pv-prayer" data-section="prayer" aria-label={prayerTitle}>
              <div className="pv-band__inner">
                <div className="pv-card pv-prayerCard pv-reveal" data-pv-reveal>
                  <h2 className="pv-scriptTitle">{prayerTitle}</h2>
                  {prayerArabic && (
                    <p className="pv-prayer__arabic" lang="ar" dir="rtl">
                      {prayerArabic}
                    </p>
                  )}
                  {prayerTranslation && (
                    <p className="pv-prose pv-center pv-prayer__translation">{prayerTranslation}</p>
                  )}
                  {prayerSource && <p className="pv-prayer__source">{prayerSource}</p>}
                </div>
              </div>
            </section>

            {/* 8 — Love story (text-only card, like the reference) */}
            {stories.length > 0 && (
              <section className="pv-band pv-band--paper pv-story" data-section="story" aria-label={storyTitle}>
                <div className="pv-band__inner">
                  <div className="pv-card pv-storyCard pv-reveal" data-pv-reveal>
                    <h2 className="pv-scriptTitle">{storyTitle}</h2>
                    <ol className="pv-story__list">
                      {stories.map((story, index) => (
                        <li className="pv-story__item" key={`${story.title || "story"}-${index}`}>
                          {story.title && <h3 className="pv-story__title">{story.title}</h3>}
                          {story.description && <p className="pv-story__desc">{story.description}</p>}
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </section>
            )}

            {/* 9 — Rundown (added in the reference's card language) */}
            {rundown.length > 0 && (
              <section className="pv-band pv-band--paper pv-rundown" data-section="rundown" aria-label={rundownTitle}>
                <div className="pv-band__inner">
                  <div className="pv-card pv-rundownCard pv-reveal" data-pv-reveal>
                    <h2 className="pv-scriptTitle">{rundownTitle}</h2>
                    {rundownIntro && <p className="pv-prose pv-center pv-rundown__intro">{rundownIntro}</p>}
                    <ol className="pv-rundown__list">
                      {rundown.map((item, index) => (
                        <li className="pv-rundown__row" key={`${item.time || "row"}-${index}`}>
                          {item.time && <span className="pv-rundown__time">{item.time}</span>}
                          {item.description && <span className="pv-rundown__desc">{item.description}</span>}
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </section>
            )}

            {/* 10 — Gallery */}
            {gallery.length > 0 && (
              <section className="pv-band pv-band--blush pv-gallery" data-section="gallery" aria-label={galleryTitle}>
                <div className="pv-band__inner">
                  <h2 className="pv-scriptTitle pv-reveal" data-pv-reveal>
                    {galleryTitle}
                  </h2>
                  <div className={`pv-gallery__grid${gallery.length === 1 ? " is-single" : ""}`}>
                    {gallery.map((url, index) => (
                      <button
                        key={`${url}-${index}`}
                        type="button"
                        className="pv-gallery__tile pv-reveal"
                        data-pv-reveal
                        onClick={() => setLightbox({ photos: gallery, index })}
                        aria-label={tf("openPhoto", lang, { n: index + 1, total: gallery.length })}
                      >
                        <img src={url} alt="" loading="lazy" />
                      </button>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* 11 — Video (same video_url as #2) */}
            {hasFilm && film && (
              <section className="pv-band pv-band--paper pv-film" data-section="video" aria-label={videoTitle}>
                <div className="pv-band__inner">
                  <div className="pv-card pv-filmCard pv-reveal" data-pv-reveal>
                    <h2 className="pv-scriptTitle">{videoTitle}</h2>
                    {videoCaption && <p className="pv-prose pv-center pv-film__caption">{videoCaption}</p>}
                    <div className="pv-filmBox">
                      {opened && videoPlaying ? (
                        film.kind === "file" ? (
                          <video
                            src={film.src}
                            autoPlay
                            muted
                            loop
                            playsInline
                            controls
                            preload="metadata"
                            poster={cover}
                          />
                        ) : (
                          <iframe
                            src={film.src}
                            title={videoTitle}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                          />
                        )
                      ) : (
                        <button
                          type="button"
                          className="pv-filmPoster"
                          onClick={() => setVideoPlaying(true)}
                          aria-label={t("playFilm", lang)}
                        >
                          <img src={cover} alt="" aria-hidden="true" loading="lazy" />
                          <span className="pv-playBtn" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                    {profile.video_url && (
                      <div className="pv-center pv-film__cta">
                        <a
                          className="pv-pill pv-pill--sm"
                          href={profile.video_url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <span>{videoCta}</span>
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* 12 — Wedding gift */}
            {hasGift && (
              <section className="pv-band pv-band--blush pv-gift" data-section="gift" aria-label={giftTitle}>
                <div className="pv-band__inner">
                  <div className="pv-card pv-giftCard pv-reveal" data-pv-reveal>
                    <span className="pv-giftIcon" aria-hidden="true">
                      <IconGift />
                    </span>
                    <h2 className="pv-scriptTitle">{giftTitle}</h2>
                    {giftIntro && <p className="pv-prose pv-center pv-gift__intro">{giftIntro}</p>}
                    {accounts.length > 0 && (
                      <div className="pv-center pv-gift__toggleWrap">
                        <button
                          type="button"
                          className="pv-pill pv-pill--sm"
                          onClick={() => setAccountsOpen((value) => !value)}
                          aria-expanded={accountsOpen}
                        >
                          <span>{accountsOpen ? giftHideAccounts : giftShowAccounts}</span>
                          <IconChevron up={accountsOpen} />
                        </button>
                      </div>
                    )}
                    {accounts.length > 0 && accountsOpen && (
                      <div className="pv-gift__panel">
                        {accounts.map((account, index) => (
                          <div className="pv-account" key={`${account.account_number || "acc"}-${index}`}>
                            {account.provider_name && <p className="pv-account__bank">{account.provider_name}</p>}
                            {account.account_number && (
                              <p className="pv-account__row">
                                <span className="pv-account__label">{giftAccountLabel}</span>
                                <strong className="pv-account__number">{account.account_number}</strong>
                              </p>
                            )}
                            {account.account_name && (
                              <p className="pv-account__row">
                                <span className="pv-account__label">{giftHolderLabel}</span>
                                <span className="pv-account__holder">{account.account_name}</span>
                              </p>
                            )}
                            {account.account_number && (
                              <button
                                type="button"
                                className="pv-copyBtn"
                                onClick={() => copyValue(account.account_number!, "account")}
                              >
                                {copyAccountLabel}
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                    {accounts.length === 0 && giftAddress && (
                      <div className="pv-gift__panel">
                        <div className="pv-address">
                          <p className="pv-address__title">{giftAddressTitle}</p>
                          {profile.gift_address_name && <p className="pv-address__name">{profile.gift_address_name}</p>}
                          <p className="pv-address__text">{giftAddress}</p>
                          <button
                            type="button"
                            className="pv-copyBtn"
                            onClick={() => copyValue(giftAddress, "address")}
                          >
                            {copyAddressLabel}
                          </button>
                        </div>
                      </div>
                    )}
                    {accounts.length > 0 && accountsOpen && giftAddress && (
                      <div className="pv-gift__panel">
                        <div className="pv-address">
                          <p className="pv-address__title">{giftAddressTitle}</p>
                          {profile.gift_address_name && <p className="pv-address__name">{profile.gift_address_name}</p>}
                          <p className="pv-address__text">{giftAddress}</p>
                          <button
                            type="button"
                            className="pv-copyBtn"
                            onClick={() => copyValue(giftAddress, "address")}
                          >
                            {copyAddressLabel}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                  <p className="pv-scriptTitle pv-giftThanks pv-reveal" data-pv-reveal>
                    {giftThanks}
                  </p>
                </div>
              </section>
            )}

            {/* 13 — Dress code (added in the reference's card language) */}
            {hasDresscode && (
              <section className="pv-band pv-band--paper pv-dress" data-section="dresscode" aria-label={dressTitle}>
                <div className="pv-band__inner">
                  <div className="pv-card pv-dressCard pv-reveal" data-pv-reveal>
                    <h2 className="pv-scriptTitle">{dressTitle}</h2>
                    {dressSub && dressSub !== dressTitle && <p className="pv-kicker pv-center">{dressSub}</p>}
                    {dressNote && <p className="pv-prose pv-center pv-dress__note">{dressNote}</p>}
                    {dressColors.length > 0 && (
                      <div className="pv-swatches">
                        {dressColors.map((color, index) => (
                          <div className="pv-swatch" key={`${color.hex || color.name}-${index}`}>
                            <span
                              className="pv-swatch__dot"
                              style={{ background: color.hex || "#EBA8B9" }}
                              aria-hidden="true"
                            />
                            {color.name && <span className="pv-swatch__name">{color.name}</span>}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* 14 — Wishes (RSVP lives in the shared InvitationOverlay dock) */}
            {wishesOn && (
              <section className="pv-band pv-band--paper pv-wishes" data-section="wishes" aria-label={wishesTitle}>
                <div className="pv-band__inner">
                  <h2 className="pv-scriptTitle pv-scriptTitle--lg pv-reveal" data-pv-reveal>
                    {wishesTitle}
                  </h2>
                  {wishesIntro && (
                    <p className="pv-prose pv-center pv-wishes__intro pv-reveal" data-pv-reveal>
                      {wishesIntro}
                    </p>
                  )}
                  <Wishes
                    weddingProfileId={profile.wedding_profile_id}
                    guestId={profile.guest_id}
                    guestName={profile.guest_name}
                    guestLinkStrict={profile.guest_link_strict}
                    language={profile.language}
                    copy={wishCopy}
                  />
                </div>
              </section>
            )}

            {/* 15 — Turut mengundang */}
            {honored.length > 0 && (
              <section className="pv-band pv-band--paper pv-inviting" data-section="inviting" aria-label={invitingTitle}>
                <div className="pv-band__inner">
                  <div className="pv-card pv-invitingCard pv-reveal" data-pv-reveal>
                    <h2 className="pv-scriptTitle">{invitingTitle}</h2>
                    {invitingIntro && <p className="pv-prose pv-center pv-inviting__intro">{invitingIntro}</p>}
                    <ul className="pv-inviting__list">
                      {honored.map((family, index) => (
                        <li className="pv-inviting__item" key={`${family}-${index}`}>
                          {index > 0 && (
                            <img
                              className="pv-inviting__sep"
                              src={ART.separator}
                              alt=""
                              aria-hidden="true"
                              loading="lazy"
                              width={1024}
                              height={104}
                            />
                          )}
                          <span>{family}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>
            )}

            {/* 16 — Closing (always renders; fixed fallback sentence when empty) */}
            <section
              className="pv-closing"
              data-section="closing"
              aria-label={closingKicker}
            >
              <div className="pv-closing__inner">
                <figure className="pv-closing__photo pv-reveal" data-pv-reveal>
                  <img src={closingPhoto} alt={coupleLabel} loading="lazy" />
                </figure>
                <p className="pv-prose pv-center pv-closing__msg pv-reveal" data-pv-reveal>
                  {closingMessage}
                </p>
                <p className="pv-closing__kicker pv-reveal" data-pv-reveal>
                  {closingKicker}
                </p>
                <h2 className="pv-closing__names pv-reveal" data-pv-reveal>
                  <span>{groomName}</span>
                  <em>{"&"}</em>
                  <span>{brideName}</span>
                </h2>
              </div>
              <footer className="pv-footer">
                <a
                  className="pv-footer__link"
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t("contactWhatsapp", lang)}
                >
                  <BrandFooterMark
                    profile={profile}
                    fallbackLogo={ART.logo}
                    badgeClassName="pv-footer__badge"
                    logoClassName="pv-footer__logo"
                    ctaClassName="pv-footer__cta"
                  >
                    {footerCredit}
                  </BrandFooterMark>
                </a>
                <p className="pv-footer__copy">
                  {`© ${new Date().getFullYear()} ${coupleLabel}. ${t("allRightsReserved", lang)}`}
                </p>
              </footer>
            </section>
          </main>
        </div>
      </div>

      {lightbox !== null && lightbox.photos[lightbox.index] && (
        <div
          className="pv-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={t("photoViewer", lang)}
          onClick={(event) => {
            if (event.target === event.currentTarget) setLightbox(null)
          }}
        >
          <button
            type="button"
            className="pv-lightbox__close"
            onClick={() => setLightbox(null)}
            aria-label={t("closeViewer", lang)}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
          {lightbox.photos.length > 1 && (
            <button
              type="button"
              className="pv-lightbox__nav pv-lightbox__nav--prev"
              onClick={() => stepLightbox(-1)}
              aria-label={t("previousPhoto", lang)}
            >
              <IconArrow dir="left" />
            </button>
          )}
          <img className="pv-lightbox__img" src={lightbox.photos[lightbox.index]} alt="" />
          {lightbox.photos.length > 1 && (
            <button
              type="button"
              className="pv-lightbox__nav pv-lightbox__nav--next"
              onClick={() => stepLightbox(1)}
              aria-label={t("nextPhoto", lang)}
            >
              <IconArrow dir="right" />
            </button>
          )}
        </div>
      )}

      {showGuestDock && (
        <InvitationOverlay
          guestId={profile.guest_id}
          guestSlug={profile.guest_slug}
          allowFlexibleRsvp={profile.guest_link_strict === false}
          guestName={profile.guest_name || t("honoredGuest", lang)}
          coupleName={coupleLabel}
          weddingProfileId={profile.wedding_profile_id!}
          guestQrUrl={profile.guest_qr_url}
          guestTableNumber={profile.guest_table_number}
          guestRsvpStatus={profile.guest_rsvp_status}
          guestRsvpMessage={profile.guest_rsvp_message || undefined}
          rsvpMaxPax={profile.rsvp_max_pax ?? 2}
          qrEnabled={profile.feature_gates?.qr_code_book === true}
          anchor="center"
          language={profile.language}
        />
      )}

      {toast && (
        <div className="pv-toast" role="status">
          {toast}
        </div>
      )}
    </div>
  )
}
