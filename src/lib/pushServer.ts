import { sendNotification, setVapidDetails } from "web-push"

export type PushSubscriptionRow = {
  id: string
  endpoint: string
  p256dh: string | null
  auth: string | null
}

export type PushPayload = {
  title: string
  body?: string
  href?: string
}

let configured = false

export function getVapidPublicKey(): string | null {
  return process.env.VAPID_PUBLIC_KEY || null
}

export function isPushConfigured(): boolean {
  return Boolean(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY)
}

function configure() {
  if (configured) return
  setVapidDetails(
    process.env.VAPID_SUBJECT || "mailto:hello@aksaraa.com",
    process.env.VAPID_PUBLIC_KEY!,
    process.env.VAPID_PRIVATE_KEY!,
  )
  configured = true
}

/**
 * Deliver one Web Push per stored subscription. Dead endpoints (404/410) are
 * handed to `onGone` so the caller can delete them; every other failure is
 * logged and skipped so one bad subscription never blocks the rest.
 */
export async function deliverPush(
  subscriptions: PushSubscriptionRow[],
  payload: PushPayload,
  onGone: (id: string) => Promise<void>,
): Promise<void> {
  if (!isPushConfigured() || subscriptions.length === 0) return
  configure()

  const body = JSON.stringify({
    title: payload.title,
    body: payload.body || "",
    href: payload.href || "/",
  })

  await Promise.all(
    subscriptions.map(async (sub) => {
      if (!sub.p256dh || !sub.auth) return
      try {
        await sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          body,
          { TTL: 60 * 60 * 24 },
        )
      } catch (err) {
        const status = (err as { statusCode?: number }).statusCode
        if (status === 404 || status === 410) {
          await onGone(sub.id)
        } else {
          console.warn("[webPush] send failed:", (err as Error).message)
        }
      }
    }),
  )
}
