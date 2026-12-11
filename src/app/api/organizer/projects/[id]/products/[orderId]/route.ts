import { NextResponse } from "next/server"
import { canEditProjects, requireWoProject } from "@/lib/woAuth"
import { cancelOrder } from "@/lib/commerce"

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
  // Settlement is one-way from Aksaraa ops. The organizer may only cancel an
  // unpaid order.
  if (action === "pay") {
    return NextResponse.json(
      { error: "Pembayaran Aksaraa hanya dapat ditandai oleh tim Aksaraa." },
      { status: 403 },
    )
  }
  const result =
    action === "cancel"
      ? await cancelOrder({ organizationId: guard.member.organization_id, orderId })
      : { error: "Aksi tidak valid." }

  if (result.error) return NextResponse.json({ error: result.error }, { status: 400 })
  return NextResponse.json({ success: true })
}
