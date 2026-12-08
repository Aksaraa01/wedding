"use client"

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react"
import { wishNameState } from "../shared/wishName"
import { formatWishAgo, normalizeLanguage, t, tf } from "@/lib/i18n"

type Wish = {
  id: string
  name: string | null
  message: string
  created_at: string
}

type Props = {
  weddingProfileId?: string
  guestId?: string
  guestName?: string
  guestLinkStrict?: boolean
  language?: "id" | "en"
  nameLabel: string
  namePlaceholder: string
  messageLabel: string
  messagePlaceholder: string
  submitLabel: string
  emptyLabel: string
}

const PAGE_SIZE = 5
const MAX_CHARS = 500
const DEMO_ID = "demo-wedding-profile-id"

const DEMO_WISHES: Wish[] = [
  {
    id: "demo-1",
    name: "Viola Meriana",
    message:
      "Marriage marks the beginning of forever. As you exchange your vows, remember that love is not just about finding the perfect person, but about growing together, supporting one another, and building a life full of meaning and joy.",
    created_at: new Date(Date.now() - 86_400_000).toISOString(),
  },
  {
    id: "demo-2",
    name: "Fransisca",
    message:
      "People have something to end in order to start another series of lives. Our prayers for you, be patient, understanding each other, fight for your love and enjoy your life ahead.",
    created_at: new Date(Date.now() - 172_800_000).toISOString(),
  },
  {
    id: "demo-3",
    name: "Keisya Ava",
    message:
      "Congratulations on your wedding. Warmest wishes on your big day and as you start a new chapter of life and love together.",
    created_at: new Date(Date.now() - 259_200_000).toISOString(),
  },
  {
    id: "demo-4",
    name: "Natasha Angelia",
    message:
      "Congratulations! Wishing you both a beautiful marriage and a wonderful journey ahead. So happy for the two of you.",
    created_at: new Date(Date.now() - 345_600_000).toISOString(),
  },
  {
    id: "demo-5",
    name: "Kevin Aurelio",
    message:
      "Congratulations on your wedding. May your life together be filled with love, joy and happiness, today and always.",
    created_at: new Date(Date.now() - 432_000_000).toISOString(),
  },
]

// Romano — the reference's wishes wall (name, message, counter, paginated feed)
// wired to the shared /api/wishes contract. Markup and classes are the
// reference's own, so the Elementor CSS styles it unchanged.
export default function Wishes({
  weddingProfileId,
  guestId,
  guestName,
  guestLinkStrict,
  language = "id",
  nameLabel,
  namePlaceholder,
  messageLabel,
  messagePlaceholder,
  submitLabel,
  emptyLabel,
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
    setName(prefilledName)
  }, [prefilledName])

  useEffect(() => {
    if (!weddingProfileId) {
      setLoaded(true)
      return
    }
    if (weddingProfileId === DEMO_ID) {
      setWishes(DEMO_WISHES)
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
  }, [weddingProfileId])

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
          name: name.trim() || guestName || t("guestHonored", lang),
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
    <div className="elementor-element elementor-element-5bfc3e6d spread-btn-align-left elementor-widget elementor-widget-spread-wishes">
      <div className="elementor-widget-container">
        <div className="spread-wishes-wrapper">
          <form
            className="spread-wishes-form"
            onSubmit={(event: FormEvent) => {
              event.preventDefault()
              void send()
            }}
          >
            <div className="spread-form-group">
              <label htmlFor="romano-wish-name">{nameLabel}</label>
              <input
                id="romano-wish-name"
                className="spread-wish-input spread-wish-author-input"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder={namePlaceholder}
                maxLength={80}
                autoComplete="name"
                readOnly={nameLocked}
                aria-readonly={nameLocked}
              />
            </div>
            <div className="spread-form-group">
              <label htmlFor="romano-wish-message">{messageLabel}</label>
              <textarea
                id="romano-wish-message"
                className="spread-wish-textarea spread-wish-message-input"
                value={message}
                onChange={(event) => setMessage(event.target.value.slice(0, MAX_CHARS))}
                placeholder={messagePlaceholder}
                rows={4}
                maxLength={MAX_CHARS}
              />
              <div className="spread-char-counter">
                <span className="current">{message.length}</span> / {MAX_CHARS}
              </div>
            </div>
            <div className="spread-wish-btn-wrapper">
              <button
                className="spread-wish-submit-btn"
                type="submit"
                disabled={status === "sending" || !message.trim()}
              >
                <span>{status === "sending" ? t("sending", lang) : submitLabel}</span>
              </button>
            </div>
            <div
              className={`spread-wish-alert${status === "error" ? " is-error" : ""}${status === "done" ? " is-success" : ""}`}
              role="status"
              style={feedback ? undefined : { display: "none" }}
            >
              {feedback}
            </div>
          </form>

          <div className="spread-wishes-list-container">
            <div className="spread-wishes-list">
              {!loaded ? <p className="spread-wish-content">{t("loadingWishes", lang)}</p> : null}
              {loaded && wishes.length === 0 ? <p className="spread-wish-content">{emptyLabel}</p> : null}
              {pagedWishes.map((wish) => (
                <div className="spread-wish-item" key={wish.id}>
                  <div className="spread-wish-header">
                    <strong className="spread-wish-author">{wish.name || t("guestHonored", lang)}</strong>
                  </div>
                  <div className="spread-wish-content">{wish.message}</div>
                  <div className="spread-wish-date">{formatWishAgo(wish.created_at, lang)}</div>
                </div>
              ))}
            </div>
            {totalPages > 1 ? (
              <div className="spread-wishes-pagination">
                {Array.from({ length: totalPages }).map((_, i) => (
                  <button
                    type="button"
                    key={`page-${i}`}
                    className={`spread-wishes-pagination-btn${i === currentPage ? " active" : ""}`}
                    onClick={() => setPage(i)}
                    aria-label={tf("pageN", lang, { n: i + 1 })}
                    aria-current={i === currentPage ? "page" : undefined}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  type="button"
                  className="spread-wishes-pagination-btn spread-page-next"
                  onClick={() => setPage((value) => Math.min(totalPages - 1, value + 1))}
                  disabled={currentPage >= totalPages - 1}
                  aria-label={t("nextPage", lang)}
                >
                  {t("nextLabel", lang)}
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}
