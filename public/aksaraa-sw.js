/* Aksaraa service worker, shared by the organizer back office and the couple
   portal: installability plus notification display. In-app polling already
   creates notifications while a tab is open; server-side Web Push is sent from
   the API routes via src/lib/pushServer.ts. */

self.addEventListener("install", (event) => {
  self.skipWaiting()
})

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim())
})

self.addEventListener("message", (event) => {
  if (event.data?.type === "test-notification") {
    self.registration.showNotification("Notifikasi Aksaraa Organizer aktif", {
      body: "Anda akan menerima update lead dan task klien di sini.",
      icon: "/icon.svg",
      badge: "/icon.svg",
    })
  }
})

self.addEventListener("push", (event) => {
  let payload = {}
  try { payload = event.data ? event.data.json() : {} } catch {}
  const title = payload.title || "Aksaraa Organizer"
  const options = {
    body: payload.body || "Ada pembaruan baru.",
    icon: "/icon.svg",
    badge: "/icon.svg",
    data: { href: payload.href || "/organizer/app" },
  }
  event.waitUntil(self.registration.showNotification(title, options))
})

self.addEventListener("notificationclick", (event) => {
  event.notification.close()
  const href = event.notification.data?.href || "/organizer/app"
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
      for (const client of windows) {
        if ("focus" in client) {
          client.navigate(href)
          return client.focus()
        }
      }
      return clients.openWindow(href)
    }),
  )
})
