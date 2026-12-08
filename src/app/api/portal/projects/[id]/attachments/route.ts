import { NextResponse } from "next/server"
import { requireCoupleProfile } from "@/lib/portalAuth"
import { saveWoMedia } from "@/lib/woMedia"

export const dynamic = "force-dynamic"

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const auth = await requireCoupleProfile(req, id)
  if (!auth.ok) return auth.res
  if (!auth.profile.organization_id) {
    return NextResponse.json({ error: "Proyek ini tidak terhubung ke organizer." }, { status: 400 })
  }

  try {
    const form = await req.formData()
    const file = form.get("file")
    if (!(file instanceof File)) return NextResponse.json({ error: "File tidak ditemukan." }, { status: 400 })

    const attachment = await saveWoMedia(file, {
      organizationId: auth.profile.organization_id,
      folder: `projects/${id}/client`,
      allowVideo: true,
      allowDocument: true,
    })
    return NextResponse.json({ attachment })
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Gagal mengunggah." }, { status: 400 })
  }
}
