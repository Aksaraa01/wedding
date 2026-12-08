import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { WO_COOKIE, getSessionToken, verifySession } from "@/lib/sessionToken"

export type WoOrganization = {
  id: string
  slug: string
  name: string
  status: string
  is_active: boolean
  logo_url: string | null
  primary_color: string
  accent_color: string
  max_active_projects: number
}

export type WoMember = {
  id: string
  organization_id: string
  email: string
  name: string | null
  role: string
  organization: WoOrganization
}

type GuardOk = { ok: true; member: WoMember }
type GuardFail = { ok: false; res: NextResponse }

function fail(status: number, error: string): GuardFail {
  return { ok: false, res: NextResponse.json({ error }, { status }) }
}

/**
 * Resolve the WO member from the signed session, then re-check that the
 * organization still exists, is active, and that the session's `org` claim
 * matches. The org is never read from the request body or URL.
 */
export async function requireWoMember(
  req: Request,
  opts: { allowedRoles?: string[] } = {},
): Promise<GuardOk | GuardFail> {
  const session = await verifySession(getSessionToken(req, WO_COOKIE), "wo")
  if (!session?.org) return fail(401, "Sesi organizer tidak valid. Silakan login ulang.")

  const { data, error } = await supabaseAdmin
    .from("organization_members")
    .select(
      "id, organization_id, email, name, role, status, organizations!inner (id, slug, name, status, is_active, logo_url, primary_color, accent_color, max_active_projects)",
    )
    .eq("id", session.sub)
    .eq("organization_id", session.org)
    .eq("status", "active")
    .maybeSingle()

  if (error || !data) return fail(401, "Sesi organizer tidak valid. Silakan login ulang.")

  const row = data as unknown as {
    id: string
    organization_id: string
    email: string
    name: string | null
    role: string
    organizations: WoOrganization | WoOrganization[]
  }
  const org = Array.isArray(row.organizations) ? row.organizations[0] : row.organizations
  if (!org || !org.is_active || org.status === "suspended") {
    return fail(403, "Akun organizer sedang tidak aktif. Hubungi Aksaraa.")
  }

  if (opts.allowedRoles && opts.allowedRoles.length > 0 && !opts.allowedRoles.includes(row.role)) {
    return fail(403, "Peran Anda tidak memiliki akses ke fitur ini.")
  }

  return {
    ok: true,
    member: {
      id: row.id,
      organization_id: row.organization_id,
      email: row.email,
      name: row.name,
      role: row.role,
      organization: org,
    },
  }
}

/** Verify a project belongs to the caller's organization before any write. */
export async function requireWoProject(
  req: Request,
  profileId: string,
): Promise<GuardOk & { profileId: string } | GuardFail> {
  const guard = await requireWoMember(req)
  if (!guard.ok) return guard

  const { data: profile } = await supabaseAdmin
    .from("wedding_profiles")
    .select("id, organization_id")
    .eq("id", profileId)
    .maybeSingle()

  if (!profile || profile.organization_id !== guard.member.organization_id) {
    return fail(404, "Proyek tidak ditemukan.")
  }

  return { ok: true, member: guard.member, profileId }
}

export function canEditProjects(role: string): boolean {
  return role !== "viewer"
}

export function canEditPackages(role: string): boolean {
  return ["owner", "admin", "finance"].includes(role)
}

export function canManageTeam(role: string): boolean {
  return ["owner", "admin"].includes(role)
}
