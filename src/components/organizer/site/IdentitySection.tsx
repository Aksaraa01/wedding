"use client"

import ImageField from "@/components/organizer/ImageField"
import { WO_THEMES, WO_THEME_IDS, type WoThemeId, type WoSiteContent } from "@/lib/woThemes"
import { organizerSiteHref } from "@/lib/organizerUrl"
import type { SiteEditorContext } from "./types"

export default function IdentitySection({ ctx }: { ctx: SiteEditorContext }) {
  const { content, mobileSection, patchContent, org, setOrg, theme, changeTheme, setBackground, packages, backgroundFields, addStat, removeStat, addService, removeService, addPortfolio, removePortfolio, addProcess, removeProcess, addTestimonial, removeTestimonial, addFaq, removeFaq, toggleSection } = ctx
  return (
          <section className={`border border-brand-border bg-white p-5 space-y-3 ${mobileSection === "identitas" ? "block" : "hidden"}`}>
            <h2 className="font-headline-sm text-xl">Identitas & kontak</h2>
            <div className="grid gap-3 md:grid-cols-2">
              <label className="block md:col-span-2">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Nama aplikasi (home screen)</span>
                <input
                  value={org.app_name || ""}
                  onChange={(e) => setOrg({ ...org, app_name: e.target.value })}
                  maxLength={60}
                  className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm"
                  placeholder="Contoh: Portal Conrad"
                />
                <span className="text-[10px] text-brand-slate">Nama yang muncul saat klien memasang portal di home screen.</span>
              </label>
              <label className="block md:col-span-2">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Nama organizer</span>
                <input value={org.name} onChange={(e) => setOrg({ ...org, name: e.target.value })} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm" />
              </label>
              <label className="block md:col-span-2">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Tagline</span>
                <input value={org.tagline || ""} onChange={(e) => setOrg({ ...org, tagline: e.target.value })} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm" />
              </label>
              <label className="block">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Kota</span>
                <input value={org.city || ""} onChange={(e) => setOrg({ ...org, city: e.target.value })} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm" />
              </label>
              <label className="block">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Area layanan</span>
                <input value={org.service_area || ""} onChange={(e) => setOrg({ ...org, service_area: e.target.value })} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm" />
              </label>
              <label className="block">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">WhatsApp</span>
                <input value={org.whatsapp || ""} onChange={(e) => setOrg({ ...org, whatsapp: e.target.value })} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm" />
              </label>
              <label className="block">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Email</span>
                <input value={org.email || ""} onChange={(e) => setOrg({ ...org, email: e.target.value })} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm" />
              </label>
              <label className="block">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Instagram</span>
                <input value={org.instagram || ""} onChange={(e) => setOrg({ ...org, instagram: e.target.value })} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm" placeholder="@username" />
              </label>
              <label className="block">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">TikTok</span>
                <input value={org.tiktok || ""} onChange={(e) => setOrg({ ...org, tiktok: e.target.value })} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm" placeholder="@username" />
              </label>
              <ImageField
                label="Logo organizer"
                value={org.logo_url || ""}
                onChange={(url) => setOrg({ ...org, logo_url: url })}
                hint="JPG/PNG/WebP, maks 2MB"
                compact
              />
              <label className="block">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Warna utama</span>
                <input type="color" value={org.primary_color} onChange={(e) => setOrg({ ...org, primary_color: e.target.value })} className="mt-1 h-10 w-20 border border-brand-border bg-white p-1" />
              </label>
              <label className="block">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Warna aksen</span>
                <input type="color" value={org.accent_color} onChange={(e) => setOrg({ ...org, accent_color: e.target.value })} className="mt-1 h-10 w-20 border border-brand-border bg-white p-1" />
              </label>
            </div>
          </section>
  )
}
