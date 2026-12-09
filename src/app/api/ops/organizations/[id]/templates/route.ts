import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { requireOpsEmployee } from "@/lib/ops-auth"

export const dynamic = "force-dynamic"

/** GET /api/ops/organizations/{id}/templates */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await requireOpsEmployee(req, { allowedRoles: ["admin", "sales"] })
  if (!guard.ok) return guard.res
  const { id } = await params

  const [templates, selected] = await Promise.all([
    supabaseAdmin
      .from("web_templates")
      .select("id, code, name, preview_image_url, tier, package_eligibility, event_type, is_active")
      .eq("is_active", true)
      .order("name", { ascending: true }),
    supabaseAdmin.from("organization_templates").select("template_id").eq("organization_id", id),
  ])

  return NextResponse.json({
    templates: templates.data || [],
    selected: (selected.data || []).map((row) => String(row.template_id)),
  })
}

/** PUT /api/ops/organizations/{id}/templates { template_ids: string[] } */
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await requireOpsEmployee(req, { allowedRoles: ["admin", "sales"] })
  if (!guard.ok) return guard.res
  const { id } = await params

  let body: { template_ids?: unknown }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }

  const raw = Array.isArray(body.template_ids) ? body.template_ids : []
  const ids = [...new Set(raw.map((value) => String(value || "").trim()).filter(Boolean))]
  if (ids.length > 0) {
    const { data } = await supabaseAdmin.from("web_templates").select("id").in("id", ids)
    if ((data || []).length !== ids.length) {
      return NextResponse.json({ error: "Ada template yang tidak ditemukan." }, { status: 400 })
    }
  }

  const { error: deleteError } = await supabaseAdmin
    .from("organization_templates")
    .delete()
    .eq("organization_id", id)
  if (deleteError) return NextResponse.json({ error: deleteError.message }, { status: 500 })

  if (ids.length > 0) {
    const { error: insertError } = await supabaseAdmin
      .from("organization_templates")
      .insert(ids.map((template_id) => ({ organization_id: id, template_id })))
    if (insertError) return NextResponse.json({ error: insertError.message }, { status: 500 })
  }

  return NextResponse.json({ selected: ids })
}
