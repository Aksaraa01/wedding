// Film Roll countdown target. Scoped to this template on purpose: the shared
// countdownTarget() keeps its date-only convention for every other template.
//
// Target is the first upcoming session's date + start time. An unreadable
// start time falls back to that session's date at midnight — never to an
// invented hour. With no usable session, the estimated wedding date at
// midnight wins. Times are read in the zone named in the text (WIB/WITA/WIT),
// defaulting to Asia/Jakarta, so the result does not depend on the guest's
// browser timezone.

export interface FilmRollSession {
  date?: string
  time?: string
}

interface DateParts {
  year: number
  month: number
  day: number
}

function dateParts(value?: string | null): DateParts | null {
  const m = String(value || "").trim().match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!m) return null
  const year = Number(m[1])
  const month = Number(m[2])
  const day = Number(m[3])
  const probe = new Date(Date.UTC(year, month - 1, day))
  const valid =
    probe.getUTCFullYear() === year && probe.getUTCMonth() === month - 1 && probe.getUTCDate() === day
  return valid ? { year, month, day } : null
}

function offsetMinutesFor(text: string): number {
  const zone = text.toLowerCase().match(/\b(wita|wit|wib)\b/)
  if (zone?.[1] === "wita") return 8 * 60
  if (zone?.[1] === "wit") return 9 * 60
  return 7 * 60
}

function parseStartTime(raw?: string | null): { hour: number; minute: number } | null {
  const text = String(raw || "").trim()
  if (!text) return null
  const meridiem = text
    .replace(/a\.m\./gi, "am")
    .replace(/p\.m\./gi, "pm")
    .match(/\b(am|pm)\b/i)?.[1]
    ?.toLowerCase()
  const hm = text.match(/(\d{1,2})\s*[:.]\s*(\d{2})/)
  let hour: number
  let minute: number
  if (hm) {
    hour = Number(hm[1])
    minute = Number(hm[2])
  } else {
    const hourOnly = text.match(/(\d{1,2})\s*(am|pm)\b/i)
    if (!hourOnly) return null
    hour = Number(hourOnly[1])
    minute = 0
  }
  if (hour > 23 || minute > 59) return null
  if (meridiem === "pm" && hour < 12) hour += 12
  if (meridiem === "am" && hour === 12) hour = 0
  return { hour, minute }
}

function zoned(parts: DateParts, hour: number, minute: number, offsetMinutes: number): Date {
  return new Date(Date.UTC(parts.year, parts.month - 1, parts.day, hour, minute) - offsetMinutes * 60000)
}

function sessionTarget(session: FilmRollSession): Date | null {
  const parts = dateParts(session.date)
  if (!parts) return null
  const embedded = String(session.date || "").match(/[T ](\d{1,2}):(\d{2})/)
  const start = parseStartTime(session.time) || (embedded ? parseStartTime(`${embedded[1]}:${embedded[2]}`) : null)
  if (start) return zoned(parts, start.hour, start.minute, offsetMinutesFor(String(session.time || session.date || "")))
  return zoned(parts, 0, 0, offsetMinutesFor(String(session.time || "")))
}

export function filmRollCountdownTarget(
  sessions?: FilmRollSession[] | null,
  estimated?: string | null,
  nowMs: number = Date.now()
): Date | null {
  const targets = (sessions || []).map(sessionTarget).filter((d): d is Date => d !== null)
  if (targets.length > 0) {
    const upcoming = targets.filter((d) => d.getTime() > nowMs).sort((a, b) => a.getTime() - b.getTime())
    if (upcoming.length > 0) return upcoming[0]
    return targets[0]
  }
  const parts = dateParts(estimated)
  return parts ? zoned(parts, 0, 0, 7 * 60) : null
}
