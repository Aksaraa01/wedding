import { NextResponse } from "next/server"
import { canEditProjects, requireWoMember } from "@/lib/woAuth"
import { deleteDraft, patchDraft } from "@/lib/orderService"

export const dynamic = "force-dynamic"

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string; draftId: string }> },
) {
  const guard = await requireWoMember(req)
  if (!guard.ok) return guard.res
  if (!canEditProjects(guard.member.role)) {
    return NextResponse.json({ error: "Peran Anda hanya dapat melihat." }, { status: 403 })
  }
  const { id, draftId } = await params

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }

  const result = await patchDraft({
    organizationId: guard.member.organization_id,
    orderId: id,
    draftId,
    patch: {
      name: body.name !== undefined ? String(body.name) : undefined,
      event_date: body.event_date !== undefined ? String(body.event_date) : undefined,
      details: body.details !== undefined ? (body.details as Record<string, unknown>) : undefined,
    },
  })
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status || 500 })
  }
  return NextResponse.json({ success: true })
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string; draftId: string }> },
) {
  const guard = await requireWoMember(req)
  if (!guard.ok) return guard.res
  if (!canEditProjects(guard.member.role)) {
    return NextResponse.json({ error: "Peran Anda hanya dapat melihat." }, { status: 403 })
  }
  const { id, draftId } = await params

  const result = await deleteDraft({
    organizationId: guard.member.organization_id,
    orderId: id,
    draftId,
  })
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status || 500 })
  }
  return NextResponse.json({ success: true })
}
