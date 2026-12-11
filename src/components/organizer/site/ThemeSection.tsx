"use client"

import ImageField from "@/components/organizer/ImageField"
import { WO_THEMES, WO_THEME_IDS, type WoThemeId, type WoSiteContent } from "@/lib/woThemes"
import { organizerSiteHref } from "@/lib/organizerUrl"
import type { SiteEditorContext } from "./types"

export default function ThemeSection({ ctx }: { ctx: SiteEditorContext }) {
  const { content, mobileSection, patchContent, org, setOrg, theme, changeTheme, setBackground, packages, backgroundFields, addStat, removeStat, addService, removeService, addPortfolio, removePortfolio, addProcess, removeProcess, addTestimonial, removeTestimonial, addFaq, removeFaq, toggleSection } = ctx
  return (
          <section className={`border border-brand-border bg-white p-5 ${mobileSection === "tema" ? "block" : "hidden"}`}>
            <h2 className="font-headline-sm text-xl mb-3">Tema</h2>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              {WO_THEME_IDS.map((id) => {
                const t = WO_THEMES[id]
                const active = theme === id
                return (
                  <button key={id} type="button" onClick={() => changeTheme(id)} className={`text-left border p-2 ${active ? "border-brand-terracotta ring-2 ring-brand-terracotta/20" : "border-brand-border"}`}>
                    <img src={t.previewImage} alt="" className="w-full aspect-[4/3] object-cover" />
                    <p className="font-headline-sm text-base mt-2">{t.name}</p>
                    <p className="text-[11px] text-brand-slate leading-snug">{t.description}</p>
                  </button>
                )
              })}
            </div>
    
            <div className="mt-5 border-t border-brand-border pt-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Warna latar</p>
                  <p className="mt-1 max-w-sm text-[11px] text-brand-slate">
                    Teks menyesuaikan otomatis. Foto tetap full-bleed, warna hanya mengisi bagian kosong.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    aria-label="Warna latar website"
                    value={content.appearance?.background || WO_THEMES[theme].defaultBackground}
                    onChange={(e) => setBackground(e.target.value)}
                    className="h-10 w-14 border border-brand-border bg-white p-1"
                  />
                  <button
                    type="button"
                    onClick={() => setBackground("")}
                    className="rounded-full border border-brand-border px-3 py-2 text-[10px] font-label-md uppercase tracking-[0.12em] hover:bg-brand-cream"
                  >
                    Ikuti tema
                  </button>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {[
                  { label: "Cream", value: "#FBF8F3" },
                  { label: "Warm", value: "#F7EFE2" },
                  { label: "Sand", value: "#EFE2CF" },
                  { label: "Charcoal", value: "#151412" },
                ].map((swatch) => {
                  const active = (content.appearance?.background || WO_THEMES[theme].defaultBackground).toUpperCase() === swatch.value
                  return (
                    <button
                      key={swatch.value}
                      type="button"
                      onClick={() => setBackground(swatch.value)}
                      aria-label={`Warna ${swatch.label}`}
                      className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-label-md uppercase tracking-[0.1em] ${active ? "border-brand-terracotta ring-2 ring-brand-terracotta/20" : "border-brand-border"}`}
                    >
                      <span className="h-4 w-4 rounded-full border border-black/10" style={{ backgroundColor: swatch.value }} />
                      {swatch.label}
                    </button>
                  )
                })}
              </div>
            </div>
          </section>
  )
}
