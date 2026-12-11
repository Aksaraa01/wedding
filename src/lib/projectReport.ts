export type ProjectReportDateField = "project" | "wedding"

export type ProjectReportRow = {
  id: string
  couple: string
  slug: string
  project_date: string
  wedding_date: string
  stage_label: string
  progress: number
  package_name: string
  total_amount: number
  paid_amount: number
  remaining_amount: number
  payment_status: string
}

export type ProjectReportSummary = {
  count: number
  total: number
  paid: number
  remaining: number
}

export function projectAmounts(total: unknown, paid: unknown, paymentStatus: unknown) {
  const value = Math.max(0, Math.round(Number(total) || 0))
  const recorded = Math.max(0, Math.round(Number(paid) || 0))
  const settled = paymentStatus === "FULLY_PAID" ? value : Math.min(value, recorded)
  return { total: value, paid: settled, remaining: Math.max(0, value - settled) }
}

export function summarizeProjects(rows: Pick<ProjectReportRow, "total_amount" | "paid_amount" | "remaining_amount">[]): ProjectReportSummary {
  return rows.reduce(
    (sum, row) => ({
      count: sum.count + 1,
      total: sum.total + row.total_amount,
      paid: sum.paid + row.paid_amount,
      remaining: sum.remaining + row.remaining_amount,
    }),
    { count: 0, total: 0, paid: 0, remaining: 0 },
  )
}

/** dd/mm/yyyy in WIB for timestamps and date-only strings. */
export function formatReportDate(value: string | null | undefined): string {
  const raw = String(value || "").trim()
  if (!raw) return ""
  const dateOnly = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (dateOnly) return `${dateOnly[3]}/${dateOnly[2]}/${dateOnly[1]}`
  const date = new Date(raw)
  if (!Number.isFinite(date.getTime())) return ""
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).formatToParts(date)
  const get = (type: string) => parts.find((part) => part.type === type)?.value || ""
  return `${get("day")}/${get("month")}/${get("year")}`
}

export function parseDateField(value: string | null | undefined): ProjectReportDateField {
  return value === "wedding" ? "wedding" : "project"
}

export function isValidDateInput(value: string | null | undefined): value is string {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(value || ""))
}

/** First instant of a WIB calendar day, as an ISO timestamp for timestamptz columns. */
export function wibDayStart(date: string): string {
  return new Date(`${date}T00:00:00+07:00`).toISOString()
}

/** Exclusive upper bound: the first instant of the next WIB calendar day. */
export function wibDayEndExclusive(date: string): string {
  const next = new Date(`${date}T00:00:00+07:00`)
  next.setUTCDate(next.getUTCDate() + 1)
  return next.toISOString()
}

type DateFilterable<T> = {
  gte(column: string, value: string): T
  lte(column: string, value: string): T
  lt(column: string, value: string): T
}

/**
 * Applies a report date filter to a PostgREST query builder. Wedding dates are
 * `date` columns (inclusive both ends); project dates are `timestamptz`
 * `created_at`, filtered on WIB calendar days so "to = today" includes today.
 */
export function applyReportDateFilter<T extends DateFilterable<T>>(
  query: T,
  filters: { dateField: ProjectReportDateField; from: string; to: string },
): T {
  if (filters.dateField === "wedding") {
    let next = query
    if (filters.from) next = next.gte("estimated_wedding_date", filters.from)
    if (filters.to) next = next.lte("estimated_wedding_date", filters.to)
    return next
  }
  let next = query
  if (filters.from) next = next.gte("created_at", wibDayStart(filters.from))
  if (filters.to) next = next.lt("created_at", wibDayEndExclusive(filters.to))
  return next
}
