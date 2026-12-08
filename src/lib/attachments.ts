export type WoAttachmentKind = "image" | "video" | "document"

export type WoAttachment = {
  id?: string
  kind: WoAttachmentKind
  url: string
  name: string
  mime: string
  size: number
}

export function attachmentKind(mime: string): WoAttachmentKind {
  if (mime.startsWith("image/")) return "image"
  if (mime.startsWith("video/")) return "video"
  return "document"
}

export function normalizeAttachments(raw: unknown): WoAttachment[] {
  if (!Array.isArray(raw)) return []
  const rows: Array<WoAttachment | null> = raw.map((item): WoAttachment | null => {
    if (!item || typeof item !== "object") return null
    const row = item as Record<string, unknown>
    const url = String(row.url || "").trim()
    if (!url) return null
    const mime = String(row.mime || "")
    const kind = (row.kind === "image" || row.kind === "video" || row.kind === "document"
      ? row.kind
      : attachmentKind(mime)) as WoAttachmentKind
    return {
      id: row.id ? String(row.id) : undefined,
      kind,
      url,
      name: String(row.name || "Lampiran"),
      mime,
      size: Number(row.size) || 0,
    }
  })
  return rows.filter((a): a is WoAttachment => a !== null).slice(0, 20)
}
