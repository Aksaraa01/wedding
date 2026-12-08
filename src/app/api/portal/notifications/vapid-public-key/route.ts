import { NextResponse } from "next/server"
import { requireCoupleProfile } from "@/lib/portalAuth"
import { getVapidPublicKey } from "@/lib/pushServer"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const profileId = new URL(req.url).searchParams.get("profileId") || ""
  if (!profileId) return NextResponse.json({ error: "Proyek tidak valid." }, { status: 400 })

  const guard = await requireCoupleProfile(req, profileId)
  if (!guard.ok) return guard.res

  return NextResponse.json({ publicKey: getVapidPublicKey() })
}
