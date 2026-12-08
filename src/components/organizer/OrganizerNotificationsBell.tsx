"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { enablePushNotifications } from "@/lib/pushClient"

type Notification = {
  id: string
  type: string
  title: string
  body: string | null
  href: string | null
  read_at: string | null
  created_at: string
}

export default function OrganizerNotificationsBell() {
  const router = useRouter()
  const [items, setItems] = useState<Notification[]>([])
  const [unread, setUnread] = useState(0)
  const [open, setOpen] = useState(false)
  const initialized = useRef(false)
  const wrapRef = useRef<HTMLDivElement | null>(null)

  async function load() {
    try {
      const res = await fetch("/api/organizer/notifications", { cache: "no-store" })
      if (!res.ok) return
      const data = await res.json()
      const next: Notification[] = data.notifications || []
      setItems(next)
      setUnread(data.unread || 0)

      const newest = next.find((n) => !n.read_at)
      const lastSeen = typeof window !== "undefined" ? localStorage.getItem("wo_last_notif_id") : null
      if (initialized.current && newest && newest.id !== lastSeen && typeof Notification !== "undefined" && Notification.permission === "granted") {
        new Notification(newest.title, { body: newest.body || "Ada pembaruan baru.", icon: "/icon.svg" })
      }
      if (newest && typeof window !== "undefined") localStorage.setItem("wo_last_notif_id", newest.id)
      initialized.current = true
    } catch {}
  }

  useEffect(() => {
    load()
    const timer = setInterval(load, 60_000)
    const onFocus = () => load()
    window.addEventListener("focus", onFocus)
    return () => {
      clearInterval(timer)
      window.removeEventListener("focus", onFocus)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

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

  async function markAll() {
    await fetch("/api/organizer/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ all: true }),
    })
    await load()
  }

  async function openItem(item: Notification) {
    if (!item.read_at) {
      await fetch("/api/organizer/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id }),
      })
    }
    setOpen(false)
    if (item.href) router.push(item.href)
    else await load()
  }

  async function enableBrowserNotifications() {
    const result = await enablePushNotifications()
    if (result.ok) await load()
  }

  return (
    <div ref={wrapRef} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="relative w-9 h-9 sm:w-10 sm:h-10 border border-brand-border flex items-center justify-center hover:bg-white"
        aria-label="Notifikasi"
      >
        <span className="material-symbols-outlined text-[19px]">notifications</span>
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-brand-terracotta text-white text-[9px] font-bold flex items-center justify-center">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed left-3 right-3 top-[4.25rem] z-50 max-h-[calc(100dvh-5.5rem)] overflow-y-auto border border-brand-border bg-white shadow-xl sm:absolute sm:left-auto sm:right-0 sm:top-12 sm:w-[340px] sm:max-h-[70vh]">
          <div className="flex items-center justify-between gap-2 border-b border-brand-border px-3 py-2.5">
            <p className="font-label-md text-[9px] uppercase tracking-widest text-brand-slate">Notifikasi</p>
            <button onClick={markAll} className="text-[9px] font-label-md uppercase tracking-widest text-brand-terracotta">Tandai semua</button>
          </div>
          {typeof Notification !== "undefined" && Notification.permission !== "granted" && (
            <button onClick={enableBrowserNotifications} className="w-full rounded-none border-b border-brand-border px-3 py-2 text-left text-[10px] text-brand-terracotta hover:bg-brand-cream">
              Aktifkan notifikasi browser
            </button>
          )}
          <div className="max-h-80 overflow-y-auto">
            {items.length === 0 ? (
              <p className="p-4 text-xs text-brand-slate">Belum ada notifikasi.</p>
            ) : (
              items.map((item) => (
                <button
                  key={item.id}
                  onClick={() => openItem(item)}
                  className={`w-full rounded-none text-left px-3 py-2.5 border-b border-brand-border/60 hover:bg-brand-cream ${item.read_at ? "" : "bg-brand-terracotta/5"}`}
                >
                  <div className="flex items-start gap-2">
                    <span className={`mt-1 w-1.5 h-1.5 rounded-full shrink-0 ${item.read_at ? "bg-brand-goldMuted" : "bg-brand-terracotta"}`} />
                    <div className="min-w-0">
                      <p className="text-[12px] font-semibold leading-snug">{item.title}</p>
                      {item.body && <p className="text-[10px] text-brand-slate leading-snug mt-0.5 line-clamp-2">{item.body}</p>}
                      <p className="text-[9px] text-brand-slate mt-1">{new Date(item.created_at).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</p>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
