"use client"

import ImageField from "@/components/organizer/ImageField"
import { WO_THEMES, WO_THEME_IDS, type WoThemeId, type WoSiteContent } from "@/lib/woThemes"
import { organizerSiteHref } from "@/lib/organizerUrl"
import type { SiteEditorContext } from "./types"

export default function PackagesSection({ ctx }: { ctx: SiteEditorContext }) {
  const { content, mobileSection, patchContent, org, setOrg, theme, changeTheme, setBackground, packages, backgroundFields, addStat, removeStat, addService, removeService, addPortfolio, removePortfolio, addProcess, removeProcess, addTestimonial, removeTestimonial, addFaq, removeFaq, toggleSection } = ctx
  return (
          <section className={`border border-brand-border bg-white p-5 space-y-3 ${mobileSection === "paket" ? "block" : "hidden"}`}>
            <h2 className="font-headline-sm text-xl">Paket</h2>
            <input
              value={content.packages.heading}
              onChange={(e) => patchContent((c) => ({ ...c, packages: { ...c.packages, heading: e.target.value } }))}
              className="w-full border border-brand-border px-3 py-2 text-sm"
              placeholder="Judul section"
            />
            <input
              value={content.packages.intro}
              onChange={(e) => patchContent((c) => ({ ...c, packages: { ...c.packages, intro: e.target.value } }))}
              className="w-full border border-brand-border px-3 py-2 text-sm"
              placeholder="Intro singkat"
            />
            <input
              value={content.packages.note}
              onChange={(e) => patchContent((c) => ({ ...c, packages: { ...c.packages, note: e.target.value } }))}
              className="w-full border border-brand-border px-3 py-2 text-sm"
              placeholder="Catatan di bawah paket (opsional)"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Paket per baris di ponsel</span>
                <select
                  value={content.packages.columnsMobile}
                  onChange={(e) => patchContent((c) => ({ ...c, packages: { ...c.packages, columnsMobile: Number(e.target.value) } }))}
                  className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm"
                >
                  <option value={1}>1 paket</option>
                  <option value={2}>2 paket</option>
                </select>
              </label>
              <label className="block">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Paket per baris di desktop</span>
                <select
                  value={content.packages.columnsDesktop}
                  onChange={(e) => patchContent((c) => ({ ...c, packages: { ...c.packages, columnsDesktop: Number(e.target.value) } }))}
                  className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm"
                >
                  <option value={1}>1 paket</option>
                  <option value={2}>2 paket</option>
                  <option value={3}>3 paket</option>
                  <option value={4}>4 paket</option>
                </select>
              </label>
            </div>
            <p className="text-[11px] text-brand-slate">
              Kartu paket diambil dari menu Paket. Atur berapa kartu tampil dalam satu baris di ponsel dan desktop.
            </p>
            {backgroundFields("packages", "Paket")}
          </section>
  )
}
