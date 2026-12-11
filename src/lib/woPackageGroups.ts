import { supabaseAdmin } from "@/lib/supabase"

export type WoPackageGroup = { id: string; name: string; sort_order: number }

/** Create the group when the label is new, otherwise return the existing row. */
export async function resolvePackageGroup(
  organizationId: string,
  rawName: unknown,
): Promise<WoPackageGroup | null> {
  const name = String(rawName || "").trim().slice(0, 80)
  if (!name) return null
  const key = name.toLowerCase()

  const { data: existing } = await supabaseAdmin
    .from("wo_package_groups")
    .select("id, name, sort_order")
    .eq("organization_id", organizationId)
    .eq("name_key", key)
    .maybeSingle()
  if (existing) return existing as WoPackageGroup

  const { data: last } = await supabaseAdmin
    .from("wo_package_groups")
    .select("sort_order")
    .eq("organization_id", organizationId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle()

  const { data, error } = await supabaseAdmin
    .from("wo_package_groups")
    .insert({
      organization_id: organizationId,
      name,
      sort_order: (last?.sort_order ?? -1) + 1,
    })
    .select("id, name, sort_order")
    .single()

  if (!error && data) return data as WoPackageGroup

  // Two requests may race on the same new label; the unique key decides and the
  // loser reads the winner's row instead of failing the package save.
  const { data: raced } = await supabaseAdmin
    .from("wo_package_groups")
    .select("id, name, sort_order")
    .eq("organization_id", organizationId)
    .eq("name_key", key)
    .maybeSingle()
  return (raced as WoPackageGroup) || null
}

export async function findPackageGroup(
  organizationId: string,
  id: unknown,
): Promise<WoPackageGroup | null> {
  const clean = String(id || "").trim()
  if (!clean) return null
  const { data } = await supabaseAdmin
    .from("wo_package_groups")
    .select("id, name, sort_order")
    .eq("organization_id", organizationId)
    .eq("id", clean)
    .maybeSingle()
  return (data as WoPackageGroup) || null
}

export async function listPackageGroups(organizationId: string): Promise<WoPackageGroup[]> {
  const { data } = await supabaseAdmin
    .from("wo_package_groups")
    .select("id, name, sort_order")
    .eq("organization_id", organizationId)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true })
  return (data || []) as WoPackageGroup[]
}
