"use client"

import { useEffect, useState } from "react"
import { enablePushNotifications } from "@/lib/pushClient"

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice?: Promise<{ outcome: "accepted" | "dismissed" }>
}

const DISMISS_KEY = "wo_install_prompt_dismissed_v1"
const NOTIF_DISMISS_KEY = "wo_notif_prompt_dismissed_v1"

type Step = "install" | "notifications" | null

export default function OrganizerInstallPrompt() {
  const [step, setStep] = useState<Step>(null)
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null)
  const [installed, setInstalled] = useState(false)
  const [permission, setPermission] = useState<string>("default")
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState("")

  useEffect(() => {
    if (typeof window === "undefined") return
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (window.navigator as { standalone?: boolean }).standalone
    setInstalled(Boolean(standalone))
    setPermission(typeof Notification !== "undefined" ? Notification.permission : "unsupported")

    const onPrompt = (event: Event) => {
      event.preventDefault()
      setInstallEvent(event as BeforeInstallPromptEvent)
    }
    const onInstalled = () => {
      setInstalled(true)
      setStep("notifications")
    }
    window.addEventListener("beforeinstallprompt", onPrompt)
    window.addEventListener("appinstalled", onInstalled)

    if (navigator.serviceWorker) {
      navigator.serviceWorker.register("/aksaraa-sw.js").catch(() => null)
    }

    const timer = window.setTimeout(() => {
      const installDismissed = localStorage.getItem(DISMISS_KEY) === "1"
      const notifDismissed = localStorage.getItem(NOTIF_DISMISS_KEY) === "1"
      if (!standalone && !installDismissed) setStep("install")
      else if (typeof Notification !== "undefined" && Notification.permission === "default" && !notifDismissed) setStep("notifications")
    }, 1200)

    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt)
      window.removeEventListener("appinstalled", onInstalled)
      window.clearTimeout(timer)
    }
  }, [])

  async function install() {
    if (!installEvent) {
      setStep("notifications")
      return
    }
    setBusy(true)
    try {
      await installEvent.prompt()
      const choice = await installEvent.userChoice
      if (choice?.outcome === "accepted") setInstalled(true)
      setStep("notifications")
    } finally {
      setBusy(false)
    }
  }

  async function enableNotifications() {
    setBusy(true)
    try {
      const result = await enablePushNotifications()
      setPermission(result.permission)
      setNote(result.ok ? "Notifikasi aktif." : result.reason || "Izin notifikasi belum diberikan.")
      if (result.ok) setStep(null)
    } finally {
      setBusy(false)
    }
  }

  function dismissInstall() {
    localStorage.setItem(DISMISS_KEY, "1")
    setStep(null)
  }

  function dismissNotifications() {
    localStorage.setItem(NOTIF_DISMISS_KEY, "1")
    setStep(null)
  }

  if (!step) return null

  return (
    <div className="fixed inset-0 z-[80] bg-black/50 flex items-end sm:items-center justify-center p-3 sm:p-6">
      <div className="w-full max-w-md bg-brand-cream border border-brand-border shadow-2xl">
        <div className="p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="font-label-md text-[9px] uppercase tracking-[0.2em] text-brand-terracotta">Aksaraa Organizer</p>
            <div className="flex items-center gap-1">
              <span className={`w-5 h-1 ${step === "install" ? "bg-brand-terracotta" : "bg-brand-border"}`} />
              <span className={`w-5 h-1 ${step === "notifications" ? "bg-brand-terracotta" : "bg-brand-border"}`} />
            </div>
          </div>

          {step === "install" ? (
            <>
              <h2 className="font-headline-md text-2xl mt-1">Pasang aplikasi di HP Anda.</h2>
              <p className="mt-2 text-sm text-brand-slate">
                Buka proyek dan portal klien langsung dari home screen. Setelah ini, kami akan menanyakan izin notifikasi secara terpisah.
              </p>
              <div className="mt-4 space-y-2 text-[12px] text-brand-slate">
                <p>✓ Buka langsung dari home screen</p>
                <p>✓ Lebih cepat dari membuka browser</p>
                <p>✓ Data tetap per organizer</p>
              </div>
              {!installEvent && (
                <p className="mt-3 border border-brand-border bg-white px-3 py-2 text-[11px] text-brand-slate">
                  Di iPhone/Safari: buka menu Share, lalu pilih “Add to Home Screen”. Di Android/Chrome: menu ⋮ → “Install app”.
                </p>
              )}
              <div className="mt-5 grid gap-2">
                <button onClick={install} disabled={busy} className="bg-brand-terracotta text-white px-4 py-3 text-[10px] font-label-md uppercase tracking-widest disabled:opacity-50">
                  {busy ? "Memproses…" : installEvent ? "Install aplikasi" : "Lanjut ke notifikasi"}
                </button>
                <button onClick={dismissInstall} className="px-4 py-2.5 text-[10px] font-label-md uppercase tracking-widest text-brand-slate">
                  Nanti saja
                </button>
                {note && <p className="text-center text-[11px] text-brand-slate">{note}</p>}
              </div>
            </>
          ) : (
            <>
              <h2 className="font-headline-md text-2xl mt-1">Aktifkan notifikasi.</h2>
              <p className="mt-2 text-sm text-brand-slate">
                Dapatkan pemberitahuan saat ada lead baru, task klien selesai, atau status proyek berubah. Notifikasi hanya untuk organizer Anda.
              </p>
              <div className="mt-4 space-y-2 text-[12px] text-brand-slate">
                <p>✓ Lead baru dari website</p>
                <p>✓ Task klien yang selesai</p>
                <p>✓ Perubahan status dan pembayaran proyek</p>
              </div>
              <div className="mt-5 grid gap-2">
                {permission === "granted" ? (
                  <p className="text-center text-[11px] text-emerald-700">Notifikasi browser sudah aktif.</p>
                ) : (
                  <button onClick={enableNotifications} disabled={busy} className="bg-brand-terracotta text-white px-4 py-3 text-[10px] font-label-md uppercase tracking-widest disabled:opacity-50">
                    {busy ? "Meminta izin…" : "Aktifkan notifikasi"}
                  </button>
                )}
                <button onClick={dismissNotifications} className="px-4 py-2.5 text-[10px] font-label-md uppercase tracking-widest text-brand-slate">
                  Nanti saja
                </button>
                {note && <p className="text-center text-[11px] text-brand-slate">{note}</p>}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
