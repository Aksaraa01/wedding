import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { requireOpsEmployee } from "@/lib/ops-auth"
import { WO_THEMES, buildDefaultSiteContent, isWoThemeId } from "@/lib/woThemes"
import { slugifyOrganization } from "@/lib/woSlug"
import { checkOrganizationSlug } from "@/lib/orgSlugCheck"
import { createInviteToken, hashInviteToken } from "@/lib/woPassword"
import { createDefaultStages } from "@/lib/woStagesServer"

export const dynamic = "force-dynamic"

// GET /api/ops/organizations — tenant list with usage counts.
export async function GET(req: Request) {
  const guard = await requireOpsEmployee(req, { allowedRoles: ["admin", "sales"] })
  if (!guard.ok) return guard.res

  const { data: organizations, error } = await supabaseAdmin
    .from("organizations")
    .select(
      "id, slug, name, city, vertical, status, plan_code, billing_status, max_active_projects, is_active, logo_url, primary_color, accent_color, created_at, organization_members (id, name, email, role, status), organization_sites (theme_id, status)",
    )
    .order("created_at", { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const ids = (organizations || []).map((o) => o.id)
  const [projects, leads] = ids.length
    ? await Promise.all([
        supabaseAdmin.from("wedding_profiles").select("organization_id").in("organization_id", ids).eq("wo_archived", false),
        supabaseAdmin.from("organization_leads").select("organization_id").in("organization_id", ids).eq("status", "new"),
      ])
    : [{ data: [] }, { data: [] }]

  const projectCount = new Map<string, number>()
  for (const row of projects.data || []) {
    projectCount.set(row.organization_id, (projectCount.get(row.organization_id) || 0) + 1)
  }
  const leadCount = new Map<string, number>()
  for (const row of leads.data || []) {
    leadCount.set(row.organization_id, (leadCount.get(row.organization_id) || 0) + 1)
  }

  return NextResponse.json({
    organizations: (organizations || []).map((o) => ({
      ...o,
      project_count: projectCount.get(o.id) || 0,
      new_leads: leadCount.get(o.id) || 0,
    })),
  })
}

// POST /api/ops/organizations — create tenant + website + owner invite.
export async function POST(req: Request) {
  const guard = await requireOpsEmployee(req, { allowedRoles: ["admin", "sales"] })
  if (!guard.ok) return guard.res

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }

  const name = String(body.name || "").trim().slice(0, 160)
  const slug = String(body.slug || "").trim().toLowerCase() || slugifyOrganization(name)
  const ownerEmail = String(body.owner_email || "").trim().toLowerCase()
  const ownerName = String(body.owner_name || "").trim().slice(0, 120)

  if (!name) return NextResponse.json({ error: "Nama organizer wajib diisi." }, { status: 400 })
  const slugCheck = await checkOrganizationSlug(slug)
  if (!slugCheck.available) {
    return NextResponse.json(
      { error: slugCheck.reason, conflict: slugCheck.conflict, suggestion: slugCheck.suggestion },
      { status: 409 },
    )
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ownerEmail)) {
    return NextResponse.json({ error: "Email owner tidak valid." }, { status: 400 })
  }

  const { data: emailTaken } = await supabaseAdmin
    .from("organization_members")
    .select("id")
    .eq("email", ownerEmail)
    .maybeSingle()
  if (emailTaken) return NextResponse.json({ error: "Email owner sudah terdaftar." }, { status: 409 })

  const themeId = isWoThemeId(body.theme_id) ? body.theme_id : "editorial"
  const orgInput = {
    slug,
    name,
    tagline: String(body.tagline || "").trim() || null,
    description: String(body.description || "").trim() || null,
    city: String(body.city || "").trim() || null,
    service_area: String(body.service_area || "").trim() || null,
    vertical: ["wedding", "salon", "photography", "event", "other"].includes(String(body.vertical))
      ? String(body.vertical)
      : "wedding",
    whatsapp: String(body.whatsapp || "").trim() || null,
    email: String(body.email || "").trim() || null,
    instagram: String(body.instagram || "").trim() || null,
    tiktok: String(body.tiktok || "").trim() || null,
    primary_color: String(body.primary_color || "#8D4D39").trim(),
    accent_color: String(body.accent_color || "#B89058").trim(),
    plan_code: ["starter", "growth", "enterprise"].includes(String(body.plan_code))
      ? String(body.plan_code)
      : "starter",
    max_active_projects: Math.max(1, Math.min(500, Number(body.max_active_projects) || 5)),
    status: "invited",
    is_active: true,
    created_by: guard.employee.id,
  }

  const { data: org, error: orgError } = await supabaseAdmin
    .from("organizations")
    .insert(orgInput)
    .select("*")
    .single()

  if (orgError || !org) {
    if ((orgError as { code?: string })?.code === "23505") {
      return NextResponse.json({ error: "Alamat website sudah digunakan." }, { status: 409 })
    }
    return NextResponse.json({ error: orgError?.message || "Gagal membuat organizer." }, { status: 500 })
  }

  const content = buildDefaultSiteContent(orgInput)
  content.sectionOrder = [...WO_THEMES[themeId].defaultOrder]
  await supabaseAdmin.from("organization_sites").insert({
    organization_id: org.id,
    theme_id: themeId,
    status: "draft",
    content,
  })
  await createDefaultStages(org.id)

  const { data: member, error: memberError } = await supabaseAdmin
    .from("organization_members")
    .insert({
      organization_id: org.id,
      email: ownerEmail,
      name: ownerName || null,
      role: "owner",
      status: "invited",
    })
    .select("id")
    .single()

  if (memberError || !member) {
    await supabaseAdmin.from("organizations").delete().eq("id", org.id)
    return NextResponse.json({ error: memberError?.message || "Gagal membuat akun owner." }, { status: 500 })
  }

  const token = createInviteToken()
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
  const { error: inviteError } = await supabaseAdmin.from("organization_invites").insert({
    organization_id: org.id,
    member_id: member.id,
    email: ownerEmail,
    role: "owner",
    token_hash: hashInviteToken(token),
    expires_at: expiresAt,
    created_by: guard.employee.id,
  })

  if (inviteError) {
    return NextResponse.json({ error: "Organizer dibuat, tetapi link undangan gagal dibuat." }, { status: 500 })
  }

  return NextResponse.json({
    organization: org,
    invite: {
      email: ownerEmail,
      token,
      path: `/organizer/accept/${token}`,
      expires_at: expiresAt,
    },
    links: {
      site_path: `/o/${org.slug}`,
      portal_path: `/portal/${org.slug}`,
      login_path: "/organizer/login",
    },
  })
}
