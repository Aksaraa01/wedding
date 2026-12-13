import { NextResponse } from "next/server"
import { canEditProjects, requireWoMember } from "@/lib/woAuth"
import { deleteOrderItem } from "@/lib/orderService"

export const dynamic = "force-dynamic"

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string; itemId: string }> },
) {
  const guard = await requireWoMember(req)
  if (!guard.ok) return guard.res
  if (!canEditProjects(guard.member.role)) {
    return NextResponse.json({ error: "Peran Anda hanya dapat melihat." }, { status: 403 })
  }

  const { id, itemId } = await params
  const result = await deleteOrderItem({
    organizationId: guard.member.organization_id,
    orderId: id,
    itemId,
  })
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status || 500 })
  }
  return NextResponse.json({ success: true })
}
