import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { canEditPackages, requireWoMember } from "@/lib/woAuth"
import { normalizeAttachments } from "@/lib/attachments"
import { findPackageGroup, listPackageGroups, resolvePackageGroup } from "@/lib/woPackageGroups"

export const dynamic = "force-dynamic"

function parseInclusions(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((v) => String(v).trim()).filter(Boolean).slice(0, 40)
  }
  if (typeof value === "string") {
    return value
      .split("\n")
      .map((v) => v.trim())
      .filter(Boolean)
      .slice(0, 40)
  }
  return []
}

const INVITATION_CODES = new Set(["essential", "signature", "prestige", "elite"])

async function validProductCodes(value: unknown): Promise<string[]> {
  const list = Array.isArray(value)
    ? [...new Set(value.map((v) => String(v).trim()).filter(Boolean))].slice(0, 1)
    : []
  if (list.length === 0) return []
  const { data } = await supabaseAdmin.from("packages").select("code, is_active").in("code", list)
  return (data || []).filter((row) => row.is_active !== false).map((row) => String(row.code)).slice(0, 1)
}

async function validEntitlement(code: unknown): Promise<string | null> {
  const clean = String(code || "").trim()
  if (!clean) return null
  const { data } = await supabaseAdmin.from("packages").select("code").eq("code", clean).maybeSingle()
  return data ? clean : null
}

export async function GET(req: Request) {
  const guard = await requireWoMember(req)
  if (!guard.ok) return guard.res

  const organizationId = guard.member.organization_id
  const [{ data, error }, groups] = await Promise.all([
    supabaseAdmin
      .from("wo_packages")
      .select("id, name, group_id, group_name, description, price, inclusions, entitlement_package_code, included_package_codes, cover_url, media, is_featured, is_active, sort_order, created_at")
      .eq("organization_id", organizationId)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
    listPackageGroups(organizationId),
  ])

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ packages: data || [], groups })
}

export async function POST(req: Request) {
  const guard = await requireWoMember(req)
  if (!guard.ok) return guard.res
  if (!canEditPackages(guard.member.role)) {
    return NextResponse.json({ error: "Peran Anda tidak dapat mengubah paket." }, { status: 403 })
  }

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }

  const name = String(body.name || "").trim().slice(0, 120)
  if (!name) return NextResponse.json({ error: "Nama paket wajib diisi." }, { status: 400 })

  const group = body.group_id
    ? await findPackageGroup(guard.member.organization_id, body.group_id)
    : await resolvePackageGroup(guard.member.organization_id, body.group_name)
  const includedCodes = await validProductCodes(body.included_package_codes)
  const invitationCode = includedCodes.find((code) => INVITATION_CODES.has(code)) || null
  // A package may contain only buku tamu or galeri. Only fall back to the
  // legacy entitlement field when the caller did not send a product list.
  const entitlement =
    body.included_package_codes !== undefined
      ? invitationCode
        ? await validEntitlement(invitationCode)
        : null
      : await validEntitlement(body.entitlement_package_code)

  const { data, error } = await supabaseAdmin
    .from("wo_packages")
    .insert({
      organization_id: guard.member.organization_id,
      name,
      group_id: group?.id || null,
      group_name: group?.name || null,
      description: String(body.description || "").trim() || null,
      price: Math.max(0, Number(body.price) || 0),
      inclusions: parseInclusions(body.inclusions),
      entitlement_package_code: entitlement,
      included_package_codes: includedCodes,
      cover_url: String(body.cover_url || "").trim() || null,
      media: normalizeAttachments(body.media),
      is_featured: body.is_featured === true,
      is_active: body.is_active !== false,
      sort_order: Number(body.sort_order) || 0,
    })
    .select("*")
    .single()

  if (error || !data) {
    return NextResponse.json({ error: error?.message || "Gagal membuat paket." }, { status: 500 })
  }
  return NextResponse.json({ package: data })
}

export async function PATCH(req: Request) {
  const guard = await requireWoMember(req)
  if (!guard.ok) return guard.res
  if (!canEditPackages(guard.member.role)) {
    return NextResponse.json({ error: "Peran Anda tidak dapat mengubah paket." }, { status: 403 })
  }

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }

  const id = String(body.id || "")
  if (!id) return NextResponse.json({ error: "Paket tidak valid." }, { status: 400 })

  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() }
  if (body.name !== undefined) patch.name = String(body.name).trim().slice(0, 120)
  if (body.group_id !== undefined || body.group_name !== undefined) {
    const group = body.group_id
      ? await findPackageGroup(guard.member.organization_id, body.group_id)
      : await resolvePackageGroup(guard.member.organization_id, body.group_name)
    patch.group_id = group?.id || null
    patch.group_name = group?.name || null
  }
  if (body.description !== undefined) patch.description = String(body.description).trim() || null
  if (body.price !== undefined) patch.price = Math.max(0, Number(body.price) || 0)
  if (body.inclusions !== undefined) patch.inclusions = parseInclusions(body.inclusions)
  if (body.included_package_codes !== undefined) {
    const codes = await validProductCodes(body.included_package_codes)
    patch.included_package_codes = codes
    const invitationCode = codes.find((code) => INVITATION_CODES.has(code))
    patch.entitlement_package_code = invitationCode ? await validEntitlement(invitationCode) : null
  } else if (body.entitlement_package_code !== undefined) {
    patch.entitlement_package_code = await validEntitlement(body.entitlement_package_code)
  }
  if (body.cover_url !== undefined) patch.cover_url = String(body.cover_url).trim() || null
  if (body.media !== undefined) patch.media = normalizeAttachments(body.media)
  if (body.is_featured !== undefined) patch.is_featured = body.is_featured === true
  if (body.is_active !== undefined) patch.is_active = body.is_active === true
  if (body.sort_order !== undefined) patch.sort_order = Number(body.sort_order) || 0

  const { data, error } = await supabaseAdmin
    .from("wo_packages")
    .update(patch)
    .eq("id", id)
    .eq("organization_id", guard.member.organization_id)
    .select("*")
    .single()

  if (error || !data) {
    return NextResponse.json({ error: error?.message || "Gagal memperbarui paket." }, { status: 500 })
  }
  return NextResponse.json({ package: data })
}

export async function DELETE(req: Request) {
  const guard = await requireWoMember(req)
  if (!guard.ok) return guard.res
  if (!canEditPackages(guard.member.role)) {
    return NextResponse.json({ error: "Peran Anda tidak dapat menghapus paket." }, { status: 403 })
  }

  let body: { id?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }
  const id = String(body.id || "")
  if (!id) return NextResponse.json({ error: "Paket tidak valid." }, { status: 400 })

  const { error } = await supabaseAdmin
    .from("wo_packages")
    .update({ is_active: false, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("organization_id", guard.member.organization_id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
