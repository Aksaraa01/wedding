/**
 * Client-safe helpers for the one project name field used by the organizer
 * back office. A project can be a couple ("Alya & Dimas") or any single client
 * name ("Sesi foto keluarga"), so never assume both halves exist.
 */

export function coupleLabel(bride?: string | null, groom?: string | null): string {
  const first = String(bride || "").trim()
  const second = String(groom || "").trim()
  if (first && second) return `${first} & ${second}`
  return first || second || "Tanpa nama"
}

/** "Alya & Dimas" -> two names, anything else stays in the first slot. */
export function splitCoupleName(value: string): { bride: string; groom: string } {
  const raw = String(value || "").trim()
  if (!raw) return { bride: "", groom: "" }
  const parts = raw.split(/\s*&\s*/).filter(Boolean)
  if (parts.length === 2) return { bride: parts[0], groom: parts[1] }
  return { bride: raw, groom: "" }
}
