import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { requireWoMember } from "@/lib/woAuth"
import { getOrganizationStages } from "@/lib/woStagesServer"

export const dynamic = "force-dynamic"

function stageCode(label: string): string {
  const base = label
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32)
  return base || `stage-${Date.now().toString(36)}`
}

export async function GET(req: Request) {
  const guard = await requireWoMember(req)
  if (!guard.ok) return guard.res
  return NextResponse.json({ stages: await getOrganizationStages(guard.member.organization_id) })
}

export async function POST(req: Request) {
  const guard = await requireWoMember(req, { allowedRoles: ["owner", "admin"] })
  if (!guard.ok) return guard.res

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }

  const label = String(body.label || "").trim().slice(0, 80)
  if (!label) return NextResponse.json({ error: "Nama tahap wajib diisi." }, { status: 400 })

  const { data: last } = await supabaseAdmin
    .from("organization_stages")
    .select("sort_order")
    .eq("organization_id", guard.member.organization_id)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle()

  const code = String(body.code || "").trim() || stageCode(label)
  const { data, error } = await supabaseAdmin
    .from("organization_stages")
    .insert({
      organization_id: guard.member.organization_id,
      code,
      label,
      short_label: String(body.short_label || label).trim().slice(0, 40),
      description: String(body.description || "").trim().slice(0, 300),
      progress: Math.max(0, Math.min(100, Number(body.progress) || 0)),
      sort_order: (last?.sort_order ?? -1) + 1,
    })
    .select("*")
    .single()

  if (error || !data) {
    if ((error as { code?: string })?.code === "23505") {
      return NextResponse.json({ error: "Kode tahap sudah dipakai." }, { status: 409 })
    }
    return NextResponse.json({ error: error?.message || "Gagal menambah tahap." }, { status: 500 })
  }
  return NextResponse.json({ stage: data, stages: await getOrganizationStages(guard.member.organization_id) })
}

export async function PATCH(req: Request) {
  const guard = await requireWoMember(req, { allowedRoles: ["owner", "admin"] })
  if (!guard.ok) return guard.res

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }
  const id = String(body.id || "")
  if (!id) return NextResponse.json({ error: "Tahap tidak valid." }, { status: 400 })

  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() }
  if (body.label !== undefined) patch.label = String(body.label).trim().slice(0, 80)
  if (body.short_label !== undefined) patch.short_label = String(body.short_label).trim().slice(0, 40)
  if (body.description !== undefined) patch.description = String(body.description).trim().slice(0, 300)
  if (body.progress !== undefined) patch.progress = Math.max(0, Math.min(100, Number(body.progress) || 0))
  if (body.sort_order !== undefined) patch.sort_order = Number(body.sort_order) || 0
  if (body.is_active !== undefined) patch.is_active = body.is_active === true

  const { data, error } = await supabaseAdmin
    .from("organization_stages")
    .update(patch)
    .eq("id", id)
    .eq("organization_id", guard.member.organization_id)
    .select("*")
    .single()

  if (error || !data) return NextResponse.json({ error: "Gagal memperbarui tahap." }, { status: 500 })
  return NextResponse.json({ stage: data, stages: await getOrganizationStages(guard.member.organization_id) })
}

export async function DELETE(req: Request) {
  const guard = await requireWoMember(req, { allowedRoles: ["owner", "admin"] })
  if (!guard.ok) return guard.res

  let body: { id?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }
  const id = String(body.id || "")
  if (!id) return NextResponse.json({ error: "Tahap tidak valid." }, { status: 400 })

  const stages = await getOrganizationStages(guard.member.organization_id)
  if (stages.length <= 1) {
    return NextResponse.json({ error: "Minimal satu tahap harus tersisa." }, { status: 409 })
  }

  const { error } = await supabaseAdmin
    .from("organization_stages")
    .update({ is_active: false, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("organization_id", guard.member.organization_id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ stages: await getOrganizationStages(guard.member.organization_id) })
}
