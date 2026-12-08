import { supabaseAdmin } from "@/lib/supabase"
import { sendPushToOrganization } from "@/lib/organizerPush"

export type OrganizerNotificationInput = {
  organizationId: string
  type: string
  title: string
  body?: string
  href?: string
  metadata?: Record<string, unknown>
  memberIds?: string[]
  excludeMemberId?: string
}

/**
 * Create one notification row per recipient. If memberIds is omitted, every
 * active member of the organizer receives it. Notifications are always scoped
 * by organization_id, so one tenant can never see another's feed.
 */
export async function notifyOrganization(input: OrganizerNotificationInput): Promise<void> {
  let memberIds = input.memberIds

  if (!memberIds?.length) {
    const { data } = await supabaseAdmin
      .from("organization_members")
      .select("id")
      .eq("organization_id", input.organizationId)
      .eq("status", "active")
    memberIds = (data || []).map((m) => m.id)
  }

  const recipients = [...new Set(memberIds.filter((id) => id !== input.excludeMemberId))]
  if (recipients.length === 0) return

  const { error } = await supabaseAdmin.from("organization_notifications").insert(
    recipients.map((memberId) => ({
      organization_id: input.organizationId,
      member_id: memberId,
      type: input.type,
      title: input.title,
      body: input.body || null,
      href: input.href || null,
      metadata: input.metadata || {},
    })),
  )
  if (error) console.warn("[organizerNotifications] insert failed:", error.message)

  await sendPushToOrganization(input.organizationId, recipients, {
    title: input.title,
    body: input.body,
    href: input.href,
  })
}
