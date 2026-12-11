"use client"

import { compressImage } from "@/lib/imageCompress"
import type { TicketAttachment } from "./types"

/** Compress-on-client then upload to the ops attachment folder. */
export async function uploadTicketAttachment(file: File): Promise<TicketAttachment> {
  let prepared: File = file
  if (file.type.startsWith("image/")) {
    try {
      prepared = await compressImage(file, { maxBytes: 1.8 * 1024 * 1024, maxDimension: 1800 })
    } catch {
      prepared = file
    }
  }

  const form = new FormData()
  form.append("file", prepared, prepared.name || file.name || "lampiran")
  const res = await fetch("/api/ops/tickets/upload", { method: "POST", body: form })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data?.error || "Upload lampiran gagal.")
  return data.attachment as TicketAttachment
}
