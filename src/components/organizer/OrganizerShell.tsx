"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import PageTheme from "@/components/PageTheme"
import OrganizerNotificationsBell from "@/components/organizer/OrganizerNotificationsBell"
import OrganizerInstallPrompt from "@/components/organizer/OrganizerInstallPrompt"
import { getOrganizerHostSlugClient } from "@/lib/woHosts"

type Me = {
  member: { id: string; name: string | null; email: string; role: string }
  organization: { id: string; slug: string; name: string; logo_url: string | null; primary_color: string; accent_color: string }
  counts: { active_projects: number; new_leads: number; active_packages: number }
}

const NAV = [
  { href: "/organizer/app", label: "Dashboard", icon: "space_dashboard" },
  { href: "/organizer/app/projects", label: "Proyek", icon: "view_timeline" },
  { href: "/organizer/app/schedule", label: "Jadwal", icon: "calendar_month" },
  { href: "/organizer/app/stages", label: "Tahap", icon: "account_tree" },
  { href: "/organizer/app/leads", label: "Lead", icon: "forum" },
  { href: "/organizer/app/packages", label: "Paket", icon: "local_offer" },
  { href: "/organizer/app/catalogue", label: "Katalog", icon: "workspace_premium" },
  { href: "/organizer/app/site", label: "Website", icon: "public" },
  { href: "/organizer/app/team", label: "Tim", icon: "group" },
]

export default function OrganizerShell({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [me, setMe] = useState<Me | null>(null)
  const [loading, setLoading] = useState(true)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [woHost, setWoHost] = useState<string | null>(null)

  useEffect(() => {
    setWoHost(getOrganizerHostSlugClient())
  }, [])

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
              <Link href={woHost ? "/" : `/o/${org.slug}`} target={woHost ? undefined : "_blank"} className="hidden sm:inline-flex lg:hidden items-center gap-1 border border-brand-border px-3 py-2 text-[10px] font-label-md uppercase tracking-[0.12em] hover:bg-white">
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

        <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-brand-border bg-white/95 backdrop-blur">
          <div className="grid grid-cols-5">
            {NAV.slice(0, 5).map((item) => {
              const href = navHref(item.href)
              const active = item.href === "/organizer/app" ? pathname === href : pathname.startsWith(href)
              return (
                <Link
                  key={item.href}
                  href={href}
                  className={`flex flex-col items-center gap-0.5 py-2 text-[9px] font-label-md uppercase tracking-wider ${active ? "text-brand-terracotta" : "text-brand-slate"}`}
                >
                  <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                  {item.label}
                </Link>
              )
            })}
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
