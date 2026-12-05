"use client"

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react"
import { wishNameState } from "../shared/wishName"
import { normalizeLanguage, t } from "@/lib/i18n"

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
}

type Props = {
  weddingProfileId?: string
  guestId?: string
  guestName?: string
  guestLinkStrict?: boolean
  coupleName?: string
  copy: WishesCopy
  language?: "id" | "en"
}

const PAGE_SIZE = 4
const MAX_CHARS = 500
const DEMO_ID = "demo-wedding-profile-id"

const DEMO_WISHES: Wish[] = [
  {
    id: "demo-1",
    name: "The Tanoto Family",
    message:
      "May your life together be as generous as a garden in full bloom — long tables, warm light, and every chair filled.",
    created_at: new Date(Date.now() - 86_400_000).toISOString(),
  },
  {
    id: "demo-2",
    name: "Livia",
    message: "Two people I have watched choose each other, again and again. All our love for the day and all the days after.",
    created_at: new Date(Date.now() - 172_800_000).toISOString(),
  },
  {
    id: "demo-3",
    name: "Kevin",
    message: "Here is to the garden, the river, the flowers — and to the two of you, who make all of it worth celebrating.",
    created_at: new Date(Date.now() - 259_200_000).toISOString(),
  },
  {
    id: "demo-4",
    name: "Natasha",
    message: "Wishing you a marriage as steady as the old trees and as joyful as the first day of spring.",
    created_at: new Date(Date.now() - 345_600_000).toISOString(),
  },
]

function wishAgo(iso?: string, lang: "id" | "en" = "id"): string {
  if (!iso) return ""
  const diff = Date.now() - new Date(iso).getTime()
  const minutes = Math.floor(diff / 60_000)
  if (minutes < 1) return lang === "en" ? "Just now" : "Baru saja"
  if (minutes < 60) return lang === "en" ? `${minutes} min ago` : `${minutes} menit lalu`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return lang === "en" ? `${hours} h ago` : `${hours} jam lalu`
  const days = Math.floor(hours / 24)
  if (days === 1) return lang === "en" ? "Yesterday" : "Kemarin"
  return lang === "en" ? `${days} days ago` : `${days} hari lalu`
}

export default function Wishes({
  weddingProfileId,
  guestId,
  guestName,
  guestLinkStrict,
  coupleName,
  copy,
  language = "id",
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
    const en = lang === "en"
    if (!weddingProfileId || weddingProfileId === DEMO_ID) {
      setStatus("done")
      setFeedback(en ? "Preview mode — your wish was not saved." : "Mode pratinjau — ucapan tidak tersimpan.")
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
          name: name.trim() || guestName || (en ? "Guest" : "Tamu Undangan"),
          message: text,
          source: "invitation",
        }),
      })
      if (response.status === 409) {
        setStatus("error")
        setFeedback(en ? "You have already sent a wish. Thank you for your kindness." : "Anda sudah mengirim ucapan. Terima kasih atas doa Anda.")
        return
      }
      if (response.ok) {
        setStatus("done")
        setFeedback(en ? "Thank you. Your wish appears once it has been reviewed." : "Terima kasih. Ucapan Anda akan tampil setelah ditinjau.")
        setMessage("")
        window.setTimeout(() => {
          setStatus("idle")
          setFeedback("")
        }, 5000)
        return
      }
      setStatus("error")
      setFeedback(en ? "Too many messages right now. Please try again in a moment." : "Terlalu banyak pesan saat ini. Coba lagi sebentar lagi.")
    } catch {
      setStatus("error")
      setFeedback(en ? "Your wish could not be sent. Please check your connection." : "Ucapan Anda gagal dikirim. Periksa koneksi Anda.")
    }
  }, [weddingProfileId, guestId, guestName, name, message, status, lang])

  const totalPages = Math.max(1, Math.ceil(wishes.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages - 1)
  const pagedWishes = useMemo(
    () => wishes.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE),
    [wishes, currentPage]
  )

  return (
    <>
      <form
        className="fl-wishform"
        onSubmit={(event: FormEvent) => {
          event.preventDefault()
          void send()
        }}
      >
        <div className="fl-field">
          <label htmlFor="fl-wish-name">{copy.nameLabel}</label>
          <input
            id="fl-wish-name"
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

        <div className="fl-field">
          <label htmlFor="fl-wish-message">{copy.messageLabel}</label>
          <textarea
            id="fl-wish-message"
            value={message}
            onChange={(event) => setMessage(event.target.value.slice(0, MAX_CHARS))}
            placeholder={copy.messagePlaceholder}
            rows={4}
            maxLength={MAX_CHARS}
          />
          <p className="fl-field__counter">
            {message.length} / {MAX_CHARS}
          </p>
        </div>

        <button type="submit" className="fl-submit" disabled={status === "sending" || !message.trim()}>
          {status === "sending" ? (lang === "en" ? "Sending…" : "Mengirim…") : copy.submit}
        </button>

        {feedback && (
          <p className={`fl-field__feedback${status === "error" ? " is-error" : ""}`} role="status">
            {feedback}
          </p>
        )}
      </form>

      <div className="fl-wishlist">
        {!loaded && <p className="fl-field__feedback">{t("loadingWishes", lang)}</p>}
        {loaded && wishes.length === 0 && (
          <p className="fl-field__feedback">
            {copy.empty}
            {coupleName ? ` (${coupleName})` : ""}
          </p>
        )}

        {pagedWishes.map((wish) => (
          <article className="fl-wish" key={wish.id}>
            <p className="fl-wish__name">{wish.name || (lang === "en" ? "Guest" : "Tamu Undangan")}</p>
            <p className="fl-wish__text">{wish.message}</p>
            <p className="fl-wish__meta">{wishAgo(wish.created_at, lang)}</p>
          </article>
        ))}

        {totalPages > 1 && (
          <div className="fl-pager">
            <button
              type="button"
              aria-label={lang === "en" ? "Previous page" : "Halaman sebelumnya"}
              disabled={currentPage === 0}
              onClick={() => setPage((value) => Math.max(0, value - 1))}
            >
              ← {t("previous", lang)}
            </button>
            <span className="fl-pager__nums">
              {Array.from({ length: totalPages }, (_, index) => (
                <button
                  type="button"
                  key={index}
                  className={index === currentPage ? "is-active" : undefined}
                  aria-label={lang === "en" ? `Page ${index + 1}` : `Halaman ${index + 1}`}
                  onClick={() => setPage(index)}
                >
                  {index + 1}
                </button>
              ))}
            </span>
            <button
              type="button"
              aria-label={lang === "en" ? "Next page" : "Halaman berikutnya"}
              disabled={currentPage >= totalPages - 1}
              onClick={() => setPage((value) => Math.min(totalPages - 1, value + 1))}
            >
              {t("next", lang)} →
            </button>
          </div>
        )}
      </div>
    </>
  )
}
