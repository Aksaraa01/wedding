"use client"

import ImageField from "@/components/organizer/ImageField"
import { WO_THEMES, WO_THEME_IDS, youtubeVideoId, type WoThemeId, type WoSiteContent } from "@/lib/woThemes"
import { organizerSiteHref } from "@/lib/organizerUrl"
import type { SiteEditorContext } from "./types"

export default function HeroSection({ ctx }: { ctx: SiteEditorContext }) {
  const { content, mobileSection, patchContent, org, setOrg, theme, changeTheme, setBackground, packages, backgroundFields, addStat, removeStat, addService, removeService, addPortfolio, removePortfolio, addProcess, removeProcess, addTestimonial, removeTestimonial, addFaq, removeFaq, toggleSection } = ctx
  return (
          <section className={`border border-brand-border bg-white p-5 space-y-3 ${mobileSection === "hero" ? "block" : "hidden"}`}>
            <h2 className="font-headline-sm text-xl">Hero</h2>
            <label className="block">
              <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Eyebrow</span>
              <input value={content.hero.eyebrow} onChange={(e) => patchContent((c) => ({ ...c, hero: { ...c.hero, eyebrow: e.target.value } }))} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm" />
            </label>
            <label className="block">
              <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Headline</span>
              <textarea value={content.hero.headline} onChange={(e) => patchContent((c) => ({ ...c, hero: { ...c.hero, headline: e.target.value } }))} rows={2} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm" />
            </label>
            <label className="block">
              <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Subheadline</span>
              <textarea value={content.hero.subheadline} onChange={(e) => patchContent((c) => ({ ...c, hero: { ...c.hero, subheadline: e.target.value } }))} rows={3} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm" />
            </label>
            <div className="grid gap-3 md:grid-cols-2">
              <label className="block">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">CTA</span>
                <input value={content.hero.ctaLabel} onChange={(e) => patchContent((c) => ({ ...c, hero: { ...c.hero, ctaLabel: e.target.value } }))} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm" />
              </label>
              <ImageField
                label="Hero image (desktop)"
                value={content.hero.imageUrl}
                onChange={(url) => patchContent((c) => ({ ...c, hero: { ...c.hero, imageUrl: url } }))}
                hint="Rasio landscape, minimal 1600x1000"
              />
              <ImageField
                label="Hero image (mobile)"
                value={content.hero.mobileImageUrl}
                onChange={(url) => patchContent((c) => ({ ...c, hero: { ...c.hero, mobileImageUrl: url } }))}
                hint="Rasio vertikal, mis. 1080x1920. Dipakai di ponsel agar tidak ter-zoom"
              />
            </div>
            <label className="block">
              <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Video YouTube (opsional)</span>
              <div className="mt-1 flex gap-2">
                <input
                  value={content.hero.youtubeUrl}
                  onChange={(e) => patchContent((c) => ({ ...c, hero: { ...c.hero, youtubeUrl: e.target.value } }))}
                  placeholder="https://youtube.com/watch?v=..."
                  className="w-full border border-brand-border bg-white px-3 py-2 text-sm"
                />
                {content.hero.youtubeUrl && (
                  <button
                    type="button"
                    onClick={() => patchContent((c) => ({ ...c, hero: { ...c.hero, youtubeUrl: "" } }))}
                    className="shrink-0 rounded-full border border-brand-border px-3 text-[10px] font-label-md uppercase tracking-[0.12em] hover:bg-brand-cream"
                  >
                    Hapus
                  </button>
                )}
              </div>
              {content.hero.youtubeUrl && !youtubeVideoId(content.hero.youtubeUrl) && (
                <p className="mt-1 text-[11px] text-red-700">Link YouTube tidak valid. Gunakan link watch, youtu.be, shorts, atau embed.</p>
              )}
              {youtubeVideoId(content.hero.youtubeUrl) && (
                <p className="mt-1 text-[11px] text-emerald-700">Video diputar otomatis tanpa suara, tanpa kontrol dan subtitle.</p>
              )}
              <p className="mt-1 text-[11px] text-brand-slate">Kosongkan untuk memakai gambar hero saja. Gambar tetap dipakai sebagai poster sebelum video dimuat.</p>
            </label>
          </section>
  )
}
