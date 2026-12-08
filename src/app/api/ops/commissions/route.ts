import { NextResponse } from "next/server"
import { requireOpsEmployee } from "@/lib/ops-auth"
import { listCommissionSettings, resetCommissionSetting, updateCommissionSetting } from "@/lib/commerce"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const guard = await requireOpsEmployee(req, { allowedRoles: ["admin", "sales"] })
  if (!guard.ok) return guard.res
  const organizationId = new URL(req.url).searchParams.get("organization_id") || undefined
  return NextResponse.json({ settings: await listCommissionSettings(organizationId) })
}

export async function POST(req: Request) {
  const guard = await requireOpsEmployee(req, { allowedRoles: ["admin"] })
  if (!guard.ok) return guard.res

  let body: {
    code?: string
    percent?: number
    max_amount?: number
    is_active?: boolean
    organization_id?: string
    reset?: boolean
  }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }

  const code = String(body.code || "").trim()
  if (!code) return NextResponse.json({ error: "Produk tidak valid." }, { status: 400 })
  const organizationId = String(body.organization_id || "").trim() || null

  if (body.reset) {
    if (!organizationId) return NextResponse.json({ error: "Pilih organizer dulu." }, { status: 400 })
    const { error } = await resetCommissionSetting(code, organizationId)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ success: true })
  }

  const { error } = await updateCommissionSetting({
    code,
    percent: Number(body.percent) || 0,
    maxAmount: Number(body.max_amount) || 0,
    isActive: body.is_active !== false,
    organizationId,
  })
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
