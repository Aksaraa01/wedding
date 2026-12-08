import { NextResponse } from "next/server"
import { requireWoMember } from "@/lib/woAuth"
import { getVapidPublicKey } from "@/lib/organizerPush"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const guard = await requireWoMember(req)
  if (!guard.ok) return guard.res
  return NextResponse.json({ publicKey: getVapidPublicKey() })
}
