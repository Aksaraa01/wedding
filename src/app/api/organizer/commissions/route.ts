import { NextResponse } from "next/server"
import { requireWoMember } from "@/lib/woAuth"
import { commissionSummary, listCommissionSettings } from "@/lib/commerce"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const guard = await requireWoMember(req)
  if (!guard.ok) return guard.res

  const [summary, settings] = await Promise.all([
    commissionSummary(guard.member.organization_id),
    listCommissionSettings(guard.member.organization_id),
  ])
  return NextResponse.json({ summary, settings })
}
