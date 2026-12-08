import { randomUUID } from "crypto"
import { ensureBucket, uploadFile, UPLOAD_LIMITS } from "@/lib/storage"
import { attachmentKind, type WoAttachment } from "@/lib/attachments"

const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif", "image/heic", "image/heif"])
const VIDEO_TYPES = new Set(["video/mp4", "video/webm", "video/quicktime"])
const DOC_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
])

type Options = {
  organizationId: string
  folder: string
  allowVideo?: boolean
  allowDocument?: boolean
}

/** Validate + store one WO media file. Returns the attachment JSONB shape. */
export async function saveWoMedia(file: File, options: Options): Promise<WoAttachment> {
  const kind = attachmentKind(file.type)
  if (kind === "image" && !IMAGE_TYPES.has(file.type)) {
    throw new Error("Format gambar harus JPG, PNG, WebP, atau AVIF.")
  }
  if (kind === "video" && (!options.allowVideo || !VIDEO_TYPES.has(file.type))) {
    throw new Error("Format video harus MP4, WebM, atau MOV.")
  }
  if (kind === "document" && (!options.allowDocument || !DOC_TYPES.has(file.type))) {
    throw new Error("Dokumen harus PDF, DOC, atau DOCX.")
  }

  const limit = kind === "video" ? UPLOAD_LIMITS.video : kind === "document" ? UPLOAD_LIMITS.document : UPLOAD_LIMITS.images
  if (file.size > limit) {
    throw new Error(`File terlalu besar (maks ${(limit / 1024 / 1024).toFixed(0)}MB).`)
  }

  await ensureBucket()
  const cleanName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_").slice(-100) || "file"
  const name = `${Date.now()}-${cleanName}`
  const folder = `wo/${options.organizationId}/${options.folder}`
  const url = await uploadFile(file, folder, name)

  return {
    id: randomUUID(),
    kind,
    url,
    name: file.name,
    mime: file.type,
    size: file.size,
  }
}
