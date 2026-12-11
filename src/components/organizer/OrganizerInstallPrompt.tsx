"use client"

import { useEffect, useState } from "react"
import { enablePushNotifications } from "@/lib/pushClient"

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice?: Promise<{ outcome: "accepted" | "dismissed" }>
}

const SEEN_KEY = "wo_install_prompt_seen_v2"
const SNOOZE_MS = 7 * 24 * 60 * 60 * 1000

export default function OrganizerInstallPrompt() {
  const [open, setOpen] = useState(false)
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null)
  const [permission, setPermission] = useState<string>("default")
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState("")

  useEffect(() => {
    if (typeof window === "undefined") return
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as { standalone?: boolean }).standalone === true
    setPermission(typeof Notification !== "undefined" ? Notification.permission : "unsupported")

    const onPrompt = (event: Event) => {
      event.preventDefault()
      setInstallEvent(event as BeforeInstallPromptEvent)
    }
    window.addEventListener("beforeinstallprompt", onPrompt)

    if (navigator.serviceWorker) {
      navigator.serviceWorker.register("/aksaraa-sw.js").catch(() => null)
    }

    const seenAt = Number(localStorage.getItem(SEEN_KEY) || 0)
    const timer = window.setTimeout(() => {
      if (!standalone && Date.now() - seenAt > SNOOZE_MS) setOpen(true)
    }, 1200)

    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt)
      window.clearTimeout(timer)
    }
  }, [])

  function dismiss() {
    localStorage.setItem(SEEN_KEY, String(Date.now()))
    setOpen(false)
  }

  async function install() {
    if (!installEvent) return
    setBusy(true)
    try {
      await installEvent.prompt()
      const choice = await installEvent.userChoice
      if (choice?.outcome === "accepted") setNote("Aplikasi sedang dipasang.")
    } finally {
      setBusy(false)
      setInstallEvent(null)
    }
  }

  async function enableNotifications() {
    setBusy(true)
    try {
      const result = await enablePushNotifications()
      setPermission(result.permission)
      setNote(result.ok ? "Notifikasi aktif." : result.reason || "Izin notifikasi belum diberikan.")
    } finally {
      setBusy(false)
    }
  }

  if (!open) return null

  const isIos = typeof navigator !== "undefined" && /iphone|ipad|ipod/i.test(navigator.userAgent)
  const notificationsOn = permission === "granted"

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-black/45 md:items-center md:p-6"
      onClick={dismiss}
      role="presentation"
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-t-[28px] bg-white shadow-2xl md:rounded-3xl"
        role="dialog"
        aria-modal="true"
        aria-label="Install aplikasi dan aktifkan notifikasi"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="bg-gradient-to-br from-[#C05A48] via-[#A94737] to-[#6E2A22] p-5 text-white">
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/40 md:hidden" aria-hidden />
          <p className="text-[9px] font-label-md uppercase tracking-[0.18em] text-white/70">Aksaraa Organizer</p>
          <h2 className="mt-1 font-headline-sm text-xl">Pasang aplikasi di HP Anda</h2>
          <p className="mt-1 text-[12px] leading-5 text-white/75">
            Buka proyek dan portal klien langsung dari home screen, lalu aktifkan notifikasi agar update tidak terlewat.
          </p>
        </div>

        <div className="space-y-3 p-5" style={{ paddingBottom: "calc(1.25rem + env(safe-area-inset-bottom))" }}>
          <div className="flex items-start gap-3 rounded-2xl border border-brand-border p-3">
            <span className="material-symbols-outlined text-[22px] text-brand-terracotta">add_to_home_screen</span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold">Install aplikasi</p>
              <p className="mt-0.5 text-[11px] leading-5 text-brand-slate">
                {isIos
                  ? "Di Safari, buka Share lalu pilih Add to Home Screen."
                  : installEvent
                    ? "Buka seperti aplikasi, tanpa address bar."
                    : "Di Chrome, buka menu ⋮ lalu pilih Install app."}
              </p>
              {!isIos && installEvent && (
                <button
                  onClick={install}
                  disabled={busy}
                  className="mt-2 rounded-full bg-brand-terracotta px-4 py-2 text-[10px] font-label-md uppercase tracking-[0.12em] text-white disabled:opacity-50"
                >
                  Install sekarang
                </button>
              )}
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-brand-border p-3">
            <span className="material-symbols-outlined text-[22px] text-brand-terracotta">notifications_active</span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold">Aktifkan notifikasi</p>
              <p className="mt-0.5 text-[11px] leading-5 text-brand-slate">
                {notificationsOn
                  ? "Notifikasi sudah aktif di perangkat ini."
                  : "Dapatkan kabar lead baru, task klien, dan perubahan proyek."}
              </p>
              {!notificationsOn && permission !== "unsupported" && (
                <button
                  onClick={enableNotifications}
                  disabled={busy}
                  className="mt-2 rounded-full bg-brand-terracotta px-4 py-2 text-[10px] font-label-md uppercase tracking-[0.12em] text-white disabled:opacity-50"
                >
                  Aktifkan notifikasi
                </button>
              )}
              {permission === "denied" && (
                <p className="mt-2 text-[10px] text-amber-700">Izin diblokir. Aktifkan lewat pengaturan situs di browser.</p>
              )}
            </div>
          </div>

          {note && <p className="text-[11px] text-brand-slate">{note}</p>}

          <div className="flex gap-2 pt-1">
            <button
              onClick={dismiss}
              className="flex-1 rounded-full border border-brand-border px-4 py-2.5 text-[10px] font-label-md uppercase tracking-[0.14em]"
            >
              Nanti saja
            </button>
            <button
              onClick={dismiss}
              className="flex-1 rounded-full bg-brand-terracotta px-4 py-2.5 text-[10px] font-label-md uppercase tracking-[0.14em] text-white"
            >
              Mengerti
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
