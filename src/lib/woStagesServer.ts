import { supabaseAdmin } from "@/lib/supabase"
import { DEFAULT_WO_STAGES, normalizeStages, type WoStage } from "@/lib/woStages"

export async function getOrganizationStages(organizationId: string): Promise<WoStage[]> {
  const { data, error } = await supabaseAdmin
    .from("organization_stages")
    .select("id, code, label, short_label, description, progress, sort_order")
    .eq("organization_id", organizationId)
    .eq("is_active", true)
    .order("sort_order", { ascending: true })

  if (error || !data?.length) return DEFAULT_WO_STAGES
  return normalizeStages(data)
}

export async function createDefaultStages(organizationId: string): Promise<void> {
  const { data: existing } = await supabaseAdmin
    .from("organization_stages")
    .select("id")
    .eq("organization_id", organizationId)
    .limit(1)
  if (existing?.length) return

  await supabaseAdmin.from("organization_stages").insert(
    DEFAULT_WO_STAGES.map((s, i) => ({
      organization_id: organizationId,
      code: s.code,
      label: s.label,
      short_label: s.short,
      description: s.description,
      progress: s.progress,
      sort_order: i,
    })),
  )
}
