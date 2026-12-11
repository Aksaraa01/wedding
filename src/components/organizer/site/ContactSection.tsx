"use client"

import ImageField from "@/components/organizer/ImageField"
import { WO_THEMES, WO_THEME_IDS, type WoThemeId, type WoSiteContent } from "@/lib/woThemes"
import { organizerSiteHref } from "@/lib/organizerUrl"
import type { SiteEditorContext } from "./types"

export default function ContactSection({ ctx }: { ctx: SiteEditorContext }) {
  const { content, mobileSection, patchContent, org, setOrg, theme, changeTheme, setBackground, packages, backgroundFields, addStat, removeStat, addService, removeService, addPortfolio, removePortfolio, addProcess, removeProcess, addTestimonial, removeTestimonial, addFaq, removeFaq, toggleSection } = ctx
  return (
          <section className={`border border-brand-border bg-white p-5 space-y-3 ${mobileSection === "kontak" ? "block" : "hidden"}`}>
            <h2 className="font-headline-sm text-xl">Kontak</h2>
            <input value={content.contact.heading} onChange={(e) => patchContent((c) => ({ ...c, contact: { ...c.contact, heading: e.target.value } }))} className="w-full border border-brand-border bg-white px-3 py-2 text-sm" />
            <div className="grid gap-3 md:grid-cols-2">
              <input value={content.contact.whatsapp} onChange={(e) => patchContent((c) => ({ ...c, contact: { ...c.contact, whatsapp: e.target.value } }))} className="border border-brand-border px-3 py-2 text-sm" placeholder="WhatsApp" />
              <input value={content.contact.email} onChange={(e) => patchContent((c) => ({ ...c, contact: { ...c.contact, email: e.target.value } }))} className="border border-brand-border px-3 py-2 text-sm" placeholder="Email" />
              <input value={content.contact.address} onChange={(e) => patchContent((c) => ({ ...c, contact: { ...c.contact, address: e.target.value } }))} className="border border-brand-border px-3 py-2 text-sm" placeholder="Alamat / area" />
              <input value={content.contact.instagram} onChange={(e) => patchContent((c) => ({ ...c, contact: { ...c.contact, instagram: e.target.value } }))} className="border border-brand-border px-3 py-2 text-sm" placeholder="Instagram (@username)" />
              <input value={content.contact.tiktok} onChange={(e) => patchContent((c) => ({ ...c, contact: { ...c.contact, tiktok: e.target.value } }))} className="border border-brand-border px-3 py-2 text-sm" placeholder="TikTok (@username)" />
            </div>
          </section>
  )
}
