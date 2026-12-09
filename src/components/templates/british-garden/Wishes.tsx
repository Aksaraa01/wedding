"use client"

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react"
import { wishNameState } from "../shared/wishName"
import { normalizeLanguage } from "@/lib/i18n"

type Wish = {
  id: string
  name: string | null
  message: string
  created_at: string
}

type Copy = {
  namePlaceholder: string
  nameLabel: string
  messagePlaceholder: string
  messageLabel: string
  submit: string
  empty: string
  more: string
}

type Props = {
  weddingProfileId?: string
  guestId?: string
  guestName?: string
  guestLinkStrict?: boolean
  nameFallback: string
  copy: Copy
  language?: "id" | "en"
}

const MAX_CHARS = 500
const PAGE = 10
const DEMO_ID = "demo-wedding-profile-id"

function wishDate(iso: string, lang: "id" | "en") {
  const d = new Date(iso)
  if (isNaN(d.getTime())) return { date: "", time: "" }
  const months =
    lang === "en"
      ? ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
      : ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"]
  return {
    date: `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()},`,
    time: d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false }),
  }
}

const DEMO_WISHES: Wish[] = [
  {
    id: "demo-1",
    name: "The Tanoto Family",
    message:
      "Wishing you a lifetime of quiet mornings and photographs worth keeping. May your home always smell of coffee and rain.",
    created_at: new Date(Date.now() - 86_400_000).toISOString(),
  },
  {
    id: "demo-2",
    name: "Livia & Arman",
    message: "Two of the kindest people we know. May this day, and every one after it, be as gentle as you are.",
    created_at: new Date(Date.now() - 172_800_000).toISOString(),
  },
  {
    id: "demo-3",
    name: "Kevin",
    message: "Congratulations! Wishing you both a marriage full of laughter, patience and very good food.",
    created_at: new Date(Date.now() - 259_200_000).toISOString(),
  },
]

export default function Wishes({
  weddingProfileId,
  guestId,
  guestName,
  guestLinkStrict,
  nameFallback,
  copy,
  language = "id",
}: Props) {
  const lang = normalizeLanguage(language)
  const [wishes, setWishes] = useState<Wish[]>([])
  const [loaded, setLoaded] = useState(false)
  const [visible, setVisible] = useState(PAGE)
  const { value: prefilledName, locked: nameLocked } = wishNameState(guestName, guestId, guestLinkStrict)
  const [name, setName] = useState(prefilledName)
  const [message, setMessage] = useState("")
  const [sending, setSending] = useState(false)
  const [feedback, setFeedback] = useState("")
  const [isError, setIsError] = useState(false)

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
    if (!text || sending) return
    const en = lang === "en"
    if (!weddingProfileId || weddingProfileId === DEMO_ID) {
      setFeedback(en ? "Preview mode — your wish was not saved." : "Mode pratinjau — ucapan tidak tersimpan.")
      setIsError(false)
      setMessage("")
      return
    }
    setSending(true)
    setFeedback("")
    setIsError(false)
    try {
      const response = await fetch("/api/wishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          wedding_profile_id: weddingProfileId,
          guest_id: guestId || null,
          name: name.trim() || guestName || nameFallback,
          message: text,
          source: "invitation",
        }),
      })
      if (response.status === 409) {
        setIsError(true)
        setFeedback(
          en ? "You have already sent a wish. Thank you for your kindness." : "Anda sudah mengirim ucapan. Terima kasih atas doa Anda."
        )
        return
      }
      if (response.ok) {
        setFeedback(
          en
            ? "Thank you. Your wish appears once it has been reviewed."
            : "Terima kasih. Ucapan Anda akan tampil setelah ditinjau."
        )
        setMessage("")
        return
      }
      setIsError(true)
      setFeedback(en ? "Too many messages right now. Please try again in a moment." : "Terlalu banyak pesan saat ini. Coba lagi sebentar lagi.")
    } catch {
      setIsError(true)
      setFeedback(en ? "Your wish could not be sent. Please check your connection." : "Ucapan Anda gagal dikirim. Periksa koneksi Anda.")
    } finally {
      setSending(false)
    }
  }, [weddingProfileId, guestId, guestName, nameFallback, name, message, sending, lang])

  const shown = useMemo(() => wishes.slice(0, visible), [wishes, visible])

  return (
    <>
      <div className="wedding-wish-form">
        <form
          onSubmit={(event: FormEvent) => {
            event.preventDefault()
            void send()
          }}
        >
          {!nameLocked && (guestLinkStrict === false || !guestId) && (
            <div className="form-group guest-name-wrap">
              <input
                className="form-control guest-name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder={copy.namePlaceholder}
                aria-label={copy.nameLabel}
                maxLength={80}
                autoComplete="name"
              />
            </div>
          )}
          <div className="submit-wish-wrap">
            <div className="form-group guest-comment-wrap">
              <textarea
                className="form-control guest-comment"
                value={message}
                onChange={(event) => setMessage(event.target.value.slice(0, MAX_CHARS))}
                placeholder={copy.messagePlaceholder}
                aria-label={copy.messageLabel}
                rows={1}
                maxLength={MAX_CHARS}
                required
              />
            </div>
            <div className="submit-comment-wrap">
              <button type="submit" className="submit submit-comment" disabled={sending} aria-busy={sending}>
                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 14 14" fill="none" aria-hidden>
                  <path
                    d="M13.7074 0.292666C13.5817 0.166999 13.4247 0.0771254 13.2527 0.032304C13.0807 -0.0125174 12.8998 -0.0106664 12.7287 0.0376662H12.7193L0.723074 3.67767C0.528321 3.73379 0.35522 3.84777 0.226711 4.0045C0.0982012 4.16123 0.0203499 4.35331 0.00347341 4.55529C-0.0134031 4.75727 0.031492 4.9596 0.132209 5.13549C0.232927 5.31137 0.384711 5.4525 0.567449 5.54017L5.87495 8.12517L8.4562 13.4295C8.53648 13.6009 8.66413 13.7456 8.82405 13.8468C8.98397 13.9479 9.16949 14.0011 9.3587 14.0002C9.38745 14.0002 9.4162 13.9989 9.44495 13.9964C9.64676 13.9801 9.83875 13.9024 9.99515 13.7738C10.1516 13.6452 10.2649 13.4719 10.3199 13.277L13.9574 1.28079C13.9574 1.27767 13.9574 1.27454 13.9574 1.27142C14.0064 1.10077 14.0091 0.920163 13.9651 0.748153C13.9212 0.576143 13.8322 0.418931 13.7074 0.292666ZM9.36432 12.9908L9.3612 12.9995V12.9952L6.85745 7.85142L9.85745 4.85142C9.94726 4.75689 9.99659 4.63101 9.99492 4.50063C9.99325 4.37025 9.94071 4.24568 9.84851 4.15348C9.75631 4.06128 9.63174 4.00874 9.50136 4.00707C9.37098 4.0054 9.2451 4.05473 9.15057 4.14454L6.15057 7.14454L1.00495 4.64079H1.00057H1.00932L12.9999 1.00017L9.36432 12.9908Z"
                    fill="currentColor"
                  />
                </svg>
              </button>
            </div>
          </div>
        </form>
        {feedback ? (
          <p className={`bg-wish-feedback${isError ? " is-error" : ""}`} role="status">
            {feedback}
          </p>
        ) : null}
      </div>

      <div className={`comment-wrap${loaded ? " show" : ""}`}>
        {loaded && wishes.length === 0 ? <p className="bg-wish-empty">{copy.empty}</p> : null}
        {shown.map((wish) => (
          <div className="comment-item" key={wish.id}>
            <div className="comment-head">
              <p className="comment-name">{wish.name || nameFallback}</p>
              <span className="comment-date">
                {wishDate(wish.created_at, lang).date}
                <br />
                {wishDate(wish.created_at, lang).time}
              </span>
            </div>
            <div className="comment-body">
              <p className="comment-caption">{wish.message}</p>
            </div>
          </div>
        ))}
      </div>

      {wishes.length > visible ? (
        <div className="more-comment-wrap show">
          <button type="button" className="bg-wish-more" onClick={() => setVisible((v) => v + PAGE)}>
            {copy.more}
          </button>
        </div>
      ) : null}
    </>
  )
}
