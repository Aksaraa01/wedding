import { supabaseAdmin } from "@/lib/supabase"
import { deliverPush } from "@/lib/pushServer"

export type ClientNotificationInput = {
  organizationId: string
  profileId: string
  type: string
  title: string
  body?: string
  href?: string
  metadata?: Record<string, unknown>
}

/**
 * Create one notification row for the couple and mirror it as a browser push.
 * Recipients are addressed by wedding_profile_id, never by organization, so a
 * client can only ever read their own project feed.
 */
export async function notifyClient(input: ClientNotificationInput): Promise<void> {
  if (!input.organizationId || !input.profileId) return

  let href = input.href || null
  if (href && href.startsWith("#")) {
    const { data: org } = await supabaseAdmin
      .from("organizations")
      .select("slug")
      .eq("id", input.organizationId)
      .maybeSingle()
    href = org?.slug ? `/portal/${org.slug}/${input.profileId}${href}` : null
  }

  const { error } = await supabaseAdmin.from("client_notifications").insert({
    organization_id: input.organizationId,
    wedding_profile_id: input.profileId,
    type: input.type,
    title: input.title,
    body: input.body || null,
    href,
    metadata: input.metadata || {},
  })
  if (error) {
    console.warn("[clientNotifications] insert failed:", error.message)
    return
  }

  const { data: subscriptions } = await supabaseAdmin
    .from("client_push_subscriptions")
    .select("id, endpoint, p256dh, auth")
    .eq("wedding_profile_id", input.profileId)
    .eq("organization_id", input.organizationId)

  if (!subscriptions?.length) return

  await deliverPush(
    subscriptions,
    { title: input.title, body: input.body, href: href || undefined },
    async (id) => {
      await supabaseAdmin.from("client_push_subscriptions").delete().eq("id", id)
    },
  )
}
