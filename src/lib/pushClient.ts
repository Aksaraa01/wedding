function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/")
  const raw = atob(base64)
  const output = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) output[i] = raw.charCodeAt(i)
  return output
}

export type PushEnableResult = {
  ok: boolean
  permission: NotificationPermission | "unsupported"
  subscribed: boolean
  reason?: string
}

const SERVICE_WORKER = "/aksaraa-sw.js"

/** Register the shared service worker and return its ready registration. */
async function registerWorker(): Promise<ServiceWorkerRegistration | null> {
  if (!navigator.serviceWorker) return null
  await navigator.serviceWorker.register(SERVICE_WORKER).catch(() => null)
  try {
    return await navigator.serviceWorker.ready
  } catch {
    return null
  }
}

async function subscribePush(
  keyUrl: string,
  subscribeUrl: string,
  extra: Record<string, unknown> = {},
): Promise<PushEnableResult> {
  if (typeof window === "undefined" || typeof Notification === "undefined") {
    return { ok: false, permission: "unsupported", subscribed: false, reason: "Browser tidak mendukung notifikasi." }
  }

  const permission = await Notification.requestPermission()
  if (permission !== "granted") {
    return { ok: false, permission, subscribed: false, reason: "Izin notifikasi belum diberikan." }
  }

  let publicKey: string | null = null
  try {
    const res = await fetch(keyUrl, { cache: "no-store" })
    if (res.ok) publicKey = (await res.json()).publicKey || null
  } catch {}

  let subscription: PushSubscription | null = null
  const registration = await registerWorker()
  if (registration) {
    subscription = await registration.pushManager.getSubscription()
    if (!subscription && publicKey) {
      try {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(publicKey) as BufferSource,
        })
      } catch (err) {
        console.warn("[pushClient] subscribe failed:", (err as Error).message)
      }
    }
  }

  const payload: Record<string, unknown> = { ...extra }
  if (subscription) {
    payload.endpoint = subscription.endpoint
    payload.keys = subscription.toJSON().keys
  }
  const saved = await fetch(subscribeUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }).catch(() => null)

  return {
    ok: Boolean(saved?.ok),
    permission,
    subscribed: Boolean(subscription),
    reason: !saved?.ok
      ? "Gagal menyimpan langganan notifikasi."
      : subscription
        ? undefined
        : publicKey
          ? "Push subscription gagal."
          : "VAPID key belum dikonfigurasi; notifikasi in-app tetap aktif.",
  }
}

/** Organizer (WO staff) notifications. */
export async function enablePushNotifications(): Promise<PushEnableResult> {
  if (typeof Notification === "undefined" || Notification.permission !== "granted") {
    const permission = typeof Notification === "undefined" ? "unsupported" : await Notification.requestPermission()
    if (permission !== "granted") {
      await fetch("/api/organizer/notifications/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prefs: { in_app: true, browser: false } }),
      })
      return { ok: false, permission, subscribed: false, reason: "Izin notifikasi belum diberikan." }
    }
  }

  return subscribePush(
    "/api/organizer/notifications/vapid-public-key",
    "/api/organizer/notifications/subscribe",
    { prefs: { in_app: true, browser: true } },
  )
}

/** Couple portal notifications, scoped to one project. */
export async function enableClientPush(profileId: string): Promise<PushEnableResult> {
  return subscribePush(
    `/api/portal/notifications/vapid-public-key?profileId=${encodeURIComponent(profileId)}`,
    "/api/portal/notifications/subscribe",
    { profileId },
  )
}
