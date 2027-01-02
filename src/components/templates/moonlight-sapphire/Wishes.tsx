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
  whatsappPlaceholder: string
  attending: string
  notAttending: string
  guestCount: string
  decreaseGuests: string
  increaseGuests: string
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

const PAGE_SIZE = 5
const MAX_CHARS = 1000
const MAX_GUESTS = 10
const DEMO_ID = "demo-wedding-profile-id"

function demoWishes(lang: "id" | "en"): Wish[] {
  const base: [string, string, string, string][] = [
    [
      "Rani & Keluarga",
      "Selamat menempuh hidup baru, semoga sakinah mawaddah warahmah.",
      "Rani & Family",
      "Wishing you a blessed new beginning, full of love, peace and mercy.",
    ],
    [
      "Bagus Prasetyo",
      "Turut berbahagia untuk kalian berdua. Sampai jumpa di Yogyakarta!",
      "Bagus Prasetyo",
      "So happy for the two of you. See you in Yogyakarta!",
    ],
    [
      "Sinta & Dimas",
      "Semoga hari kalian dipenuhi tawa dan dikelilingi orang-orang tercinta.",
      "Sinta & Dimas",
      "May your day be full of laughter and surrounded by the people you love most.",
    ],
    [
      "Keluarga Wibisono",
      "Dengan penuh doa, kami berharap rumah kalian selalu hangat dan penuh berkah.",
      "The Wibisono Family",
      "With all our prayers, may your home always be warm and full of blessings.",
    ],
    [
      "Nadia Putri",
      "Selamat, ya! Semoga kalian saling menguatkan dalam suka maupun duka.",
      "Nadia Putri",
      "Congratulations! May you always strengthen each other through every season.",
    ],
    [
      "Arif Hidayat",
      "Semoga cinta kalian tumbuh semakin dalam seiring berjalannya waktu.",
      "Arif Hidayat",
      "May your love grow deeper with every passing year.",
    ],
    [
      "Ibu Ratna",
      "Terima kasih telah mengundang kami. Doa terbaik untuk kedua mempelai.",
      "Mrs. Ratna",
      "Thank you for inviting us. Our very best prayers for you both.",
    ],
    [
      "Teman Satu Kantor",
      "Dari rekan kerja menjadi rekan hidup. Selamat menempuh babak baru!",
      "Office Friends",
      "From colleagues to life partners. Congratulations on this new chapter!",
    ],
    [
      "Dewi Lestari",
      "Semoga setiap langkah kalian dijaga dan setiap doa dikabulkan.",
      "Dewi Lestari",
      "May every step you take be guarded and every prayer be answered.",
    ],
    [
      "Fajar & Rara",
      "Turut berbahagia! Semoga pernikahan kalian menjadi rumah yang tenang.",
      "Fajar & Rara",
      "So happy for you both! May your marriage be a peaceful home.",
    ],
    [
      "Keluarga Santosa",
      "Selamat bertemu keluarga baru. Semoga selalu rukun dan bahagia.",
      "The Santosa Family",
      "Congratulations on joining two families. May you always live in harmony and joy.",
    ],
    [
      "Sahabat Lama",
      "Akhirnya hari ini tiba. Kami turut merayakan kebahagiaan kalian.",
      "Old Friends",
      "The day is finally here. We are celebrating your happiness with you.",
    ],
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
  const [whatsapp, setWhatsapp] = useState("")
  const [attendance, setAttendance] = useState<"yes" | "no">("yes")
  const [guests, setGuests] = useState(1)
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

  return (
    <div className="ms-wishes-ui">
      <form
        className="ms-wish-form ms-reveal"
        data-ms-reveal
        onSubmit={(event: FormEvent) => {
          event.preventDefault()
          void send()
        }}
      >
        <input
          id="ms-wish-name"
          className="ms-wish-input"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder={copy.namePlaceholder}
          aria-label={copy.nameLabel}
          name="name"
          autoComplete="name"
          maxLength={80}
          readOnly={nameLocked}
          aria-readonly={nameLocked}
          data-locked={nameLocked ? "true" : undefined}
        />

        <input
          id="ms-wish-whatsapp"
          className="ms-wish-input"
          type="tel"
          value={whatsapp}
          onChange={(event) => setWhatsapp(event.target.value)}
          placeholder={copy.whatsappPlaceholder}
          aria-label={copy.whatsappPlaceholder}
          name="whatsapp"
          autoComplete="tel"
          inputMode="tel"
          maxLength={30}
        />

        <div className="ms-wish-attend" role="group" aria-label={copy.attending}>
          <button
            type="button"
            className={`ms-wish-toggle${attendance === "yes" ? " is-active" : ""}`}
            aria-pressed={attendance === "yes"}
            onClick={() => setAttendance("yes")}
          >
            {copy.attending}
          </button>
          <button
            type="button"
            className={`ms-wish-toggle${attendance === "no" ? " is-active" : ""}`}
            aria-pressed={attendance === "no"}
            onClick={() => setAttendance("no")}
          >
            {copy.notAttending}
          </button>
        </div>

        <div className="ms-wish-stepper">
          <span className="ms-wish-stepper__label">{copy.guestCount}</span>
          <button
            type="button"
            className="ms-wish-stepper__btn"
            aria-label={copy.decreaseGuests}
            disabled={guests <= 1}
            onClick={() => setGuests((value) => Math.max(1, value - 1))}
          >
            <span aria-hidden="true">−</span>
          </button>
          <span className="ms-wish-stepper__count" aria-live="polite">
            {guests}
          </span>
          <button
            type="button"
            className="ms-wish-stepper__btn"
            aria-label={copy.increaseGuests}
            disabled={guests >= MAX_GUESTS}
            onClick={() => setGuests((value) => Math.min(MAX_GUESTS, value + 1))}
          >
            <span aria-hidden="true">+</span>
          </button>
        </div>

        <textarea
          id="ms-wish-message"
          className="ms-wish-textarea"
          value={message}
          onChange={(event) => setMessage(event.target.value.slice(0, MAX_CHARS))}
          placeholder={copy.messagePlaceholder}
          aria-label={copy.messageLabel}
          name="message"
          rows={3}
          maxLength={MAX_CHARS}
        />
        <p className="ms-wish-counter" aria-hidden="true">
          {`${message.length}/${MAX_CHARS}`}
        </p>

        <button
          type="submit"
          className="ms-btn ms-btn--gold ms-wish-submit"
          disabled={status === "sending" || !message.trim()}
        >
          {status === "sending" ? t("sending", lang) : copy.submit}
        </button>

        {feedback && (
          <p className={`ms-wish-feedback${status === "error" ? " is-error" : ""}`} role="status">
            {feedback}
          </p>
        )}
      </form>

      <div className="ms-wish-feed ms-reveal" data-ms-reveal>
        {!loaded && <p className="ms-wish-empty">{copy.loading || t("loadingWishes", lang)}</p>}
        {loaded && wishes.length === 0 && (
          <p className="ms-wish-empty">
            {emptyText}
            {coupleName ? ` — ${coupleName}` : ""}
          </p>
        )}

        {wishes.length > 0 && (
          <>
            <div className="ms-wish-scroller">
              {pagedWishes.map((wish) => (
                <article className="ms-wish-card" key={wish.id}>
                  <header className="ms-wish-card__head">
                    <p className="ms-wish-card__name">{wish.name || t("honoredGuest", lang)}</p>
                    <span className="ms-wish-card__date">{formatWishAgo(wish.created_at, lang)}</span>
                  </header>
                  <p className="ms-wish-card__text">{wish.message}</p>
                </article>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="ms-wish-pager">
                <button
                  type="button"
                  className="ms-wish-pager__btn"
                  aria-label={t("previousPage", lang)}
                  disabled={currentPage === 0}
                  onClick={() => setPage((value) => Math.max(0, value - 1))}
                >
                  {copy.prev}
                </button>
                <span className="ms-wish-pager__info">
                  {`${currentPage + 1} / ${totalPages}`}
                </span>
                <button
                  type="button"
                  className="ms-wish-pager__btn"
                  aria-label={t("nextPage", lang)}
                  disabled={currentPage >= totalPages - 1}
                  onClick={() => setPage((value) => Math.min(totalPages - 1, value + 1))}
                >
                  {copy.next}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
