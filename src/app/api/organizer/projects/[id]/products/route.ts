import { NextResponse } from "next/server"
import { canEditProjects, requireWoProject } from "@/lib/woAuth"
import { createOrder, listProjectProducts } from "@/lib/commerce"

export const dynamic = "force-dynamic"

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const guard = await requireWoProject(req, id)
  if (!guard.ok) return guard.res

  const data = await listProjectProducts(id, guard.member.organization_id)
  return NextResponse.json(data)
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const guard = await requireWoProject(req, id)
  if (!guard.ok) return guard.res
  if (!canEditProjects(guard.member.role)) {
    return NextResponse.json({ error: "Peran Anda hanya dapat melihat." }, { status: 403 })
  }

  let body: { code?: string; note?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }

  const code = String(body.code || "").trim()
  if (!code) return NextResponse.json({ error: "Produk wajib dipilih." }, { status: 400 })

  const result = await createOrder({
    organizationId: guard.member.organization_id,
    profileId: id,
    code,
    memberId: guard.member.id,
    note: body.note,
  })
  if (result.error) return NextResponse.json({ error: result.error }, { status: 400 })
  return NextResponse.json({ order: result.order })
}
