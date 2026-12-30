"use client"

import { useCallback, useEffect, useMemo, useState, type CSSProperties, type FormEvent } from "react"
import { wishNameState } from "../shared/wishName"
import { formatWishAgo, normalizeLanguage, t } from "@/lib/i18n"
import { AM, AM_CARD, AM_FIELD, AM_FONT, amBody, amCaps, amPill, amScript, amSlap } from "./styles"
import { AM_ART } from "./assets"

type Wish = {
  id: string
  name: string | null
  message: string
  created_at: string
}

export type WishesCopy = {
  nameLabel: string
  namePlaceholder: string
  messageLabel: string
  messagePlaceholder: string
  submit: string
  empty: string
  loading: string
  prev: string
  next: string
}

type Props = {
  weddingProfileId?: string
  guestId?: string
  guestName?: string
  guestLinkStrict?: boolean
  coupleName?: string
  language?: "id" | "en"
  copy: WishesCopy
}

const PAGE_SIZE = 10
const MAX_CHARS = 500
const DEMO_ID = "demo-wedding-profile-id"

// Aksaraa's own sample wishes (never the reference couple's). Enough rows to
// exercise the pagination controls in the template demo.
function demoWishes(lang: "id" | "en"): Wish[] {
  const base = [
    ["Keluarga Albarn", "Semoga kalian selalu diberkahi kelembutan, tawa, dan cinta yang semakin dalam seiring waktu.", "The Albarn Family", "Wishing you a lifetime of gentleness, laughter and a love that only grows deeper with time."],
    ["Sahabat Faye", "Akhirnya! Kami menyaksikan kisah ini sejak bab pertama. Selamat untuk kalian berdua.", "A Friend of Faye", "Finally! We have watched this story unfold from the very first chapter. Congratulations, you two."],
    ["Rekan Lama David", "Semoga rumah kalian selalu hangat, meja selalu penuh, dan sabar selalu panjang.", "David's Old Colleague", "May your home always be warm, your table always full and your patience always longer than the queue."],
    ["Keluarga Reed", "Dengan segenap cinta dan doa untuk perjalanan kalian ke depan. Kami sangat bahagia untuk kalian.", "The Reed Family", "With all our love and blessings for the road ahead. We are so happy for you both."],
    ["Teman Lama", "Dari kami yang menyaksikan kalian tumbuh: selamat, dan semua cinta kami untuk kalian.", "An Old Friend", "From the people who watched you become who you are: congratulations, and all of our love."],
    ["Tetangga", "Semoga rumah kalian selalu penuh teh hangat dan pintu terbuka untuk orang tersayang.", "A Neighbour", "May your home always have a full pot of tea and an open door for the people you love."],
    ["Adik David", "Kalian mendapatkan pasangan terbaik. Itu langka. Jaga satu sama lain.", "David's Sister", "You got the good one, and she got the good one. That is rare. Take care of each other."],
    ["Teman Kantor", "Terima kasih selalu menyisakan potongan terakhir. Sekarang kalian punya seumur hidup berbagi.", "Work Friends", "Thank you for always leaving the last slice. Now you have a lifetime of slices to share."],
    ["Ibu Baptis Faye", "Aku telah mendoakan hari ini sejak kamu kecil. Berbaik hatilah dan seringlah tertawa.", "Faye's Godmother", "I have prayed for this day since you were small. Be kind to one another, and laugh often."],
    ["Keluarga Southworth", "Selamat telah menemukan orang yang membuat sore biasa terasa seperti perayaan.", "The Southworths", "Congratulations on finding the person who makes ordinary afternoons feel like celebrations."],
    ["Paduan Suara", "Semoga hidup kalian penuh nyanyian. Kami akan ada di baris depan, dengan bangga.", "The Choir", "Wishing you a life that sings. We will be at the front row, loudly and proudly."],
    ["Sahabat Masa Kecil", "Semoga setiap langkah kalian dijaga dan setiap doa kalian terkabul.", "Childhood Friends", "May every step you take be guarded and every prayer be answered."],
  ]
  return base.map((row, index) => ({
    id: `demo-wish-${index + 1}`,
    name: lang === "en" ? row[2] : row[0],
    message: lang === "en" ? row[3] : row[1],
    created_at: new Date(Date.now() - (index + 1) * 86_400_000).toISOString(),
  }))
}

export default function Wishes({
  weddingProfileId,
  guestId,
  guestName,
  guestLinkStrict,
  coupleName,
  language = "id",
  copy,
}: Props) {
  const lang = normalizeLanguage(language)
  const [wishes, setWishes] = useState<Wish[]>([])
  const [loaded, setLoaded] = useState(false)
  const { value: prefilledName, locked: nameLocked } = wishNameState(guestName, guestId, guestLinkStrict)
  const [name, setName] = useState(prefilledName)
  const [message, setMessage] = useState("")
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle")
  const [feedback, setFeedback] = useState("")
  const [page, setPage] = useState(0)

  useEffect(() => {
    if (!weddingProfileId) {
      setLoaded(true)
      return
    }
    if (weddingProfileId === DEMO_ID) {
      setWishes(demoWishes(lang))
      setLoaded(true)
      return
    }
    let cancelled = false
    fetch(`/api/wishes?wedding_profile_id=${encodeURIComponent(weddingProfileId)}&status=approved`)
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (cancelled) return
        setWishes(Array.isArray(data?.wishes) ? data.wishes : [])
        setLoaded(true)
      })
      .catch(() => {
        if (!cancelled) setLoaded(true)
      })
    return () => {
      cancelled = true
    }
  }, [weddingProfileId, lang])

  const send = useCallback(async () => {
    const text = message.trim()
    if (!text || status === "sending") return
    if (!weddingProfileId || weddingProfileId === DEMO_ID) {
      setStatus("done")
      setFeedback(t("previewWishNotSaved", lang))
      setMessage("")
      window.setTimeout(() => {
        setStatus("idle")
        setFeedback("")
      }, 4000)
      return
    }
    setStatus("sending")
    setFeedback("")
    try {
      const response = await fetch("/api/wishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          wedding_profile_id: weddingProfileId,
          guest_id: guestId || null,
          name: name.trim() || guestName || t("honoredGuest", lang),
          message: text,
          source: "invitation",
        }),
      })
      if (response.status === 409) {
        setStatus("error")
        setFeedback(t("wishAlreadySent", lang))
        return
      }
      if (response.ok) {
        setStatus("done")
        setFeedback(t("thanksForWish", lang))
        setMessage("")
        window.setTimeout(() => {
          setStatus("idle")
          setFeedback("")
        }, 5000)
        return
      }
      setStatus("error")
      setFeedback(t("tooManyMessages", lang))
    } catch {
      setStatus("error")
      setFeedback(t("wishFailed", lang))
    }
  }, [weddingProfileId, guestId, guestName, name, message, status, lang])

  const totalPages = Math.max(1, Math.ceil(wishes.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages - 1)
  const pagedWishes = useMemo(
    () => wishes.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE),
    [wishes, currentPage]
  )
  const emptyText = copy.empty || t("noWishesYet", lang)

  const tape: CSSProperties = {
    position: "absolute",
    left: "50%",
    top: -14,
    width: 120,
    marginLeft: -60,
    maxWidth: "none",
    height: "auto",
  }

  return (
    <div>
      <div data-reveal className="md-card" style={{ ...AM_CARD, marginTop: 30, padding: "30px 16px 18px" }}>
        <img src={AM_ART.songketTab} alt="" aria-hidden="true" draggable={false} className="md-tape" style={tape} />
        <form
          onSubmit={(event: FormEvent) => {
            event.preventDefault()
            void send()
          }}
          style={{ display: "flex", flexDirection: "column", gap: 10 }}
        >
          <input
            id="am-wish-name"
            className="am-input"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder={copy.namePlaceholder}
            aria-label={copy.nameLabel}
            name="name"
            autoComplete="name"
            maxLength={80}
            readOnly={nameLocked}
            aria-readonly={nameLocked}
            style={{ ...AM_FIELD, ...(nameLocked ? { cursor: "default" } : null) }}
          />
          <textarea
            id="am-wish-message"
            className="am-input"
            value={message}
            onChange={(event) => setMessage(event.target.value.slice(0, MAX_CHARS))}
            placeholder={copy.messagePlaceholder}
            aria-label={copy.messageLabel}
            name="message"
            rows={3}
            maxLength={MAX_CHARS}
            style={{ ...AM_FIELD, borderRadius: 22, resize: "vertical" }}
          />
          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: -4 }}>
            <span style={{ ...amCaps(9.5, 0.12, AM.inkSoft), textIndent: 0, letterSpacing: ".06em" }}>
              {message.length}
              {" / "}
              {MAX_CHARS}
            </span>
          </div>
          <button
            type="submit"
            className="am-input"
            disabled={status === "sending" || !message.trim()}
            style={{ ...amPill(false), width: "100%", opacity: status === "sending" || !message.trim() ? 0.55 : 1 }}
          >
            {status === "sending" ? t("sending", lang) : copy.submit}
          </button>
          {feedback && (
            <p
              role="status"
              style={{
                margin: 0,
                ...amBody(14, status === "error" ? AM.error : AM.inkSoft, 1.5),
              }}
            >
              {feedback}
            </p>
          )}
        </form>
      </div>

      <div data-reveal className="md-ink" style={{ marginTop: 28 }}>
        <img
          src={AM_ART.tortor}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="md-dance"
          style={{ display: "block", width: 230, maxWidth: "100%", height: "auto", margin: "0 auto" }}
        />
      </div>

      <div
        data-reveal
        className="am-wish-scroll"
        style={{
          marginTop: 16,
          maxHeight: 380,
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: 14,
          padding: "6px 6px 10px",
        }}
      >
        {!loaded && <p style={{ ...amBody(14.5, AM.inkSoft, 1.55), margin: 0, textAlign: "center" }}>{copy.loading}</p>}
        {loaded && wishes.length === 0 && (
          <p style={{ ...amBody(14.5, AM.inkSoft, 1.55), margin: 0, textAlign: "center" }}>
            {emptyText}
            {coupleName ? ` — ${coupleName}` : ""}
          </p>
        )}
        {pagedWishes.map((wish, index) => (
          <div key={wish.id} style={{ ...amSlap(index % 2 ? "ivory" : "blush"), padding: "14px 16px 16px" }}>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 10 }}>
              <p style={{ margin: "0 0 4px", ...amScript(21, AM.ink, 600, 1.15), overflowWrap: "anywhere" }}>
                {wish.name || t("honoredGuest", lang)}
              </p>
              <span style={{ ...amCaps(8.5, 0.12, AM.inkSoft), textIndent: 0, letterSpacing: ".08em", flex: "none" }}>
                {formatWishAgo(wish.created_at, lang)}
              </span>
            </div>
            <p style={{ margin: 0, ...amBody(14.5, AM.inkSoft, 1.55), overflowWrap: "anywhere" }}>{wish.message}</p>
          </div>
        ))}
        {(currentPage > 0 || currentPage < totalPages - 1) && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 14, marginTop: 8 }}>
            <button
              type="button"
              onClick={() => setPage((value) => Math.max(0, value - 1))}
              disabled={currentPage === 0}
              aria-label={t("previousPage", lang)}
              style={{
                background: "none",
                border: "none",
                padding: "12px 12px",
                margin: "-4px 0",
                cursor: currentPage > 0 ? "pointer" : "default",
                opacity: currentPage > 0 ? 0.9 : 0.3,
                color: AM.ink,
                fontFamily: AM_FONT.body,
                fontWeight: 700,
                fontSize: 14,
              }}
            >
              {copy.prev}
            </button>
            <span style={{ ...amCaps(9.5, 0.1, AM.inkSoft), textIndent: 0 }}>
              {currentPage + 1}
              {" / "}
              {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((value) => Math.min(totalPages - 1, value + 1))}
              disabled={currentPage >= totalPages - 1}
              aria-label={t("nextPage", lang)}
              style={{
                background: "none",
                border: "none",
                padding: "12px 12px",
                margin: "-4px 0",
                cursor: currentPage < totalPages - 1 ? "pointer" : "default",
                opacity: currentPage < totalPages - 1 ? 0.9 : 0.3,
                color: AM.ink,
                fontFamily: AM_FONT.body,
                fontWeight: 700,
                fontSize: 14,
              }}
            >
              {copy.next}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
