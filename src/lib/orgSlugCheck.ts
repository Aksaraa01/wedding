import { supabaseAdmin } from "@/lib/supabase"
import { organizationSlugError } from "@/lib/woSlug"

export type OrgSlugCheck = {
  slug: string
  available: boolean
  reason: string | null
  /** Which namespace already owns the slug. */
  conflict: "organization" | "couple" | null
  conflict_label: string | null
  suggestion: string | null
}

/**
 * A tenant slug is shared by `/o/{slug}` and `/portal/{slug}`, and will become
 * the organizer subdomain if subdomains are switched on. Couple slugs already
 * own `{slug}.wedding.aksaraa.com`, so the same label must stay free there too.
 */
export async function checkOrganizationSlug(raw: string, excludeId?: string): Promise<OrgSlugCheck> {
  const slug = String(raw || "").trim().toLowerCase()
  const result: OrgSlugCheck = {
    slug,
    available: false,
    reason: null,
    conflict: null,
    conflict_label: null,
    suggestion: null,
  }

  const formatError = organizationSlugError(slug)
  if (formatError) {
    result.reason = formatError
    return result
  }

  let orgQuery = supabaseAdmin.from("organizations").select("id, name").eq("slug", slug)
  if (excludeId) orgQuery = orgQuery.neq("id", excludeId)
  const { data: org } = await orgQuery.maybeSingle()
  if (org) {
    result.reason = "Alamat ini sudah dipakai organizer lain."
    result.conflict = "organization"
    result.conflict_label = org.name as string
  } else {
    const { data: couple } = await supabaseAdmin
      .from("wedding_profiles")
      .select("bride_name, groom_name, slug")
      .ilike("slug", slug)
      .maybeSingle()

    if (couple) {
      result.reason = "Alamat ini sudah dipakai undangan pasangan. Pilih alamat lain agar subdomain tidak bentrok."
      result.conflict = "couple"
      result.conflict_label = `${couple.bride_name} & ${couple.groom_name}`
    } else {
      result.available = true
    }
  }

  if (!result.available) {
    result.suggestion = await suggestAlternative(slug, excludeId)
  }

  return result
}

async function suggestAlternative(slug: string, excludeId?: string): Promise<string | null> {
  const candidates = [2, 3, 4, 5].map((n) => `${slug}-${n}`)
  const [orgs, couples] = await Promise.all([
    supabaseAdmin.from("organizations").select("slug").in("slug", candidates),
    supabaseAdmin.from("wedding_profiles").select("slug").in("slug", candidates),
  ])

  const taken = new Set<string>([
    ...((orgs.data || []).map((row) => String(row.slug).toLowerCase())),
    ...((couples.data || []).map((row) => String(row.slug).toLowerCase())),
  ])

  for (const candidate of candidates) {
    if (taken.has(candidate)) continue
    if (excludeId) {
      const { data } = await supabaseAdmin
        .from("organizations")
        .select("id")
        .eq("slug", candidate)
        .neq("id", excludeId)
        .maybeSingle()
      if (data) continue
    }
    if (organizationSlugError(candidate)) continue
    return candidate
  }
  return null
}
