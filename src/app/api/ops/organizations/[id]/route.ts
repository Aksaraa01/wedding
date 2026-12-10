import { NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { supabaseAdmin } from "@/lib/supabase"
import { invalidateCachedRead } from "@/lib/refCache"
import { requireOpsEmployee } from "@/lib/ops-auth"
import { checkOrganizationSlug } from "@/lib/orgSlugCheck"
import { isWoThemeId } from "@/lib/woThemes"
import { listCommissionSettings } from "@/lib/commerce"
import { isOrgVertical } from "@/lib/verticals"

export const dynamic = "force-dynamic"

const PLANS = ["starter", "growth", "enterprise"]
const BILLING = ["trial", "active", "past_due", "cancelled"]

function text(value: unknown, max: number): string | null {
  const clean = String(value ?? "").trim()
  if (!clean) return null
  return clean.slice(0, max)
}

function color(value: unknown, fallback: string): string {
  const clean = String(value || "").trim()
  return /^#[0-9a-fA-F]{6}$/.test(clean) ? clean : fallback
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const guard = await requireOpsEmployee(req, { allowedRoles: ["admin", "sales"] })
  if (!guard.ok) return guard.res
  const { id } = await params

  const [org, site, members, invites, projects, commissions] = await Promise.all([
    supabaseAdmin.from("organizations").select("*").eq("id", id).maybeSingle(),
    supabaseAdmin.from("organization_sites").select("*").eq("organization_id", id).maybeSingle(),
    supabaseAdmin
      .from("organization_members")
      .select("id, name, email, role, status, last_login_at, created_at")
      .eq("organization_id", id)
      .order("created_at", { ascending: true }),
    supabaseAdmin
      .from("organization_invites")
      .select("id, email, role, expires_at, accepted_at, created_at")
      .eq("organization_id", id)
      .order("created_at", { ascending: false })
      .limit(10),
    supabaseAdmin
      .from("wedding_profiles")
      .select("id, bride_name, groom_name, slug, wo_stage, wo_progress, estimated_wedding_date, wo_archived")
      .eq("organization_id", id)
      .eq("wo_archived", false)
      .order("created_at", { ascending: false }),
    listCommissionSettings(id),
  ])

  if (!org.data) return NextResponse.json({ error: "Organizer tidak ditemukan." }, { status: 404 })

  return NextResponse.json({
    organization: org.data,
    site: site.data,
    members: members.data || [],
    invites: invites.data || [],
    projects: projects.data || [],
    commissions,
  })
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const guard = await requireOpsEmployee(req, { allowedRoles: ["admin", "sales"] })
  if (!guard.ok) return guard.res
  const { id } = await params

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }

  const { data: existing } = await supabaseAdmin
    .from("organizations")
    .select("id, slug, name, whatsapp, email, instagram, tiktok, city, service_area")
    .eq("id", id)
    .maybeSingle()
  if (!existing) return NextResponse.json({ error: "Organizer tidak ditemukan." }, { status: 404 })

  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() }
  let slugChanged = false

  if (body.name !== undefined) {
    const name = text(body.name, 160)
    if (!name) return NextResponse.json({ error: "Nama organizer tidak boleh kosong." }, { status: 400 })
    patch.name = name
  }

  if (body.slug !== undefined) {
    const check = await checkOrganizationSlug(String(body.slug), id)
    if (!check.available) {
      return NextResponse.json({ error: check.reason, conflict: check.conflict }, { status: 409 })
    }
    if (check.slug !== existing.slug) {
      slugChanged = true
      patch.slug = check.slug
    }
  }

  if (body.legal_name !== undefined) patch.legal_name = text(body.legal_name, 160)
  if (body.tagline !== undefined) patch.tagline = text(body.tagline, 200)
  if (body.description !== undefined) patch.description = text(body.description, 2000)
  if (body.city !== undefined) patch.city = text(body.city, 80)
  if (body.service_area !== undefined) patch.service_area = text(body.service_area, 160)
  if (body.whatsapp !== undefined) patch.whatsapp = text(body.whatsapp, 40)
  if (body.phone !== undefined) patch.phone = text(body.phone, 40)
  if (body.email !== undefined) patch.email = text(body.email, 160)
  if (body.instagram !== undefined) patch.instagram = text(body.instagram, 80)
  if (body.tiktok !== undefined) patch.tiktok = text(body.tiktok, 80)
  if (body.website_url !== undefined) patch.website_url = text(body.website_url, 200)
  if (body.logo_url !== undefined) patch.logo_url = text(body.logo_url, 500)

  if (body.primary_color !== undefined) {
    patch.primary_color = color(body.primary_color, "#8D4D39")
  }
  if (body.accent_color !== undefined) patch.accent_color = color(body.accent_color, "#B89058")

  if (body.vertical !== undefined) {
    if (!isOrgVertical(body.vertical)) {
      return NextResponse.json({ error: "Jenis usaha tidak valid." }, { status: 400 })
    }
    patch.vertical = String(body.vertical)
  }

  if (body.plan_code !== undefined) {
    if (!PLANS.includes(String(body.plan_code))) {
      return NextResponse.json({ error: "Plan tidak valid." }, { status: 400 })
    }
    patch.plan_code = String(body.plan_code)
  }

  if (body.max_active_projects !== undefined) {
    patch.max_active_projects = Math.max(1, Math.min(500, Number(body.max_active_projects) || 5))
  }

  if (body.billing_status !== undefined) {
    if (!BILLING.includes(String(body.billing_status))) {
      return NextResponse.json({ error: "Status tagihan tidak valid." }, { status: 400 })
    }
    patch.billing_status = String(body.billing_status)
  }

  if (body.status === "suspended" || body.status === "active") {
    patch.status = body.status
    patch.is_active = body.status !== "suspended"
  }

  const themeId = body.theme_id !== undefined && isWoThemeId(body.theme_id) ? body.theme_id : null

  const { data, error } = await supabaseAdmin
    .from("organizations")
    .update(patch)
    .eq("id", id)
    .select("*")
    .single()

  if (error) {
    if ((error as { code?: string }).code === "23505") {
      return NextResponse.json({ error: "Alamat website sudah digunakan." }, { status: 409 })
    }
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  invalidateCachedRead([`org-brand:${id}`])

  // Ops owns the organizer's contact details. Mirror a changed value into the
  // website contact section unless the organizer already typed their own copy.
  const contactKeys = ["whatsapp", "email", "instagram", "tiktok"] as const
  const contactTouched =
    contactKeys.some((key) => body[key] !== undefined) || body.city !== undefined || body.service_area !== undefined
  if (contactTouched) {
    const { data: site } = await supabaseAdmin
      .from("organization_sites")
      .select("id, content")
      .eq("organization_id", id)
      .maybeSingle()
    if (site?.id) {
      const content = site.content && typeof site.content === "object" ? (site.content as Record<string, unknown>) : {}
      const currentContact =
        content.contact && typeof content.contact === "object" ? { ...(content.contact as Record<string, unknown>) } : {}
      const before = existing as unknown as Record<string, string | null>
      const after = data as unknown as Record<string, string | null>
      for (const key of contactKeys) {
        const oldValue = String(before[key] || "")
        const newValue = String(after[key] || "")
        const currentValue = String(currentContact[key] || "")
        if (!currentValue || currentValue === oldValue) currentContact[key] = newValue
      }
      const oldAddress = String(existing.service_area || existing.city || "")
      const newAddress = String(data.service_area || data.city || "")
      if (!currentContact.address || String(currentContact.address) === oldAddress) currentContact.address = newAddress
      await supabaseAdmin
        .from("organization_sites")
        .update({ content: { ...content, contact: currentContact }, updated_at: new Date().toISOString() })
        .eq("id", site.id)
    }
  }

  // Tenant pages are ISR; refresh both host forms so an ops edit shows up now.
  for (const slug of [existing.slug, data.slug]) {
    if (!slug) continue
    revalidatePath(`/o/${slug}`)
    revalidatePath(`/w/${slug}`)
    revalidatePath(`/${slug}`)
  }


  if (themeId) {
    await supabaseAdmin
      .from("organization_sites")
      .update({ theme_id: themeId, updated_at: new Date().toISOString() })
      .eq("organization_id", id)
  }

  return NextResponse.json({
    organization: data,
    slug_changed: slugChanged,
    previous_slug: slugChanged ? existing.slug : null,
  })
}
