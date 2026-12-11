"use client"

import ImageField from "@/components/organizer/ImageField"
import { WO_THEMES, WO_THEME_IDS, type WoThemeId, type WoSiteContent } from "@/lib/woThemes"
import { organizerSiteHref } from "@/lib/organizerUrl"
import type { SiteEditorContext } from "./types"

export default function PortfolioSection({ ctx }: { ctx: SiteEditorContext }) {
  const { content, mobileSection, patchContent, org, setOrg, theme, changeTheme, setBackground, packages, backgroundFields, addStat, removeStat, addService, removeService, addPortfolio, removePortfolio, addProcess, removeProcess, addTestimonial, removeTestimonial, addFaq, removeFaq, toggleSection } = ctx
  return (
          <section className={`border border-brand-border bg-white p-5 space-y-3 ${mobileSection === "portfolio" ? "block" : "hidden"}`}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-headline-sm text-xl">Portfolio</h2>
              <button type="button" onClick={addPortfolio} className="inline-flex items-center gap-1 border border-brand-border px-2.5 py-1.5 text-[10px] font-label-md uppercase tracking-widest hover:bg-brand-cream">
                <span className="material-symbols-outlined text-[14px]">add</span> Tambah
              </button>
            </div>
            <input
              value={content.portfolio.heading}
              onChange={(e) => patchContent((c) => ({ ...c, portfolio: { ...c.portfolio, heading: e.target.value } }))}
              className="w-full border border-brand-border px-3 py-2 text-sm"
              placeholder="Judul section"
            />
            <input
              value={content.portfolio.intro}
              onChange={(e) => patchContent((c) => ({ ...c, portfolio: { ...c.portfolio, intro: e.target.value } }))}
              className="w-full border border-brand-border px-3 py-2 text-sm"
              placeholder="Intro singkat"
            />
            {content.portfolio.items.map((item, idx) => (
              <div key={idx} className="border border-brand-border p-3 space-y-2">
                <div className="grid gap-2 md:grid-cols-[1fr_1fr_1.7fr_auto] items-start">
                  <input value={item.title} onChange={(e) => patchContent((c) => { const items = [...c.portfolio.items]; items[idx] = { ...items[idx], title: e.target.value }; return { ...c, portfolio: { ...c.portfolio, items } } })} className="border border-brand-border px-2 py-1.5 text-xs" placeholder="Judul" />
                  <input value={item.venue} onChange={(e) => patchContent((c) => { const items = [...c.portfolio.items]; items[idx] = { ...items[idx], venue: e.target.value }; return { ...c, portfolio: { ...c.portfolio, items } } })} className="border border-brand-border px-2 py-1.5 text-xs" placeholder="Venue" />
                  <ImageField label="Foto utama" value={item.imageUrl} onChange={(url) => patchContent((c) => { const items = [...c.portfolio.items]; items[idx] = { ...items[idx], imageUrl: url }; return { ...c, portfolio: { ...c.portfolio, items } } })} compact />
                  <button type="button" onClick={() => removePortfolio(idx)} className="w-8 h-8 border border-brand-border flex items-center justify-center text-red-700 hover:bg-red-50" aria-label="Hapus portfolio">
                    <span className="material-symbols-outlined text-[16px]">delete</span>
                  </button>
                </div>
                <div className="grid gap-2 md:grid-cols-[1fr_1fr_auto] items-end">
                  <label className="block">
                    <span className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">Video YouTube (opsional)</span>
                    <input
                      value={item.videoUrl || ""}
                      onChange={(e) => patchContent((c) => { const items = [...c.portfolio.items]; items[idx] = { ...items[idx], videoUrl: e.target.value }; return { ...c, portfolio: { ...c.portfolio, items } } })}
                      className="mt-1 w-full border border-brand-border px-2 py-1.5 text-xs"
                      placeholder="https://youtu.be/..."
                    />
                  </label>
                  <label className="block">
                    <span className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">Paket terkait</span>
                    <select value={item.packageName || ""} onChange={(e) => patchContent((c) => { const items = [...c.portfolio.items]; items[idx] = { ...items[idx], packageName: e.target.value }; return { ...c, portfolio: { ...c.portfolio, items } } })} className="mt-1 w-full border border-brand-border bg-white px-2 py-1.5 text-xs">
                      <option value="">Tanpa paket</option>
                      {packages.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}
                    </select>
                  </label>
                  <button type="button" onClick={() => patchContent((c) => { const items = [...c.portfolio.items]; items[idx] = { ...items[idx], gallery: [...(items[idx].gallery || []), ""] }; return { ...c, portfolio: { ...c.portfolio, items } } })} className="inline-flex items-center gap-1 border border-brand-border px-2.5 py-1.5 text-[10px] font-label-md uppercase tracking-widest hover:bg-brand-cream">
                    <span className="material-symbols-outlined text-[14px]">add</span> Foto tambahan
                  </button>
                </div>
                {(item.gallery || []).map((url, gi) => (
                  <div key={gi} className="flex gap-2 items-start">
                    <div className="flex-1">
                      <ImageField label={`Foto ${gi + 2}`} value={url} onChange={(next) => patchContent((c) => { const items = [...c.portfolio.items]; const gallery = [...(items[idx].gallery || [])]; gallery[gi] = next; items[idx] = { ...items[idx], gallery }; return { ...c, portfolio: { ...c.portfolio, items } } })} compact />
                    </div>
                    <button type="button" onClick={() => patchContent((c) => { const items = [...c.portfolio.items]; items[idx] = { ...items[idx], gallery: (items[idx].gallery || []).filter((_, i) => i !== gi) }; return { ...c, portfolio: { ...c.portfolio, items } } })} className="w-8 h-8 border border-brand-border flex items-center justify-center text-red-700 hover:bg-red-50" aria-label="Hapus foto">
                      <span className="material-symbols-outlined text-[16px]">delete</span>
                    </button>
                  </div>
                ))}
              </div>
            ))}
            <p className="text-[11px] text-brand-slate">Tidak ada batas jumlah. Setiap portfolio bisa punya foto utama + foto tambahan dan paket terkait.</p>
          </section>
  )
}
