import { NextResponse } from "next/server"
import { requireWoProject } from "@/lib/woAuth"
import { saveWoMedia } from "@/lib/woMedia"

export const dynamic = "force-dynamic"

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const guard = await requireWoProject(req, id)
  if (!guard.ok) return guard.res
  if (guard.member.role === "viewer") {
    return NextResponse.json({ error: "Peran Anda hanya dapat melihat." }, { status: 403 })
  }

  try {
    const form = await req.formData()
    const file = form.get("file")
    if (!(file instanceof File)) return NextResponse.json({ error: "File tidak ditemukan." }, { status: 400 })

    const attachment = await saveWoMedia(file, {
      organizationId: guard.member.organization_id,
      folder: `projects/${id}/updates`,
      allowVideo: true,
      allowDocument: true,
    })
    return NextResponse.json({ attachment })
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Gagal mengunggah." }, { status: 400 })
  }
}
