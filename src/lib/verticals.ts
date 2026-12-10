/**
 * Organizer verticals. One list for the ops console, the tenant copy and the
 * website lead form, so adding a type never leaves one surface behind.
 *
 * `usesGuests` drives the "Estimasi tamu" field: a business without a guest
 * list (Lainnya) should not be asked for a headcount.
 */

export type OrgVerticalCode =
  | "wedding"
  | "event"
  | "photography"
  | "videography"
  | "salon"
  | "bridal"
  | "decor"
  | "catering"
  | "venue"
  | "kids"
  | "corporate"
  | "other"

export type OrgVerticalOption = {
  code: OrgVerticalCode
  label: string
  usesGuests: boolean
}

export const ORG_VERTICALS: OrgVerticalOption[] = [
  { code: "wedding", label: "Wedding Organizer", usesGuests: true },
  { code: "event", label: "Event Organizer", usesGuests: true },
  { code: "photography", label: "Photography Studio", usesGuests: true },
  { code: "videography", label: "Videography Studio", usesGuests: true },
  { code: "salon", label: "Salon / Beauty", usesGuests: true },
  { code: "bridal", label: "Bridal & Makeup", usesGuests: true },
  { code: "decor", label: "Dekorasi & Florist", usesGuests: true },
  { code: "catering", label: "Katering", usesGuests: true },
  { code: "venue", label: "Venue", usesGuests: true },
  { code: "kids", label: "Kids Party", usesGuests: true },
  { code: "corporate", label: "Corporate Event", usesGuests: true },
  { code: "other", label: "Lainnya", usesGuests: false },
]

const BY_CODE = new Map<string, OrgVerticalOption>(ORG_VERTICALS.map((item) => [item.code, item]))

export function normalizeVertical(value: unknown): OrgVerticalCode {
  const code = String(value || "")
  return BY_CODE.has(code) ? (code as OrgVerticalCode) : "wedding"
}

export function verticalLabel(value: unknown): string {
  return BY_CODE.get(String(value || ""))?.label || "Wedding Organizer"
}

export function verticalUsesGuests(value: unknown): boolean {
  return BY_CODE.get(normalizeVertical(value))?.usesGuests !== false
}

export function isOrgVertical(value: unknown): value is OrgVerticalCode {
  return BY_CODE.has(String(value || ""))
}
