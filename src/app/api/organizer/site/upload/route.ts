import { NextResponse } from "next/server"
import { ensureBucket, uploadFile } from "@/lib/storage"
import { requireWoMember } from "@/lib/woAuth"

export const dynamic = "force-dynamic"

const ALLOWED = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/heic",
  "image/heif",
])

export async function POST(req: Request) {
  const guard = await requireWoMember(req)
  if (!guard.ok) return guard.res
  if (guard.member.role === "viewer") {
    return NextResponse.json({ error: "Peran Anda hanya dapat melihat." }, { status: 403 })
  }

  try {
    const formData = await req.formData()
    const file = formData.get("file")
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "File tidak ditemukan." }, { status: 400 })
    }
    if (!ALLOWED.has(file.type)) {
      return NextResponse.json({ error: "Format gambar harus JPG, PNG, WebP, atau AVIF." }, { status: 400 })
    }

    await ensureBucket()
    const cleanName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_").slice(-80) || "website-image"
    const name = `${Date.now()}-${cleanName}`
    const folder = `wo/${guard.member.organization_id}/site`
    const url = await uploadFile(file, folder, name)

    return NextResponse.json({ url, path: `${folder}/${name}` })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal mengunggah gambar." },
      { status: 500 },
    )
  }
}
