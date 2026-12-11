"use client"

import ImageField from "@/components/organizer/ImageField"
import { WO_THEMES, WO_THEME_IDS, type WoThemeId, type WoSiteContent } from "@/lib/woThemes"
import { organizerSiteHref } from "@/lib/organizerUrl"
import type { SiteEditorContext } from "./types"

export default function AboutSection({ ctx }: { ctx: SiteEditorContext }) {
  const { content, mobileSection, patchContent, org, setOrg, theme, changeTheme, setBackground, packages, backgroundFields, addStat, removeStat, addService, removeService, addPortfolio, removePortfolio, addProcess, removeProcess, addTestimonial, removeTestimonial, addFaq, removeFaq, toggleSection } = ctx
  return (
          <section className={`border border-brand-border bg-white p-5 space-y-3 ${mobileSection === "tentang" ? "block" : "hidden"}`}>
            <h2 className="font-headline-sm text-xl">Tentang</h2>
            <input value={content.about.heading} onChange={(e) => patchContent((c) => ({ ...c, about: { ...c.about, heading: e.target.value } }))} className="w-full border border-brand-border bg-white px-3 py-2 text-sm" />
            <textarea value={content.about.body} onChange={(e) => patchContent((c) => ({ ...c, about: { ...c.about, body: e.target.value } }))} rows={4} className="w-full border border-brand-border bg-white px-3 py-2 text-sm" />
            <div className="border border-brand-border p-3 space-y-2">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Angka singkat</p>
                <button
                  type="button"
                  onClick={addStat}
                  className="inline-flex items-center gap-1 border border-brand-border px-2.5 py-1.5 text-[10px] font-label-md uppercase tracking-widest hover:bg-brand-cream"
                >
                  <span className="material-symbols-outlined text-[14px]">add</span> Tambah
                </button>
              </div>
              {content.about.stats.map((stat, idx) => (
                <div key={idx} className="grid gap-2 md:grid-cols-[90px_1fr_auto] items-center">
                  <input
                    value={stat.value}
                    onChange={(e) => patchContent((c) => {
                      const stats = [...c.about.stats]
                      stats[idx] = { ...stats[idx], value: e.target.value }
                      return { ...c, about: { ...c.about, stats } }
                    })}
                    className="border border-brand-border px-2 py-1.5 text-xs"
                    placeholder="120+"
                    aria-label="Angka"
                  />
                  <input
                    value={stat.label}
                    onChange={(e) => patchContent((c) => {
                      const stats = [...c.about.stats]
                      stats[idx] = { ...stats[idx], label: e.target.value }
                      return { ...c, about: { ...c.about, stats } }
                    })}
                    className="border border-brand-border px-2 py-1.5 text-xs"
                    placeholder="Acara terselenggara"
                    aria-label="Keterangan angka"
                  />
                  <button
                    type="button"
                    onClick={() => removeStat(idx)}
                    className="w-8 h-8 border border-brand-border flex items-center justify-center text-red-700 hover:bg-red-50"
                    aria-label="Hapus angka"
                  >
                    <span className="material-symbols-outlined text-[16px]">delete</span>
                  </button>
                </div>
              ))}
              <p className="text-[11px] text-brand-slate">
                Tampil sebagai kolom angka di bawah teks Tentang. Hapus semua untuk menyembunyikannya.
              </p>
            </div>
            <ImageField
              label="Foto tentang (desktop)"
              value={content.about.imageUrl}
              onChange={(url) => patchContent((c) => ({ ...c, about: { ...c.about, imageUrl: url } }))}
              hint="Rasio portrait atau landscape, minimal 1200px lebar"
            />
            <ImageField
              label="Foto tentang (mobile)"
              value={content.about.mobileImageUrl}
              onChange={(url) => patchContent((c) => ({ ...c, about: { ...c.about, mobileImageUrl: url } }))}
              hint="Rasio vertikal, mis. 1080x1350. Dipakai di ponsel"
            />
          </section>
  )
}
