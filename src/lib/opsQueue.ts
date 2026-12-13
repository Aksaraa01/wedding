import { supabaseAdmin } from "@/lib/supabase"
import { getSelections } from "@/lib/featureGates"

/**
 * One ops queue item per wedding profile.
 *
 * A wedding profile is created for one organizer package that carries an
 * Aksaraa product (see orderService.confirmOrder), so the queue, the dashboard
 * and the product entitlement always refer to the same single product.
 */

export async function ensureProfileQueue(profileId: string): Promise<void> {
  const { data: profile } = await supabaseAdmin
    .from("wedding_profiles")
    .select("id, organization_id, package_type")
    .eq("id", profileId)
    .maybeSingle()
  if (!profile?.organization_id) return

  const { data: packageRow } = await supabaseAdmin
    .from("profile_packages")
    .select("id")
    .eq("profile_id", profileId)
    .order("is_primary", { ascending: false })
    .limit(1)
    .maybeSingle()
  const profilePackageId = packageRow?.id || null

  const { data: existing } = await supabaseAdmin
    .from("ops_queue")
    .select("id, profile_package_id")
    .eq("wedding_profile_id", profileId)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle()

  let queueId = existing?.id as string | undefined
  if (!queueId) {
    const { data: created } = await supabaseAdmin
      .from("ops_queue")
      .insert({
        wedding_profile_id: profileId,
        profile_package_id: profilePackageId,
        status: "belum_bayar",
        sla_started_at: new Date().toISOString(),
      })
      .select("id")
      .single()
    queueId = created?.id as string | undefined
  } else if (profilePackageId && !existing?.profile_package_id) {
    await supabaseAdmin.from("ops_queue").update({ profile_package_id: profilePackageId }).eq("id", queueId)
  }
  if (!queueId) return

  await ensureQueueFeatureActions(queueId, profileId, String(profile.package_type || "signature"))
}

export async function ensureQueueFeatureActions(
  queueId: string,
  profileId: string,
  productCode: string,
): Promise<void> {
  const { count } = await supabaseAdmin
    .from("feature_actions")
    .select("id", { count: "exact", head: true })
    .eq("ops_queue_id", queueId)
  if (count) return

  const selections = await getSelections(productCode, false, false)
  const keys = Object.entries(selections)
    .filter(([, value]) => Boolean(value))
    .map(([key]) => key)
  if (keys.length === 0) return

  await supabaseAdmin.from("feature_actions").insert(
    keys.map((key) => ({
      ops_queue_id: queueId,
      wedding_profile_id: profileId,
      feature_key: key,
      status: "butuh_tindakan",
    })),
  )
}

/** Rebuild the feature checklist after the profile's product changes. */
export async function rebuildQueueFeatures(
  queueId: string,
  profileId: string,
  productCode: string,
): Promise<void> {
  await supabaseAdmin.from("feature_actions").delete().eq("ops_queue_id", queueId)
  const selections = await getSelections(productCode, false, false)
  const rows = Object.entries(selections)
    .filter(([, value]) => Boolean(value))
    .map(([key]) => ({
      ops_queue_id: queueId,
      wedding_profile_id: profileId,
      feature_key: key,
      status: "butuh_tindakan",
    }))
  if (rows.length > 0) await supabaseAdmin.from("feature_actions").insert(rows)
  await supabaseAdmin
    .from("ops_queue")
    .update({ status: "belum_bayar" })
    .eq("id", queueId)
}

/** Take the profile's only antrian out of the board when its product is removed. */
export async function cancelProfileQueue(profileId: string): Promise<void> {
  await supabaseAdmin
    .from("ops_queue")
    .update({ status: "dibatalkan" })
    .eq("wedding_profile_id", profileId)
}
