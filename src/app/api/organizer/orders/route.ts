import { NextResponse } from "next/server"
import { requireWoMember } from "@/lib/woAuth"
import { listOrganizationOrders } from "@/lib/orderService"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const guard = await requireWoMember(req)
  if (!guard.ok) return guard.res

  const orders = await listOrganizationOrders(guard.member.organization_id)
  return NextResponse.json({ orders })
}
