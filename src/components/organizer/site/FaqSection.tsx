"use client"

import ImageField from "@/components/organizer/ImageField"
import { WO_THEMES, WO_THEME_IDS, type WoThemeId, type WoSiteContent } from "@/lib/woThemes"
import { organizerSiteHref } from "@/lib/organizerUrl"
import type { SiteEditorContext } from "./types"

export default function FaqSection({ ctx }: { ctx: SiteEditorContext }) {
  const { content, mobileSection, patchContent, org, setOrg, theme, changeTheme, setBackground, packages, backgroundFields, addStat, removeStat, addService, removeService, addPortfolio, removePortfolio, addProcess, removeProcess, addTestimonial, removeTestimonial, addFaq, removeFaq, toggleSection } = ctx
  return (
          <section className={`border border-brand-border bg-white p-5 space-y-3 ${mobileSection === "faq" ? "block" : "hidden"}`}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-headline-sm text-xl">FAQ</h2>
              <button type="button" onClick={addFaq} className="inline-flex items-center gap-1 border border-brand-border px-2.5 py-1.5 text-[10px] font-label-md uppercase tracking-widest hover:bg-brand-cream">
                <span className="material-symbols-outlined text-[14px]">add</span> Tambah
              </button>
            </div>
            <input value={content.faq.heading} onChange={(e) => patchContent((c) => ({ ...c, faq: { ...c.faq, heading: e.target.value } }))} className="w-full border border-brand-border px-3 py-2 text-sm" placeholder="Judul section" />
            {content.faq.items.map((item, idx) => (
              <div key={idx} className="grid gap-2 md:grid-cols-[1fr_1.7fr_auto] border border-brand-border p-2 items-start">
                <input value={item.question} onChange={(e) => patchContent((c) => { const items = [...c.faq.items]; items[idx] = { ...items[idx], question: e.target.value }; return { ...c, faq: { ...c.faq, items } } })} className="border border-brand-border px-2 py-1.5 text-xs" placeholder="Pertanyaan" />
                <textarea value={item.answer} onChange={(e) => patchContent((c) => { const items = [...c.faq.items]; items[idx] = { ...items[idx], answer: e.target.value }; return { ...c, faq: { ...c.faq, items } } })} rows={2} className="border border-brand-border px-2 py-1.5 text-xs" placeholder="Jawaban" />
                <button type="button" onClick={() => removeFaq(idx)} className="w-8 h-8 border border-brand-border flex items-center justify-center text-red-700 hover:bg-red-50" aria-label="Hapus FAQ">
                  <span className="material-symbols-outlined text-[16px]">delete</span>
                </button>
              </div>
            ))}
          </section>
  )
}
