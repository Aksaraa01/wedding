"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import PageTheme from "@/components/PageTheme"
import OrganizerNotificationsBell from "@/components/organizer/OrganizerNotificationsBell"
import OrganizerInstallPrompt from "@/components/organizer/OrganizerInstallPrompt"
import { getOrganizerHostSlugClient } from "@/lib/woHosts"
import { organizerSiteHref } from "@/lib/organizerUrl"

type Me = {
  member: { id: string; name: string | null; email: string; role: string }
  organization: { id: string; slug: string; name: string; logo_url: string | null; primary_color: string; accent_color: string }
  counts: { active_projects: number; new_leads: number; active_packages: number }
}

const NAV = [
  { href: "/organizer/app", label: "Dashboard", icon: "space_dashboard" },
  { href: "/organizer/app/schedule", label: "Jadwal", icon: "calendar_month" },
  { href: "/organizer/app/leads", label: "Lead", icon: "forum" },
  { href: "/organizer/app/projects", label: "Proyek", icon: "view_timeline" },
  { href: "/organizer/app/packages", label: "Paket", icon: "local_offer" },
  { href: "/organizer/app/stages", label: "Tahap", icon: "account_tree" },
  { href: "/organizer/app/catalogue", label: "Katalog", icon: "workspace_premium" },
  { href: "/organizer/app/team", label: "Tim", icon: "group" },
  { href: "/organizer/app/site", label: "Website", icon: "public" },
]

const MOBILE_PRIMARY = NAV.slice(0, 4)
const MOBILE_MORE = NAV.slice(4)

export default function OrganizerShell({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [me, setMe] = useState<Me | null>(null)
  const [loading, setLoading] = useState(true)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const [woHost, setWoHost] = useState<string | null>(null)

  useEffect(() => {
    setWoHost(getOrganizerHostSlugClient())
  }, [])

  useEffect(() => {
    setMoreOpen(false)
    setMobileOpen(false)
  }, [pathname])

  const appBase = woHost ? "/app" : "/organizer/app"
  const navHref = (href: string) => (href === "/organizer/app" ? appBase : href.replace("/organizer/app", appBase))

  useEffect(() => {
    let alive = true
    fetch("/api/organizer/me", { cache: "no-store" })
      .then(async (res) => {
        if (res.status === 401) {
          router.replace(woHost ? "/app/login" : "/organizer/login")
          return null
        }
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || "Gagal memuat sesi")
        return data
      })
      .then((data) => {
        if (alive && data) {
          setMe(data)
          try { sessionStorage.setItem("wo_org_slug", data.organization.slug) } catch {}
        }
      })
      .catch(() => alive && router.replace("/organizer/login"))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [router])

  async function logout() {
    await fetch("/api/organizer/logout", { method: "POST" })
    try { sessionStorage.removeItem("wo_org_slug") } catch {}
    router.replace(woHost ? "/app/login" : "/organizer/login")
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-sm text-brand-slate">Memuat back office…</div>
  }
  if (!me) return null

  const org = me.organization

  return (
    <>
      <PageTheme mode="light" />
      <div className="min-h-screen bg-brand-cream text-brand-charcoal">
        <header className="sticky top-0 z-40 border-b border-brand-border bg-brand-cream/95 backdrop-blur">
          <div className="mx-auto max-w-7xl px-4 md:px-6 h-16 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0 shrink-0">
              <Link href={appBase} className="flex items-center gap-2 min-w-0">
                <span
                  className="w-8 h-8 rounded-md overflow-hidden flex items-center justify-center text-white font-headline-sm text-sm shrink-0"
                  style={{ backgroundColor: org.primary_color || "#8D4D39" }}
                >
                  {org.logo_url ? <img src={org.logo_url} alt="" className="w-full h-full object-cover" /> : org.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="font-label-md text-[9px] sm:text-[10px] lg:text-[11px] uppercase tracking-[0.1em] lg:tracking-[0.12em] leading-tight line-clamp-2 max-w-[150px] sm:max-w-[220px] lg:line-clamp-1 lg:max-w-none lg:whitespace-nowrap">{org.name}</span>
              </Link>
              <span className="hidden 2xl:inline border border-brand-border px-2 py-0.5 text-[9px] font-label-md uppercase tracking-widest text-brand-slate">Organizer</span>
            </div>

            <nav className="hidden lg:flex min-w-0 flex-1 items-center justify-center gap-0.5 overflow-x-auto no-scrollbar">
              {NAV.map((item) => {
                const href = navHref(item.href)
                const active = item.href === "/organizer/app" ? pathname === href : pathname.startsWith(href)
                return (
                  <Link
                    key={item.href}
                    href={href}
                    className={`whitespace-nowrap px-1 2xl:px-2 py-2 text-[9px] 2xl:text-[10px] font-label-md uppercase tracking-normal 2xl:tracking-[0.1em] flex items-center gap-1 2xl:gap-1.5 ${active ? "bg-brand-charcoal text-brand-cream" : "text-brand-slate hover:bg-white"}`}
                  >
                    {item.label}
                  </Link>
                )
              })}
            </nav>

            <div className="flex shrink-0 items-center gap-2">
              <Link href={woHost ? "/" : organizerSiteHref(org.slug)} target={woHost ? undefined : "_blank"} className="hidden sm:inline-flex lg:hidden items-center gap-1 border border-brand-border px-3 py-2 text-[10px] font-label-md uppercase tracking-[0.12em] hover:bg-white">
                <span className="material-symbols-outlined text-[14px]">open_in_new</span> Website
              </Link>
              <OrganizerNotificationsBell />
              <button onClick={logout} className="w-9 h-9 border border-brand-border flex items-center justify-center hover:bg-white" aria-label="Keluar">
                <span className="material-symbols-outlined text-[18px]">logout</span>
              </button>
              <button onClick={() => setMobileOpen((v) => !v)} className="lg:hidden w-9 h-9 border border-brand-border flex items-center justify-center" aria-label="Menu">
                <span className="material-symbols-outlined text-[18px]">{mobileOpen ? "close" : "menu"}</span>
              </button>
            </div>
          </div>

          {mobileOpen && (
            <nav className="lg:hidden border-t border-brand-border bg-brand-cream px-4 py-3 grid grid-cols-2 gap-2">
              {NAV.map((item) => {
                const href = navHref(item.href)
                const active = item.href === "/organizer/app" ? pathname === href : pathname.startsWith(href)
                return (
                  <Link key={item.href} href={href} onClick={() => setMobileOpen(false)} className={`px-3 py-2 text-[11px] font-label-md uppercase tracking-[0.12em] flex items-center gap-2 ${active ? "bg-brand-charcoal text-brand-cream" : "border border-brand-border"}`}>
                    <span className="material-symbols-outlined text-[16px]">{item.icon}</span>
                    {item.label}
                  </Link>
                )
              })}
            </nav>
          )}
        </header>

        <main className="mx-auto max-w-7xl px-4 md:px-6 py-8 md:py-10 pb-24 lg:pb-10">{children}</main>

        {moreOpen && (
          <div className="fixed inset-0 z-30 bg-black/35 lg:hidden" onClick={() => setMoreOpen(false)} aria-hidden />
        )}

        {moreOpen && (
          <div className="fixed inset-x-0 z-50 px-3 lg:hidden" style={{ bottom: "calc(6.5rem + env(safe-area-inset-bottom))" }}>
            <div className="rounded-3xl border border-brand-border bg-white p-3 shadow-[0_24px_60px_-20px_rgba(26,24,23,0.45)]">
              <p className="px-2 pb-2 text-[9px] font-label-md uppercase tracking-[0.16em] text-brand-slate">Menu lain</p>
              <div className="grid grid-cols-2 gap-2">
                {MOBILE_MORE.map((item) => {
                  const href = navHref(item.href)
                  const active = pathname.startsWith(href)
                  return (
                    <Link
                      key={item.href}
                      href={href}
                      onClick={() => setMoreOpen(false)}
                      className={`flex items-center gap-2 rounded-2xl px-3 py-3 text-[10px] font-label-md uppercase tracking-[0.1em] ${
                        active ? "bg-brand-terracotta text-white" : "border border-brand-border bg-brand-cream text-brand-charcoal"
                      }`}
                    >
                      <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
                      {item.label}
                    </Link>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        <nav
          className="fixed inset-x-0 bottom-0 z-40 px-3 lg:hidden"
          style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
        >
          <div className="mx-auto flex max-w-md items-center gap-1 rounded-[26px] border border-white/10 bg-gradient-to-b from-[#2E2520] to-[#171310] p-1.5 shadow-[0_22px_50px_-14px_rgba(0,0,0,0.65)] backdrop-blur-xl">
            {MOBILE_PRIMARY.map((item) => {
              const href = navHref(item.href)
              const active = item.href === "/organizer/app" ? pathname === href : pathname.startsWith(href)
              return (
                <Link
                  key={item.href}
                  href={href}
                  className={`flex flex-1 flex-col items-center gap-0.5 rounded-[20px] px-1 py-2 transition-all duration-200 active:scale-95 ${
                    active
                      ? "bg-brand-terracotta text-white shadow-[0_10px_22px_-10px_rgba(179,78,63,0.95)]"
                      : "text-white/55 hover:text-white/90"
                  }`}
                >
                  <span
                    className="material-symbols-outlined text-[22px] leading-none"
                    style={{ fontVariationSettings: active ? "'FILL' 1, 'wght' 500" : "'FILL' 0, 'wght' 400" }}
                  >
                    {item.icon}
                  </span>
                  <span className="text-[8px] font-label-md uppercase tracking-[0.08em]">{item.label}</span>
                </Link>
              )
            })}
            <button
              onClick={() => setMoreOpen((value) => !value)}
              className={`flex flex-1 flex-col items-center gap-0.5 rounded-[20px] px-1 py-2 transition-all duration-200 active:scale-95 ${
                moreOpen || MOBILE_MORE.some((item) => pathname.startsWith(item.href))
                  ? "bg-brand-terracotta text-white shadow-[0_10px_22px_-10px_rgba(179,78,63,0.95)]"
                  : "text-white/55 hover:text-white/90"
              }`}
              aria-expanded={moreOpen}
            >
              <span
                className="material-symbols-outlined text-[22px] leading-none"
                style={{
                  fontVariationSettings:
                    moreOpen || MOBILE_MORE.some((item) => pathname.startsWith(item.href))
                      ? "'FILL' 1, 'wght' 500"
                      : "'FILL' 0, 'wght' 400",
                }}
              >
                {moreOpen ? "close" : "grid_view"}
              </span>
              <span className="text-[8px] font-label-md uppercase tracking-[0.08em]">Lainnya</span>
            </button>
          </div>
        </nav>

        <footer className="hidden lg:block border-t border-brand-border py-6 text-center text-[10px] font-label-md uppercase tracking-[0.14em] text-brand-slate">
          {me.member.name || me.member.email} · {me.member.role} · Aksaraa Organizer
        </footer>
        <OrganizerInstallPrompt />
      </div>
    </>
  )
}
