import { NextResponse } from "next/server"
import { canEditProjects, requireWoProject } from "@/lib/woAuth"
import { cancelOrder, markOrderPaid } from "@/lib/commerce"

export const dynamic = "force-dynamic"

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string; orderId: string }> },
) {
  const { id, orderId } = await params
  const guard = await requireWoProject(req, id)
  if (!guard.ok) return guard.res
  if (!canEditProjects(guard.member.role)) {
    return NextResponse.json({ error: "Peran Anda hanya dapat melihat." }, { status: 403 })
  }

  let body: { action?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }

  const action = String(body.action || "")
  const result =
    action === "pay"
      ? await markOrderPaid({ organizationId: guard.member.organization_id, orderId, memberId: guard.member.id })
      : action === "cancel"
        ? await cancelOrder({ organizationId: guard.member.organization_id, orderId })
        : { error: "Aksi tidak valid." }

  if (result.error) return NextResponse.json({ error: result.error }, { status: 400 })
  return NextResponse.json({ success: true })
}
