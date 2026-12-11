import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { canEditPackages, requireWoMember } from "@/lib/woAuth"
import { findPackageGroup } from "@/lib/woPackageGroups"

export const dynamic = "force-dynamic"

/** Rename, reorder or delete a package group for the caller's organization. */
export async function PATCH(req: Request) {
  const guard = await requireWoMember(req)
  if (!guard.ok) return guard.res
  if (!canEditPackages(guard.member.role)) {
    return NextResponse.json({ error: "Peran Anda tidak dapat mengubah grup paket." }, { status: 403 })
  }

  let body: { id?: string; name?: string; order?: string[] }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }

  const organizationId = guard.member.organization_id

  if (Array.isArray(body.order)) {
    const ids = body.order.map((id) => String(id)).filter(Boolean).slice(0, 100)
    for (const [index, id] of ids.entries()) {
      const { error } = await supabaseAdmin
        .from("wo_package_groups")
        .update({ sort_order: index })
        .eq("id", id)
        .eq("organization_id", organizationId)
      if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    }
    return NextResponse.json({ success: true })
  }

  const group = await findPackageGroup(organizationId, body.id)
  if (!group) return NextResponse.json({ error: "Grup tidak ditemukan." }, { status: 404 })

  const name = String(body.name || "").trim().slice(0, 80)
  if (!name) return NextResponse.json({ error: "Nama grup wajib diisi." }, { status: 400 })

  const { error } = await supabaseAdmin
    .from("wo_package_groups")
    .update({ name })
    .eq("id", group.id)
    .eq("organization_id", organizationId)
  if (error) {
    const duplicate = /duplicate|unique/i.test(error.message)
    return NextResponse.json(
      { error: duplicate ? "Nama grup sudah dipakai." : error.message },
      { status: duplicate ? 409 : 500 },
    )
  }

  // Keep the denormalised label the public site renders in sync.
  await supabaseAdmin
    .from("wo_packages")
    .update({ group_name: name })
    .eq("organization_id", organizationId)
    .eq("group_id", group.id)

  return NextResponse.json({ success: true, group: { ...group, name } })
}

export async function DELETE(req: Request) {
  const guard = await requireWoMember(req)
  if (!guard.ok) return guard.res
  if (!canEditPackages(guard.member.role)) {
    return NextResponse.json({ error: "Peran Anda tidak dapat menghapus grup paket." }, { status: 403 })
  }

  let body: { id?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }

  const organizationId = guard.member.organization_id
  const group = await findPackageGroup(organizationId, body.id)
  if (!group) return NextResponse.json({ error: "Grup tidak ditemukan." }, { status: 404 })

  // Packages survive: deleting a group only removes its heading.
  await supabaseAdmin
    .from("wo_packages")
    .update({ group_id: null, group_name: null })
    .eq("organization_id", organizationId)
    .eq("group_id", group.id)

  const { error } = await supabaseAdmin
    .from("wo_package_groups")
    .delete()
    .eq("id", group.id)
    .eq("organization_id", organizationId)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
