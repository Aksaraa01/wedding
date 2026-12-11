import { NextResponse } from "next/server"
import { randomUUID } from "node:crypto"

import { requireOpsEmployee } from "@/lib/ops-auth"
import { uploadFile } from "@/lib/storage"
import { checkRateLimit, rateLimited } from "@/lib/rateLimit"
import { attachmentKind } from "@/lib/opsTickets"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

// Keep in sync with BUCKET_ALLOWED_MIME_TYPES in src/lib/storage.ts (xlsx/doc
// are absent there, so they are rejected here too instead of failing at the
// bucket boundary).
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"]
const DOC_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]
const MAX_IMAGE_BYTES = 2 * 1024 * 1024
const MAX_DOC_BYTES = 20 * 1024 * 1024

export async function POST(req: Request) {
  const auth = await requireOpsEmployee(req)
  if (!auth.ok) return auth.res

  const rl = checkRateLimit(`ops-ticket-upload:${auth.employee.id}`, 20, 10 * 60_000)
  if (!rl.ok) return rateLimited(rl.retryAfterMs!)

  let file: File | null = null
  try {
    const form = await req.formData()
    const value = form.get("file")
    if (value instanceof File) file = value
  } catch {
    return NextResponse.json({ error: "Format upload tidak valid." }, { status: 400 })
  }

  if (!file) return NextResponse.json({ error: "File tidak ditemukan." }, { status: 400 })

  const mime = file.type || "application/octet-stream"
  const isImage = mime.startsWith("image/") || IMAGE_TYPES.includes(mime)
  if (!isImage && !DOC_TYPES.includes(mime)) {
    return NextResponse.json(
      { error: "Tipe file tidak didukung. Gunakan gambar (JPG/PNG/WEBP/HEIC) atau PDF/DOC/DOCX." },
      { status: 400 },
    )
  }

  const limit = isImage ? MAX_IMAGE_BYTES : MAX_DOC_BYTES
  if (file.size > limit) {
    const mb = (limit / 1024 / 1024).toFixed(0)
    return NextResponse.json(
      { error: `File terlalu besar (maks ${mb}MB). Kompres dulu sebelum upload.` },
      { status: 400 },
    )
  }

  try {
    const url = await uploadFile(
      file,
      "ops-attachments",
      `${auth.employee.id}/${Date.now()}-${randomUUID().slice(0, 8)}`,
    )
    return NextResponse.json({
      attachment: {
        url,
        name: file.name || "Lampiran",
        mime,
        size: file.size,
        kind: attachmentKind(mime),
      },
    })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Upload gagal." },
      { status: 500 },
    )
  }
}
