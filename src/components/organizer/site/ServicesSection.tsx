"use client"

import ImageField from "@/components/organizer/ImageField"
import { WO_THEMES, WO_THEME_IDS, type WoThemeId, type WoSiteContent } from "@/lib/woThemes"
import { organizerSiteHref } from "@/lib/organizerUrl"
import type { SiteEditorContext } from "./types"

export default function ServicesSection({ ctx }: { ctx: SiteEditorContext }) {
  const { content, mobileSection, patchContent, org, setOrg, theme, changeTheme, setBackground, packages, backgroundFields, addStat, removeStat, addService, removeService, addPortfolio, removePortfolio, addProcess, removeProcess, addTestimonial, removeTestimonial, addFaq, removeFaq, toggleSection } = ctx
  return (
          <section className={`border border-brand-border bg-white p-5 space-y-3 ${mobileSection === "layanan" ? "block" : "hidden"}`}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-headline-sm text-xl">Layanan</h2>
              <button type="button" onClick={addService} className="inline-flex items-center gap-1 border border-brand-border px-2.5 py-1.5 text-[10px] font-label-md uppercase tracking-widest hover:bg-brand-cream">
                <span className="material-symbols-outlined text-[14px]">add</span> Tambah
              </button>
            </div>
            {content.services.items.map((item, idx) => (
              <div key={idx} className="grid gap-2 md:grid-cols-[1fr_1.6fr_auto] border border-brand-border p-2 items-start">
                <input value={item.title} onChange={(e) => patchContent((c) => { const items = [...c.services.items]; items[idx] = { ...items[idx], title: e.target.value }; return { ...c, services: { ...c.services, items } } })} className="border border-brand-border px-2 py-1.5 text-xs" placeholder="Nama layanan" />
                <input value={item.description} onChange={(e) => patchContent((c) => { const items = [...c.services.items]; items[idx] = { ...items[idx], description: e.target.value }; return { ...c, services: { ...c.services, items } } })} className="border border-brand-border px-2 py-1.5 text-xs" placeholder="Deskripsi" />
                <button type="button" onClick={() => removeService(idx)} className="w-8 h-8 border border-brand-border flex items-center justify-center text-red-700 hover:bg-red-50" aria-label="Hapus layanan">
                  <span className="material-symbols-outlined text-[16px]">delete</span>
                </button>
              </div>
            ))}
            <p className="text-[11px] text-brand-slate">Tidak ada batas 4. Tambah/remove sesuai layanan yang Anda tawarkan.</p>
            {backgroundFields("services", "Layanan")}
          </section>
  )
}
