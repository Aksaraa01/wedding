import { orderVerticalConfig } from "@/lib/orderFlow"

/** One field the client fills on the order sheet, configured by the organizer. */
export type OrderFormField = {
  key: string
  label: string
  type: "text" | "number" | "textarea"
  required: boolean
  enabled: boolean
}

export const CUSTOM_FIELD_PREFIX = "custom_"

/** Vertical defaults (all optional) used until the organizer configures fields. */
export function defaultOrderFormFields(vertical: string | null | undefined): OrderFormField[] {
  return orderVerticalConfig(vertical).fields.map((field) => ({
    key: field.key,
    label: field.label,
    type: field.type === "number" ? "number" : "text",
    required: false,
    enabled: true,
  }))
}

function normalizeField(raw: unknown): OrderFormField | null {
  if (!raw || typeof raw !== "object") return null
  const item = raw as Record<string, unknown>
  const key = String(item.key || "").trim()
  if (!/^[a-z][a-z0-9_]{0,48}$/.test(key)) return null
  const label = String(item.label || "").trim().slice(0, 80) || key
  const type = item.type === "number" ? "number" : item.type === "textarea" ? "textarea" : "text"
  return {
    key,
    label,
    type,
    required: item.required === true,
    enabled: item.enabled !== false,
  }
}

/**
 * Saved fields win; an empty/absent list falls back to the vertical defaults.
 * Known keys keep their semantic type; custom keys must use the `custom_` prefix.
 */
export function resolveOrderFormFields(
  vertical: string | null | undefined,
  saved: unknown,
): OrderFormField[] {
  if (!Array.isArray(saved)) return defaultOrderFormFields(vertical)
  const fields = saved.map(normalizeField).filter((field): field is OrderFormField => Boolean(field))
  return fields.length > 0 ? fields : defaultOrderFormFields(vertical)
}

export function slugifyFieldLabel(label: string, taken: string[]): string {
  const base = String(label || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 36)
  const stem = `${CUSTOM_FIELD_PREFIX}${base || "field"}`
  let key = stem
  let index = 2
  while (taken.includes(key)) {
    key = `${stem}_${index++}`
  }
  return key
}
