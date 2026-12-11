"use client"

import ImageField from "@/components/organizer/ImageField"
import { WO_THEMES, WO_THEME_IDS, type WoThemeId, type WoSiteContent } from "@/lib/woThemes"
import { organizerSiteHref } from "@/lib/organizerUrl"
import type { SiteEditorContext } from "./types"

export default function TestimonialsSection({ ctx }: { ctx: SiteEditorContext }) {
  const { content, mobileSection, patchContent, org, setOrg, theme, changeTheme, setBackground, packages, backgroundFields, addStat, removeStat, addService, removeService, addPortfolio, removePortfolio, addProcess, removeProcess, addTestimonial, removeTestimonial, addFaq, removeFaq, toggleSection } = ctx
  return (
          <section className={`border border-brand-border bg-white p-5 space-y-3 ${mobileSection === "testimoni" ? "block" : "hidden"}`}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-headline-sm text-xl">Testimoni</h2>
              <button type="button" onClick={addTestimonial} className="inline-flex items-center gap-1 border border-brand-border px-2.5 py-1.5 text-[10px] font-label-md uppercase tracking-widest hover:bg-brand-cream">
                <span className="material-symbols-outlined text-[14px]">add</span> Tambah
              </button>
            </div>
            <input value={content.testimonials.heading} onChange={(e) => patchContent((c) => ({ ...c, testimonials: { ...c.testimonials, heading: e.target.value } }))} className="w-full border border-brand-border px-3 py-2 text-sm" placeholder="Judul section" />
            {content.testimonials.items.map((item, idx) => (
              <div key={idx} className="grid gap-2 md:grid-cols-[2fr_1fr_1fr_auto] border border-brand-border p-2 items-start">
                <textarea value={item.quote} onChange={(e) => patchContent((c) => { const items = [...c.testimonials.items]; items[idx] = { ...items[idx], quote: e.target.value }; return { ...c, testimonials: { ...c.testimonials, items } } })} rows={2} className="border border-brand-border px-2 py-1.5 text-xs" placeholder="Kutipan klien" />
                <input value={item.author} onChange={(e) => patchContent((c) => { const items = [...c.testimonials.items]; items[idx] = { ...items[idx], author: e.target.value }; return { ...c, testimonials: { ...c.testimonials, items } } })} className="border border-brand-border px-2 py-1.5 text-xs" placeholder="Nama / pasangan" />
                <input value={item.event} onChange={(e) => patchContent((c) => { const items = [...c.testimonials.items]; items[idx] = { ...items[idx], event: e.target.value }; return { ...c, testimonials: { ...c.testimonials, items } } })} className="border border-brand-border px-2 py-1.5 text-xs" placeholder="Kota / tahun" />
                <button type="button" onClick={() => removeTestimonial(idx)} className="w-8 h-8 border border-brand-border flex items-center justify-center text-red-700 hover:bg-red-50" aria-label="Hapus testimoni">
                  <span className="material-symbols-outlined text-[16px]">delete</span>
                </button>
              </div>
            ))}
            {backgroundFields("testimonials", "Klien")}
          </section>
  )
}
