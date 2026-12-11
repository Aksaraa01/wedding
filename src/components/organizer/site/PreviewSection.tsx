"use client"

import ImageField from "@/components/organizer/ImageField"
import { WO_THEMES, WO_THEME_IDS, type WoThemeId, type WoSiteContent } from "@/lib/woThemes"
import { organizerSiteHref } from "@/lib/organizerUrl"
import type { SiteEditorContext } from "./types"

export default function PreviewSection({ ctx }: { ctx: SiteEditorContext }) {
  const { content, mobileSection, patchContent, org, setOrg, theme, changeTheme, setBackground, packages, backgroundFields, addStat, removeStat, addService, removeService, addPortfolio, removePortfolio, addProcess, removeProcess, addTestimonial, removeTestimonial, addFaq, removeFaq, toggleSection } = ctx
  return (
          <section className={`border border-brand-border bg-white p-5 ${mobileSection === "tampilan" ? "block" : "hidden"}`}>
            <h2 className="font-headline-sm text-xl mb-2">Preview</h2>
            <img src={WO_THEMES[theme].previewImage} alt="" className="w-full aspect-[4/3] object-cover" />
            <p className="mt-2 text-[11px] text-brand-slate">{WO_THEMES[theme].description}</p>
            <a href={organizerSiteHref(org.slug)} target="_blank" rel="noreferrer" className="mt-3 hidden md:block text-center border border-brand-border px-3 py-2 text-[10px] font-label-md uppercase tracking-widest hover:bg-brand-cream">Buka website</a>
          </section>
  )
}
