import { NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { supabaseAdmin } from "@/lib/supabase"
import { invalidateCachedRead } from "@/lib/refCache"
import { requireWoMember } from "@/lib/woAuth"
import { isWoThemeId, normalizeWoSiteContent } from "@/lib/woThemes"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const guard = await requireWoMember(req)
  if (!guard.ok) return guard.res

  const [org, site] = await Promise.all([
    supabaseAdmin
      .from("organizations")
      .select("id, slug, name, app_name, vertical, tagline, description, logo_url, primary_color, accent_color, city, service_area, whatsapp, phone, email, instagram, tiktok, status")
      .eq("id", guard.member.organization_id)
      .maybeSingle(),
    supabaseAdmin
      .from("organization_sites")
      .select("id, theme_id, status, content, published_at, updated_at")
      .eq("organization_id", guard.member.organization_id)
      .maybeSingle(),
  ])

  if (!org.data) return NextResponse.json({ error: "Organizer tidak ditemukan." }, { status: 404 })

  return NextResponse.json({
    organization: org.data,
    site: site.data
      ? { ...site.data, content: normalizeWoSiteContent(site.data.content, org.data) }
      : null,
  })
}

export async function PUT(req: Request) {
  const guard = await requireWoMember(req)
  if (!guard.ok) return guard.res
  if (guard.member.role === "viewer") {
    return NextResponse.json({ error: "Peran Anda hanya dapat melihat." }, { status: 403 })
  }

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }

  const orgId = guard.member.organization_id
  const now = new Date().toISOString()

  const orgPatch: Record<string, unknown> = { updated_at: now }
  const orgFields = ["name", "app_name", "tagline", "description", "logo_url", "primary_color", "accent_color", "city", "service_area", "whatsapp", "phone", "email", "instagram", "tiktok"] as const
  for (const field of orgFields) {
    if (body[field] !== undefined) {
      const value = String(body[field] || "").trim()
      orgPatch[field] = value || null
    }
  }
  if (body.name !== undefined && !String(body.name).trim()) {
    return NextResponse.json({ error: "Nama organizer wajib diisi." }, { status: 400 })
  }

  if (Object.keys(orgPatch).length > 1) {
    const { error: orgError } = await supabaseAdmin
      .from("organizations")
      .update(orgPatch)
      .eq("id", orgId)
    if (orgError) return NextResponse.json({ error: orgError.message }, { status: 500 })
    invalidateCachedRead([`org-brand:${orgId}`])
  }

  const sitePatch: Record<string, unknown> = { updated_at: now }
  if (isWoThemeId(body.theme_id)) sitePatch.theme_id = body.theme_id
  if (body.content !== undefined) {
    if (!body.content || typeof body.content !== "object" || Array.isArray(body.content)) {
      return NextResponse.json({ error: "Konten website tidak valid." }, { status: 400 })
    }
    if (JSON.stringify(body.content).length > 250_000) {
      return NextResponse.json({ error: "Konten website terlalu besar." }, { status: 413 })
    }
    sitePatch.content = body.content
  }
  if (body.publish === true) {
    sitePatch.status = "published"
    sitePatch.published_at = now
  } else if (body.publish === false) {
    sitePatch.status = "draft"
  }

  const { data: site, error: siteError } = await supabaseAdmin
    .from("organization_sites")
    .update(sitePatch)
    .eq("organization_id", orgId)
    .select("*")
    .single()

  if (siteError || !site) {
    return NextResponse.json({ error: siteError?.message || "Gagal menyimpan website." }, { status: 500 })
  }

  const { data: org } = await supabaseAdmin
    .from("organizations")
    .select("id, slug, name, app_name, vertical, tagline, description, logo_url, primary_color, accent_color, city, service_area, whatsapp, phone, email, instagram, tiktok, status")
    .eq("id", orgId)
    .single()

  if (!org) {
    return NextResponse.json({ error: "Organizer tidak ditemukan." }, { status: 404 })
  }

  if (org.slug) revalidatePath(`/o/${org.slug}`)

  return NextResponse.json({
    site: { ...site, content: normalizeWoSiteContent(site.content, org) },
    organization: org,
  })
}
