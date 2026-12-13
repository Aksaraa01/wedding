import { NextResponse } from "next/server"
import { canEditProjects, requireWoMember } from "@/lib/woAuth"
import { getOrganizationOrder, patchOrder } from "@/lib/orderService"

export const dynamic = "force-dynamic"

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const guard = await requireWoMember(req)
  if (!guard.ok) return guard.res
  const { id } = await params

  const detail = await getOrganizationOrder(guard.member.organization_id, id)
  if (!detail) return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 })
  return NextResponse.json(detail)
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const guard = await requireWoMember(req)
  if (!guard.ok) return guard.res
  if (!canEditProjects(guard.member.role)) {
    return NextResponse.json({ error: "Peran Anda hanya dapat melihat." }, { status: 403 })
  }
  const { id } = await params

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }

  const result = await patchOrder({
    organizationId: guard.member.organization_id,
    orderId: id,
    patch: {
      payment_status: body.payment_status !== undefined ? String(body.payment_status) : undefined,
      dp_amount: body.dp_amount !== undefined ? Number(body.dp_amount) : undefined,
      payment_method: body.payment_method !== undefined ? String(body.payment_method) : undefined,
      payment_note: body.payment_note !== undefined ? String(body.payment_note) : undefined,
      notes: body.notes !== undefined ? String(body.notes) : undefined,
      status: body.status !== undefined ? String(body.status) : undefined,
    },
  })
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status || 500 })
  }
  return NextResponse.json({ success: true })
}
