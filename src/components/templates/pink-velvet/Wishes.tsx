"use client"

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react"
import { wishNameState } from "../shared/wishName"
import { formatWishAgo, normalizeLanguage, t } from "@/lib/i18n"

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
  language?: "id" | "en"
  copy: WishesCopy
}

const PAGE_SIZE = 10
const MAX_CHARS = 500
const DEMO_ID = "demo-wedding-profile-id"

function demoWishes(lang: "id" | "en"): Wish[] {
  const rows: [string, string, string, string][] = [
    [
      "Rani & Family",
      "Wishing you a blessed new beginning, full of love, peace and mercy.",
      "Rani & Keluarga",
      "Selamat menempuh hidup baru, semoga sakinah mawaddah warahmah.",
    ],
    [
      "Bagus Prasetyo",
      "So happy for the two of you. See you at the celebration!",
      "Bagus Prasetyo",
      "Turut berbahagia untuk kalian berdua. Sampai jumpa di hari bahagia!",
    ],
    [
      "Sinta & Dimas",
      "May your day be full of laughter and surrounded by the people you love most.",
      "Sinta & Dimas",
      "Semoga hari kalian dipenuhi tawa dan dikelilingi orang-orang tercinta.",
    ],
    [
      "The Wibisono Family",
      "With all our prayers, may your home always be warm and full of blessings.",
      "Keluarga Wibisono",
      "Dengan penuh doa, semoga rumah kalian selalu hangat dan penuh berkah.",
    ],
    [
      "Nadia Putri",
      "Congratulations! May you always strengthen each other through every season.",
      "Nadia Putri",
      "Selamat! Semoga kalian saling menguatkan di setiap musim kehidupan.",
    ],
    [
      "Arif Hidayat",
      "May your journey together be filled with patience, kindness, and endless joy.",
      "Arif Hidayat",
      "Semoga perjalanan kalian dipenuhi kesabaran, kebaikan, dan kebahagiaan yang tak berujung.",
    ],
    [
      "Maya & Family",
      "Such a beautiful couple. Wishing you a lifetime of happiness.",
      "Maya & Keluarga",
      "Pasangan yang indah. Semoga kebahagiaan menyertai kalian selamanya.",
    ],
    [
      "Dimas Prasetya",
      "Congratulations on your wedding day. May love always find its way home to you both.",
      "Dimas Prasetya",
      "Selamat menikah. Semoga cinta selalu menemukan jalan pulang kepada kalian berdua.",
    ],
    [
      "The Santoso Family",
      "Wishing you a marriage blessed with trust, laughter, and wonderful surprises.",
      "Keluarga Santoso",
      "Semoga pernikahan kalian diberkahi kepercayaan, tawa, dan kejutan-kejutan indah.",
    ],
    [
      "Laras & Bima",
      "So glad we get to celebrate this day with you. Congratulations!",
      "Laras & Bima",
      "Senang sekali bisa merayakan hari ini bersama kalian. Selamat!",
    ],
    [
      "Pak Hendra",
      "May your family grow in love and harmony. Best wishes for your new life.",
      "Pak Hendra",
      "Semoga keluarga kalian tumbuh dalam cinta dan keharmonisan. Doa terbaik untuk hidup baru kalian.",
    ],
    [
      "Work Friends",
      "Wishing you both a happy home and a long, beautiful life together.",
      "Rekan Kerja",
      "Semoga rumah tangga kalian bahagia dan langgeng selamanya.",
    ],
  ]
  const now = Date.now()
  return rows.map(([nameEn, msgEn, nameId, msgId], index) => ({
    id: `demo-${index + 1}`,
    name: lang === "en" ? nameEn : nameId,
    message: lang === "en" ? msgEn : msgId,
    created_at: new Date(now - 86400000 * (index + 1)).toISOString(),
  }))
}

export default function Wishes({
  weddingProfileId,
  guestId,
  guestName,
  guestLinkStrict,
  language = "id",
  copy,
}: Props) {
  const lang = normalizeLanguage(language)
  const [wishes, setWishes] = useState<Wish[]>([])
  const [loaded, setLoaded] = useState(false)
  // Terbatas links prefill and lock the name; fleksibel links keep it editable.
  const { value: prefilledName, locked: nameLocked } = wishNameState(guestName, guestId, guestLinkStrict)
  const [name, setName] = useState(prefilledName)
  const [message, setMessage] = useState("")
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle")
  const [feedback, setFeedback] = useState("")
  const [page, setPage] = useState(0)

  useEffect(() => {
    setName(prefilledName)
  }, [prefilledName])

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

  return (
    <div className="pv-wishes__inner">
      <form
        className="pv-wishes__form"
        onSubmit={(event: FormEvent) => {
          event.preventDefault()
          void send()
        }}
      >
        <div className="pv-field">
          <label className="pv-sr" htmlFor="pv-wish-name">
            {copy.nameLabel}
          </label>
          <input
            id="pv-wish-name"
            className="pv-input"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder={copy.namePlaceholder}
            maxLength={80}
            autoComplete="name"
            readOnly={nameLocked}
            aria-readonly={nameLocked}
          />
        </div>

        <div className="pv-field">
          <label className="pv-sr" htmlFor="pv-wish-message">
            {copy.messageLabel}
          </label>
          <textarea
            id="pv-wish-message"
            className="pv-input pv-textarea"
            value={message}
            onChange={(event) => setMessage(event.target.value.slice(0, MAX_CHARS))}
            placeholder={copy.messagePlaceholder}
            rows={4}
            maxLength={MAX_CHARS}
          />
          <p className="pv-counter">{`${message.length} / ${MAX_CHARS}`}</p>
        </div>

        <button
          type="submit"
          className="pv-wishes__submit"
          disabled={status === "sending" || !message.trim()}
        >
          {status === "sending" ? t("sending", lang) : copy.submit}
        </button>

        {feedback && (
          <p className={`pv-feedback${status === "error" ? " is-error" : ""}`} role="status">
            {feedback}
          </p>
        )}
      </form>

      <div className="pv-wishes__feed">
        {!loaded && <p className="pv-wishes__empty">{copy.loading}</p>}
        {loaded && wishes.length === 0 && <p className="pv-wishes__empty">{copy.empty}</p>}

        {wishes.length > 0 && (
          <>
            <div className="pv-wishes__list">
              {pagedWishes.map((wish) => (
                <article className="pv-wish" key={wish.id}>
                  <span className="pv-wish__avatar" aria-hidden="true">
                    {(wish.name || t("honoredGuest", lang)).trim().charAt(0).toUpperCase()}
                  </span>
                  <div className="pv-wish__body">
                    <header className="pv-wish__head">
                      <strong className="pv-wish__name">{wish.name || t("honoredGuest", lang)}</strong>
                      <span className="pv-wish__date">{formatWishAgo(wish.created_at, lang)}</span>
                    </header>
                    <p className="pv-wish__text">{wish.message}</p>
                  </div>
                </article>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="pv-wishes__pager">
                <button
                  type="button"
                  className="pv-pagerBtn"
                  aria-label={copy.prev}
                  disabled={currentPage === 0}
                  onClick={() => setPage((value) => Math.max(0, value - 1))}
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M15 5l-7 7 7 7" />
                  </svg>
                </button>
                <span className="pv-pagerInfo">{`${currentPage + 1} / ${totalPages}`}</span>
                <button
                  type="button"
                  className="pv-pagerBtn"
                  aria-label={copy.next}
                  disabled={currentPage >= totalPages - 1}
                  onClick={() => setPage((value) => Math.min(totalPages - 1, value + 1))}
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
