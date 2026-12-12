import { NextResponse } from "next/server"
import { canEditProjects, requireWoMember } from "@/lib/woAuth"
import { confirmOrder } from "@/lib/orderService"

export const dynamic = "force-dynamic"

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const guard = await requireWoMember(req)
  if (!guard.ok) return guard.res
  if (!canEditProjects(guard.member.role)) {
    return NextResponse.json({ error: "Peran Anda hanya dapat melihat." }, { status: 403 })
  }
  const { id } = await params

  let body: Record<string, unknown> = {}
  try {
    body = await req.json()
  } catch {
    body = {}
  }

  const result = await confirmOrder({
    organizationId: guard.member.organization_id,
    orderId: id,
    memberId: guard.member.id,
    draftIds: Array.isArray(body.draft_ids) ? body.draft_ids.map(String) : undefined,
  })
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status })
  }
  return NextResponse.json({
    success: true,
    order_status: result.orderStatus,
    profiles: result.profiles,
  })
}
