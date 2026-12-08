import { NextResponse } from "next/server"
import { canEditPackages, requireWoMember } from "@/lib/woAuth"
import { saveWoMedia } from "@/lib/woMedia"

export const dynamic = "force-dynamic"

export async function POST(req: Request) {
  const guard = await requireWoMember(req)
  if (!guard.ok) return guard.res
  if (!canEditPackages(guard.member.role)) {
    return NextResponse.json({ error: "Peran Anda tidak dapat mengubah paket." }, { status: 403 })
  }

  try {
    const form = await req.formData()
    const file = form.get("file")
    if (!(file instanceof File)) return NextResponse.json({ error: "File tidak ditemukan." }, { status: 400 })

    const attachment = await saveWoMedia(file, {
      organizationId: guard.member.organization_id,
      folder: "packages",
      allowVideo: true,
      allowDocument: false,
    })
    return NextResponse.json({ attachment })
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Gagal mengunggah." }, { status: 400 })
  }
}
