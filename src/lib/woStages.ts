// WO planning pipeline. Defaults are seeded per organization into
// `organization_stages`; every helper accepts the tenant's own list so a WO can
// rename, reorder, add, or remove stages without a code deploy.

export type WoStage = {
  id?: string
  code: string
  label: string
  short: string
  progress: number
  description: string
  sort_order?: number
}

export const DEFAULT_WO_STAGES: WoStage[] = [
  { code: "new", label: "Proyek Masuk", short: "Masuk", progress: 5, description: "Data klien diterima dan proyek disiapkan." },
  { code: "consultation", label: "Konsultasi", short: "Konsultasi", progress: 15, description: "Diskusi konsep, budget, tanggal, dan kebutuhan acara." },
  { code: "booking", label: "Booking & DP", short: "Booking", progress: 30, description: "Paket dipilih dan DP dikonfirmasi." },
  { code: "concept", label: "Konsep & Vendor", short: "Konsep", progress: 45, description: "Moodboard, vendor, dan rundown mulai disusun." },
  { code: "design", label: "Desain & Undangan", short: "Desain", progress: 60, description: "Dekorasi, undangan, dan detail acara difinalisasi." },
  { code: "production", label: "Produksi & Gladi", short: "Produksi", progress: 80, description: "Persiapan teknis, gladi, dan koordinasi hari-H." },
  { code: "event", label: "Hari-H", short: "Hari-H", progress: 95, description: "Acara berlangsung dan tim mendampingi penuh." },
  { code: "completed", label: "Selesai", short: "Selesai", progress: 100, description: "Acara selesai dan proyek diarsipkan." },
]

/** Backwards-compatible alias for modules that still import the default list. */
export const WO_STAGES = DEFAULT_WO_STAGES

export function isWoStageCode(value: unknown, stages: WoStage[] = DEFAULT_WO_STAGES): value is string {
  return typeof value === "string" && stages.some((s) => s.code === value)
}

export function woStage(code: string | null | undefined, stages: WoStage[] = DEFAULT_WO_STAGES): WoStage {
  return stages.find((s) => s.code === code) ?? stages[0] ?? DEFAULT_WO_STAGES[0]
}

export function woStageLabel(code: string | null | undefined, stages: WoStage[] = DEFAULT_WO_STAGES): string {
  return woStage(code, stages).label
}

export function woStageProgress(code: string | null | undefined, stages: WoStage[] = DEFAULT_WO_STAGES): number {
  return woStage(code, stages).progress
}

export function canMoveTo(current: string, next: string, stages: WoStage[] = DEFAULT_WO_STAGES): boolean {
  if (current === next) return true
  const from = stages.findIndex((s) => s.code === current)
  const to = stages.findIndex((s) => s.code === next)
  return from >= 0 && to >= 0
}

export function normalizeStages(raw: unknown): WoStage[] {
  if (!Array.isArray(raw)) return DEFAULT_WO_STAGES
  const stages: Array<WoStage | null> = raw.map((s): WoStage | null => {
    if (!s || typeof s !== "object") return null
    const row = s as Record<string, unknown>
    const code = String(row.code || "").trim()
    const label = String(row.label || "").trim()
    if (!code || !label) return null
    return {
      id: row.id ? String(row.id) : undefined,
      code,
      label,
      short: String(row.short_label || row.short || label).trim(),
      progress: Math.max(0, Math.min(100, Number(row.progress) || 0)),
      description: String(row.description || "").trim(),
      sort_order: row.sort_order === undefined ? undefined : Number(row.sort_order) || 0,
    }
  })
  const clean = stages.filter((s): s is WoStage => s !== null)
  return clean.length > 0 ? clean : DEFAULT_WO_STAGES
}
