import { supabaseAdmin } from "@/lib/supabase"
import { deliverPush, type PushPayload } from "@/lib/pushServer"

export { getVapidPublicKey, isPushConfigured } from "@/lib/pushServer"

/** Send one browser push per stored subscription, scoped to the organizer. */
export async function sendPushToOrganization(
  organizationId: string,
  memberIds: string[],
  payload: PushPayload,
): Promise<void> {
  if (memberIds.length === 0) return

  const { data: subscriptions, error } = await supabaseAdmin
    .from("organization_push_subscriptions")
    .select("id, endpoint, p256dh, auth")
    .eq("organization_id", organizationId)
    .in("member_id", memberIds)

  if (error || !subscriptions?.length) return

  await deliverPush(subscriptions, payload, async (id) => {
    await supabaseAdmin.from("organization_push_subscriptions").delete().eq("id", id)
  })
}
