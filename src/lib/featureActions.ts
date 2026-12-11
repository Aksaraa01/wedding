import { supabaseAdmin } from "@/lib/supabase"
import { getSelections } from "@/lib/featureGates"

/**
 * Feature cards in the ops workspace are rows of `feature_actions`. Direct
 * registrations seed them from the package at registration; organizer projects
 * take a different path, so they must seed (and reseed on package change) here
 * or the workspace shows "Tidak ada fitur untuk paket ini" for a paid package.
 */
export async function seedQueueFeatureActions(params: {
  queueId: string
  profileId: string
  packageType: string | null
  undanganFisik?: boolean | null
  galeriAddon?: boolean | null
  /** Package change: drop stale rows first, like the ops package route. */
  replace?: boolean
}): Promise<void> {
  const { queueId, profileId, packageType } = params
  if (!queueId || !profileId) return

  const keys = packageType
    ? Object.entries(
        await getSelections(packageType, params.undanganFisik === true, params.galeriAddon === true),
      )
        .filter(([, included]) => included)
        .map(([key]) => key)
    : []

  if (params.replace) {
    await supabaseAdmin.from("feature_actions").delete().eq("ops_queue_id", queueId)
  }
  if (keys.length === 0) return

  const { data: existing } = await supabaseAdmin
    .from("feature_actions")
    .select("feature_key")
    .eq("ops_queue_id", queueId)
  const present = new Set((existing || []).map((row) => String(row.feature_key)))
  const missing = keys.filter((key) => !present.has(key))
  if (missing.length === 0) return

  await supabaseAdmin.from("feature_actions").insert(
    missing.map((key) => ({
      ops_queue_id: queueId,
      wedding_profile_id: profileId,
      feature_key: key,
      status: "butuh_tindakan",
    })),
  )
}

export async function syncQueueForProfile(profile: {
  id: string
  package_type?: string | null
  undangan_fisik?: boolean | null
  galeri_addon?: boolean | null
}): Promise<void> {
  const { data: queue } = await supabaseAdmin
    .from("ops_queue")
    .select("id")
    .eq("wedding_profile_id", profile.id)
    .maybeSingle()
  if (!queue) return
  await seedQueueFeatureActions({
    queueId: queue.id,
    profileId: profile.id,
    packageType: profile.package_type ?? null,
    undanganFisik: profile.undangan_fisik,
    galeriAddon: profile.galeri_addon,
    replace: true,
  })
}
