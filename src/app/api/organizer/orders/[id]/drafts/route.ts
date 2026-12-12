import { NextResponse } from "next/server"
import { canEditProjects, requireWoMember } from "@/lib/woAuth"
import { mergeDrafts, splitDraft } from "@/lib/orderService"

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

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }

  const action = String(body.action || "")
  const organizationId = guard.member.organization_id

  if (action === "split") {
    const result = await splitDraft({
      organizationId,
      orderId: id,
      draftId: String(body.draft_id || ""),
      itemIds: Array.isArray(body.item_ids) ? body.item_ids.map(String) : [],
    })
    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status || 500 })
    }
    return NextResponse.json({ success: true, draft_id: result.draftId })
  }

  if (action === "merge") {
    const result = await mergeDrafts({
      organizationId,
      orderId: id,
      targetId: String(body.target_id || ""),
      sourceIds: Array.isArray(body.source_ids) ? body.source_ids.map(String) : [],
    })
    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status || 500 })
    }
    return NextResponse.json({ success: true, target_id: result.targetId })
  }

  return NextResponse.json({ error: "Aksi draf tidak dikenal." }, { status: 400 })
}
