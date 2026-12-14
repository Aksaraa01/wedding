import { supabaseAdmin } from "@/lib/supabase"
import { MAX_COUPLE_SLUG_LENGTH, slugifyCouple } from "@/lib/slug"
import { isReservedSlug } from "@/lib/reservedSlugs"

/**
 * Public invitation slug for one organisation, numbered `-2`, `-3`, … when the
 * couple already has an invitation there. Names only; a package never leaks in.
 */
export async function availableInvitationSlug(input: {
  organizationId: string
  bride: string
  groom: string
  excludeProfileId?: string | null
}): Promise<string | null> {
  const base = slugifyCouple(input.bride, input.groom)
    .slice(0, MAX_COUPLE_SLUG_LENGTH)
    .replace(/-+$/g, "")
  if (!base) return null

  const first = isReservedSlug(base) ? `${base}-wo` : base
  for (let i = 1; i < 100; i++) {
    const candidate = i === 1 ? first : `${first}-${i}`
    const { data } = await supabaseAdmin
      .from("wedding_profiles")
      .select("id")
      .eq("organization_id", input.organizationId)
      .eq("slug", candidate)
      .maybeSingle()
    if (!data || data.id === input.excludeProfileId) return candidate
  }
  return null
}
