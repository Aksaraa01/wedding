"use client"

import ImageField from "@/components/organizer/ImageField"
import { WO_THEMES, WO_THEME_IDS, type WoThemeId, type WoSiteContent } from "@/lib/woThemes"
import { organizerSiteHref } from "@/lib/organizerUrl"
import { SECTION_LABELS, type SiteEditorContext } from "./types"

export default function VisibilitySection({ ctx }: { ctx: SiteEditorContext }) {
  const { content, mobileSection, patchContent, org, setOrg, theme, changeTheme, setBackground, packages, backgroundFields, addStat, removeStat, addService, removeService, addPortfolio, removePortfolio, addProcess, removeProcess, addTestimonial, removeTestimonial, addFaq, removeFaq, toggleSection } = ctx
  return (
          <section className={`border border-brand-border bg-white p-5 ${mobileSection === "tampilan" ? "block" : "hidden"}`}>
            <h2 className="font-headline-sm text-xl mb-3">Section tampil</h2>
            <div className="space-y-2">
              {SECTION_LABELS.map((s) => {
                const hidden = content.hiddenSections.includes(s.id as never)
                return (
                  <label key={s.id} className="flex items-center justify-between gap-2 border border-brand-border px-3 py-2 text-sm">
                    <span>{s.label}</span>
                    <input type="checkbox" checked={!hidden} onChange={() => toggleSection(s.id)} className="rounded border-brand-border" />
                  </label>
                )
              })}
            </div>
            <p className="mt-3 text-[11px] text-brand-slate">Urutan section mengikuti tema. Ganti tema untuk melihat komposisi berbeda.</p>
          </section>
  )
}
