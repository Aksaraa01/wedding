// Order flow configuration shared by the client catalogue (browser) and the
// submit/confirm services (server). Pure and client-safe: no database imports.

export type OrderVertical = "wedding" | "event" | "salon" | "photography" | "other"

export type DraftMode = "per_package" | "per_date"

export type OrderEventDetails = {
  event_name?: string
  bride_name?: string
  groom_name?: string
  guest_count?: number | null
  venue?: string
  /** Organizer-defined fields (keys prefixed `custom_`). */
  custom?: Record<string, string>
}

export type OrderEventFieldKey = keyof OrderEventDetails

export type OrderEventField = {
  key: OrderEventFieldKey
  label: string
  type: "text" | "number"
  required?: boolean
}

export type OrderVerticalConfig = {
  key: OrderVertical
  organizerLabel: string
  eventLabel: string
  unitLabel: string
  draftMode: DraftMode
  /** Salon-like verticals never ask for a guest count or venue. */
  usesGuests: boolean
  fields: OrderEventField[]
}

const VERTICALS: Record<OrderVertical, OrderVerticalConfig> = {
  wedding: {
    key: "wedding",
    organizerLabel: "Wedding Organizer",
    eventLabel: "pernikahan",
    unitLabel: "paket",
    draftMode: "per_package",
    usesGuests: true,
    fields: [
      { key: "bride_name", label: "Nama mempelai wanita", type: "text" },
      { key: "groom_name", label: "Nama mempelai pria", type: "text" },
      { key: "guest_count", label: "Estimasi tamu", type: "number" },
      { key: "venue", label: "Venue / lokasi", type: "text" },
    ],
  },
  event: {
    key: "event",
    organizerLabel: "Event Organizer",
    eventLabel: "acara",
    unitLabel: "paket",
    draftMode: "per_package",
    usesGuests: true,
    fields: [
      { key: "event_name", label: "Nama acara", type: "text" },
      { key: "guest_count", label: "Estimasi tamu", type: "number" },
      { key: "venue", label: "Venue / lokasi", type: "text" },
    ],
  },
  salon: {
    key: "salon",
    organizerLabel: "Beauty Salon",
    eventLabel: "perawatan",
    unitLabel: "layanan",
    draftMode: "per_date",
    usesGuests: false,
    fields: [
      { key: "event_name", label: "Nama klien", type: "text" },
      { key: "venue", label: "Cabang / lokasi", type: "text" },
    ],
  },
  photography: {
    key: "photography",
    organizerLabel: "Photography Studio",
    eventLabel: "sesi foto",
    unitLabel: "paket",
    draftMode: "per_date",
    usesGuests: false,
    fields: [
      { key: "event_name", label: "Nama sesi / klien", type: "text" },
      { key: "venue", label: "Lokasi sesi", type: "text" },
    ],
  },
  other: {
    key: "other",
    organizerLabel: "Organizer",
    eventLabel: "layanan",
    unitLabel: "paket",
    draftMode: "per_date",
    usesGuests: false,
    fields: [
      { key: "event_name", label: "Nama klien / acara", type: "text" },
      { key: "venue", label: "Lokasi", type: "text" },
    ],
  },
}

export function orderVerticalConfig(value: unknown): OrderVerticalConfig {
  const key = String(value || "")
  return key in VERTICALS ? VERTICALS[key as OrderVertical] : VERTICALS.wedding
}

export const ORDER_STATUS_LABEL: Record<string, string> = {
  unclaimed: "Belum diklaim",
  pending: "Menunggu konfirmasi",
  confirmed: "Dikonfirmasi",
  partially_confirmed: "Sebagian dikonfirmasi",
  cancelled: "Dibatalkan",
}

export const PAYMENT_STATUS_LABEL: Record<string, string> = {
  UNPAID: "Belum bayar",
  PARTIAL_DP: "DP",
  FULLY_PAID: "Lunas",
}

export const DRAFT_STATUS_LABEL: Record<string, string> = {
  draft: "Draf",
  confirmed: "Proyek",
  cancelled: "Dibatalkan",
}

export type OrderItemLike = {
  wo_package_id: string | null
  package_name: string
  unit_price: number
  qty: number
  event_date?: string | null
}

export function orderItemSubtotal(unitPrice: number, qty: number): number {
  return Math.max(0, Math.round(Number(unitPrice) || 0) * Math.max(1, Math.round(Number(qty) || 1)))
}

export function orderTotal(items: { unit_price: number; qty: number }[]): number {
  return items.reduce((sum, item) => sum + orderItemSubtotal(item.unit_price, item.qty), 0)
}

export type DraftPlan = {
  key: string
  name: string
  event_date: string | null
  details: OrderEventDetails
  items: OrderItemLike[]
}

function detailName(details: OrderEventDetails): string {
  const couple = [details.bride_name, details.groom_name].map((n) => String(n || "").trim()).filter(Boolean)
  if (couple.length === 2) return `${couple[0]} & ${couple[1]}`
  if (couple.length === 1) return couple[0]
  return String(details.event_name || "").trim()
}

function dateKey(value: string | null | undefined): string {
  return String(value || "").trim()
}

/**
 * Build the initial draft projects for an order.
 * - `per_package`: one draft per package line, even on the same date.
 * - `per_date`: one draft per date, holding every package on that date.
 */
export function buildDraftPlans(
  config: OrderVerticalConfig,
  items: OrderItemLike[],
  detailsByDate: Record<string, OrderEventDetails>,
): DraftPlan[] {
  const plans: DraftPlan[] = []

  if (config.draftMode === "per_package") {
    items.forEach((item, index) => {
      const date = dateKey(item.event_date)
      const details = detailsByDate[date] || {}
      const parts = [item.package_name]
      if (item.qty > 1) parts.push(`${item.qty} ${config.unitLabel}`)
      const person = detailName(details)
      if (person) parts.push(person)
      plans.push({
        key: `item-${index}`,
        name: parts.join(" · "),
        event_date: date || null,
        details,
        items: [item],
      })
    })
    return plans
  }

  const groups = new Map<string, OrderItemLike[]>()
  for (const item of items) {
    const date = dateKey(item.event_date)
    const bucket = groups.get(date) || []
    bucket.push(item)
    groups.set(date, bucket)
  }
  for (const [date, bucket] of groups) {
    const details = detailsByDate[date] || {}
    const person = detailName(details)
    const names = [...new Set(bucket.map((item) => item.package_name))].join(" + ")
    plans.push({
      key: date || "tanpa-tanggal",
      name: person || names || "Proyek baru",
      event_date: date || null,
      details,
      items: bucket,
    })
  }
  return plans
}

/** Keep only fields the vertical actually shows, so stray UI values never leak. */
export function normalizeEventDetails(
  config: OrderVerticalConfig,
  value: unknown,
  fields?: { key: string; type: "text" | "number" | "textarea"; enabled?: boolean }[],
): OrderEventDetails {
  const source = (value || {}) as Record<string, unknown>
  const out: OrderEventDetails = {}
  const writable = out as Record<string, unknown>
  const customSource = (source.custom || {}) as Record<string, unknown>
  const list = fields && fields.length > 0 ? fields : config.fields
  for (const field of list) {
    if ((field as { enabled?: boolean }).enabled === false) continue
    const isCustom = field.key.startsWith("custom_")
    const raw = isCustom ? customSource[field.key] : source[field.key]
    if (field.type === "number") {
      if (isCustom) {
        const text = String(raw ?? "").trim().slice(0, 160)
        if (text) writable.custom = { ...(writable.custom as Record<string, string> | undefined), [field.key]: text }
        continue
      }
      const n = Number(raw)
      if (Number.isFinite(n) && n > 0) writable[field.key] = Math.min(100_000, Math.round(n))
      continue
    }
    const text = String(raw ?? "").trim().slice(0, 300)
    if (!text) continue
    if (isCustom) {
      writable.custom = { ...(writable.custom as Record<string, string> | undefined), [field.key]: text }
    } else {
      writable[field.key] = text.slice(0, 160)
    }
  }
  return out
}

/** Human label for one order line, used on the client order sheet and detail. */
export function orderLineLabel(item: { package_name: string; qty: number }, unitLabel = "paket"): string {
  return item.qty > 1 ? `${item.package_name} × ${item.qty} ${unitLabel}` : item.package_name
}
