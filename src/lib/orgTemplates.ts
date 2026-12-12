import { supabaseAdmin } from "@/lib/supabase"

/**
 * Allowed invitation templates for an organizer. `null` means no restriction
 * (the org sees every active template eligible for the package).
 */
export async function getOrgTemplateIds(organizationId: string | null | undefined): Promise<string[] | null> {
  if (!organizationId) return null
  const { data } = await supabaseAdmin
    .from("organization_templates")
    .select("template_id")
    .eq("organization_id", organizationId)
  const ids = (data || []).map((row) => String(row.template_id))
  return ids.length > 0 ? ids : null
}
