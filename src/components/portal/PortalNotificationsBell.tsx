"use client"

import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { enableClientPush } from "@/lib/pushClient"

type ClientNotification = {
  id: string
  type: string
  title: string
  body: string | null
  href: string | null
  read_at: string | null
  created_at: string
}

type PortalNotificationsBellProps = {
  profileId: string
  accent: string
}

export default function PortalNotificationsBell({ profileId, accent }: PortalNotificationsBellProps) {
  const [items, setItems] = useState<ClientNotification[]>([])
  const [unread, setUnread] = useState(0)
  const [open, setOpen] = useState(false)
  const [permission, setPermission] = useState<string>("default")
  const [note, setNote] = useState("")
  const initialized = useRef(false)
  const [promptOpen, setPromptOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement | null>(null)

  // Nobody enables what they cannot see: while this device is not subscribed,
  // the bell asks once per day so the guest knows the state.
  useEffect(() => {
    if (typeof window === "undefined" || typeof Notification === "undefined") return
    if (Notification.permission === "granted") return
    const key = `notif_prompt_seen:${profileId || "portal"}`
    const seen = Number(window.localStorage.getItem(key) || 0)
    if (Date.now() - seen < 86_400_000) return
    setPromptOpen(true)
  }, [profileId])

  async function load() {
    try {
      const res = await fetch(`/api/portal/notifications?profileId=${encodeURIComponent(profileId)}`, {
        cache: "no-store",
      })
      if (!res.ok) return
      const data = await res.json()
      const next: ClientNotification[] = data.notifications || []
      setItems(next)
      setUnread(data.unread || 0)

      const newest = next.find((n) => !n.read_at)
      const lastSeen = localStorage.getItem(`portal_last_notif_id:${profileId}`)
      if (
        initialized.current &&
        newest &&
        newest.id !== lastSeen &&
        typeof Notification !== "undefined" &&
        Notification.permission === "granted"
      ) {
        new Notification(newest.title, { body: newest.body || "Ada pembaruan proyek.", icon: "/icon.svg" })
      }
      if (newest) localStorage.setItem(`portal_last_notif_id:${profileId}`, newest.id)
      initialized.current = true
    } catch {}
  }

  useEffect(() => {
    setPermission(typeof Notification !== "undefined" ? Notification.permission : "unsupported")
    load()
    const timer = setInterval(load, 60_000)
    const onFocus = () => load()
    window.addEventListener("focus", onFocus)
    return () => {
      clearInterval(timer)
      window.removeEventListener("focus", onFocus)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileId])

  useEffect(() => {
    if (!open) return
    function onPointerDown(event: PointerEvent) {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false)
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false)
    }
    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [open])

  function goto(href: string | null) {
    setOpen(false)
    if (!href) return
    const hashIndex = href.indexOf("#")
    if (hashIndex >= 0) {
      const id = href.slice(hashIndex + 1)
      const el = document.getElementById(id)
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" })
        return
      }
    }
    window.location.href = href
  }

  async function openItem(item: ClientNotification) {
    if (!item.read_at) {
      await fetch("/api/portal/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileId, id: item.id }),
      }).catch(() => null)
      await load()
    }
    goto(item.href)
  }

  async function markAll() {
    await fetch("/api/portal/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profileId, all: true }),
    }).catch(() => null)
    await load()
  }

  async function enableNotifications() {
    const result = await enableClientPush(profileId)
    setPermission(result.permission)
    setNote(result.ok ? "" : result.reason || "Izin notifikasi belum diberikan.")
    if (result.ok) await load()
  }

  return (
    <div ref={wrapRef} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Notifikasi"
        className="relative w-9 h-9 border border-black/15 flex items-center justify-center hover:bg-white"
      >
        <span className="material-symbols-outlined text-[18px]">notifications</span>
        {unread > 0 && (
          <span
            className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full text-white text-[9px] font-bold flex items-center justify-center"
            style={{ backgroundColor: accent }}
          >
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed left-3 right-3 top-[4.25rem] z-50 max-h-[calc(100dvh-5.5rem)] overflow-y-auto border border-black/10 bg-white shadow-xl sm:absolute sm:left-auto sm:right-0 sm:top-12 sm:w-[340px] sm:max-h-[70vh]">
          <div className="flex items-center justify-between gap-2 border-b border-black/10 px-3 py-2.5">
            <p className="text-[9px] font-label-md uppercase tracking-widest text-[#6b6259]">Notifikasi</p>
            {unread > 0 && (
              <button onClick={markAll} className="text-[9px] font-label-md uppercase tracking-widest" style={{ color: accent }}>
                Tandai semua
              </button>
            )}
          </div>

          {permission !== "granted" && permission !== "unsupported" && (
            <button
              onClick={enableNotifications}
              className="w-full rounded-none border-b border-black/10 px-3 py-2 text-left text-[10px] hover:bg-[#FBF8F3]"
              style={{ color: accent }}
            >
              Aktifkan notifikasi browser
            </button>
          )}
          {note && <p className="border-b border-black/10 px-3 py-2 text-[10px] text-[#6b6259]">{note}</p>}

          {items.length === 0 ? (
            <p className="p-4 text-xs text-[#6b6259]">Belum ada notifikasi.</p>
          ) : (
            items.map((item) => (
              <button
                key={item.id}
                onClick={() => openItem(item)}
                className={`w-full rounded-none text-left px-3 py-2.5 border-b border-black/10 hover:bg-[#FBF8F3] ${item.read_at ? "" : "bg-black/[0.03]"}`}
              >
                <div className="flex items-start gap-2">
                  <span
                    className="mt-1 w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.read_at ? "rgba(0,0,0,0.2)" : accent }}
                  />
                  <div className="min-w-0">
                    <p className="text-[12px] font-semibold leading-snug">{item.title}</p>
                    {item.body && <p className="text-[10px] text-[#6b6259] leading-snug mt-0.5 line-clamp-2">{item.body}</p>}
                    <p className="text-[9px] text-[#6b6259] mt-1">
                      {new Date(item.created_at).toLocaleString("id-ID", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      )}

      {promptOpen && typeof document !== "undefined" && createPortal(
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/45 p-3 sm:items-center" role="dialog" aria-modal="true">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
            <p className="text-[9px] font-label-md uppercase tracking-[0.18em] text-[#6b6259]">Notifikasi</p>
            <h3 className="mt-1 font-headline-sm text-lg leading-tight">Aktifkan notifikasi?</h3>
            <p className="mt-1 text-[11px] leading-5 text-[#6b6259]">
              Dapatkan kabar status pesanan dan proyek langsung di perangkat ini. Tanpa izin ini, notifikasi hanya
              terlihat di halaman ini.
            </p>
            <div className="mt-4 grid gap-2">
              <button
                type="button"
                onClick={async () => {
                  setPromptOpen(false)
                  window.localStorage.setItem(`notif_prompt_seen:${profileId || "portal"}`, String(Date.now()))
                  await enableNotifications()
                }}
                className="h-10 rounded-full text-[10px] font-label-md uppercase tracking-[0.12em] text-white"
                style={{ backgroundColor: accent }}
              >
                Aktifkan notifikasi
              </button>
              <button
                type="button"
                onClick={() => {
                  setPromptOpen(false)
                  window.localStorage.setItem(`notif_prompt_seen:${profileId || "portal"}`, String(Date.now()))
                }}
                className="h-10 rounded-full border border-black/15 text-[10px] font-label-md uppercase tracking-[0.12em]"
              >
                Nanti saja
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </div>
  )
}
