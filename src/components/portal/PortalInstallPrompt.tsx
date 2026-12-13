"use client"

import { useEffect, useState } from "react"
import { enableClientPush } from "@/lib/pushClient"

type InstallEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>
}

const INSTALLED_ORG_KEY = "portal_installed_org"

export default function PortalInstallPrompt({
  profileId,
  accent,
  orgKey,
}: {
  profileId: string
  accent: string
  /** Organization/slug that owns this portal; the prompt state is per org. */
  orgKey?: string
}) {
  const [open, setOpen] = useState(false)
  const [installEvent, setInstallEvent] = useState<InstallEvent | null>(null)
  const [permission, setPermission] = useState<string>("default")
  const [note, setNote] = useState("")
  const [busy, setBusy] = useState(false)

  const scope = orgKey || profileId
  const storageKey = `portal_prompt_seen_v2:${scope}`
  const SNOOZE_MS = 7 * 24 * 60 * 60 * 1000

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault()
      setInstallEvent(event as InstallEvent)
    }
    window.addEventListener("beforeinstallprompt", onPrompt)
    setPermission(typeof Notification !== "undefined" ? Notification.permission : "unsupported")
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true

    // Installs are per organization: installing organizer A must not hide the
    // prompt when the same device opens organizer B's portal.
    const installedOrg = localStorage.getItem(INSTALLED_ORG_KEY)
    if (standalone && !installedOrg) localStorage.setItem(INSTALLED_ORG_KEY, scope)
    // Only suppress while actually running the installed app for this org.
    // A stale localStorage flag must not hide the prompt forever.
    const installedForThisOrg = standalone && installedOrg === scope
    const onInstalled = () => {
      localStorage.setItem(INSTALLED_ORG_KEY, scope)
      localStorage.setItem(storageKey, String(Date.now()))
      setNote("Aplikasi organizer ini sudah dipasang.")
    }
    window.addEventListener("appinstalled", onInstalled)

    let timer: ReturnType<typeof setTimeout> | undefined
    const seenAt = Number(localStorage.getItem(storageKey) || 0)
    if (!installedForThisOrg && Date.now() - seenAt > SNOOZE_MS) {
      timer = setTimeout(() => setOpen(true), 1400)
    }
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt)
      window.removeEventListener("appinstalled", onInstalled)
      if (timer) clearTimeout(timer)
    }
  }, [storageKey, scope])

  function dismiss() {
    localStorage.setItem(storageKey, String(Date.now()))
    setOpen(false)
  }

  async function install() {
    if (!installEvent) return
    setBusy(true)
    try {
      await installEvent.prompt()
      const choice = await installEvent.userChoice
      if (choice.outcome === "accepted") setNote("Aplikasi sedang dipasang.")
    } finally {
      setBusy(false)
      setInstallEvent(null)
    }
  }

  async function enableNotifications() {
    if (!profileId) {
      setNote("Notifikasi aktif setelah organizer mengonfirmasi proyek Anda.")
      return
    }
    setBusy(true)
    try {
      const result = await enableClientPush(profileId)
      setPermission(result.permission)
      setNote(result.ok ? "Notifikasi aktif." : result.reason || "Notifikasi belum aktif.")
    } finally {
      setBusy(false)
    }
  }

  if (!open) return null

  const isIos = typeof navigator !== "undefined" && /iphone|ipad|ipod/i.test(navigator.userAgent)
  const notificationsOn = permission === "granted"

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/45 md:items-center md:p-6" onClick={dismiss} role="presentation">
      <div
        className="w-full max-w-md overflow-hidden rounded-t-[28px] bg-white shadow-2xl md:rounded-3xl"
        role="dialog"
        aria-modal="true"
        aria-label="Install aplikasi dan aktifkan notifikasi"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="bg-gradient-to-br from-[#C05A48] via-[#A94737] to-[#6E2A22] p-5 text-white">
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/40 md:hidden" aria-hidden />
          <p className="text-[9px] font-label-md uppercase tracking-[0.18em] text-white/70">Portal klien</p>
          <h2 className="mt-1 font-headline-sm text-xl">Pantau persiapan dari home screen</h2>
          <p className="mt-1 text-[12px] leading-5 text-white/75">
            Pasang portal sebagai aplikasi dan aktifkan notifikasi agar update proyek tidak terlewat.
          </p>
        </div>

        <div className="space-y-3 p-5" style={{ paddingBottom: "calc(1.25rem + env(safe-area-inset-bottom))" }}>
          <div className="flex items-start gap-3 rounded-2xl border border-brand-border p-3">
            <span className="material-symbols-outlined text-[22px]" style={{ color: accent }}>add_to_home_screen</span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold">Install aplikasi</p>
              <p className="mt-0.5 text-[11px] leading-5 text-brand-slate">
                {isIos ? "Di Safari, buka Share lalu pilih Add to Home Screen." : "Buka seperti aplikasi, tanpa address bar."}
              </p>
              {!isIos && installEvent && (
                <button
                  onClick={install}
                  disabled={busy}
                  className="mt-2 rounded-full px-4 py-2 text-[10px] font-label-md uppercase tracking-[0.12em] text-white disabled:opacity-50"
                  style={{ backgroundColor: accent }}
                >
                  Install sekarang
                </button>
              )}
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-brand-border p-3">
            <span className="material-symbols-outlined text-[22px]" style={{ color: accent }}>notifications_active</span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold">Aktifkan notifikasi</p>
              <p className="mt-0.5 text-[11px] leading-5 text-brand-slate">
                {!profileId
                  ? "Notifikasi bisa diaktifkan setelah organizer mengonfirmasi proyek Anda."
                  : notificationsOn
                    ? "Notifikasi sudah aktif di perangkat ini."
                    : "Dapatkan kabar progres, task, dan undangan."}
              </p>
              {profileId && permission !== "unsupported" && permission !== "denied" && (
                <button
                  onClick={enableNotifications}
                  disabled={busy}
                  className="mt-2 rounded-full px-4 py-2 text-[10px] font-label-md uppercase tracking-[0.12em] text-white disabled:opacity-50"
                  style={{ backgroundColor: accent }}
                >
                  {notificationsOn ? "Aktifkan untuk organizer ini" : "Aktifkan notifikasi"}
                </button>
              )}
              {permission === "denied" && (
                <p className="mt-2 text-[10px] text-amber-700">Izin diblokir. Aktifkan lewat pengaturan situs di browser.</p>
              )}
            </div>
          </div>

          {note && <p className="text-[11px] text-brand-slate">{note}</p>}

          <div className="flex gap-2 pt-1">
            <button onClick={dismiss} className="flex-1 rounded-full border border-brand-border px-4 py-2.5 text-[10px] font-label-md uppercase tracking-[0.14em]">
              Nanti saja
            </button>
            <button onClick={dismiss} className="flex-1 rounded-full px-4 py-2.5 text-[10px] font-label-md uppercase tracking-[0.14em] text-white" style={{ backgroundColor: accent }}>
              Mengerti
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
