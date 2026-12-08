import { NextResponse } from "next/server"
import { requireWoMember } from "@/lib/woAuth"
import { getAksaraaCatalogue } from "@/lib/aksaraaCatalogue"

export const dynamic = "force-dynamic"

// GET /api/organizer/catalogue — official Aksaraa products + organizer margin.
export async function GET(req: Request) {
  const guard = await requireWoMember(req)
  if (!guard.ok) return guard.res

  try {
    const { groups, site_url } = await getAksaraaCatalogue(guard.member.organization_id)
    return NextResponse.json({
      groups,
      packages_url: `${site_url.replace(/\/$/, "")}/customize`,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal memuat katalog."
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
