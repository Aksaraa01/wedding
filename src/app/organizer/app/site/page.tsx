"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import ImageField from "@/components/organizer/ImageField"
import { WO_THEME_IDS, WO_THEMES, normalizeHexColor, youtubeVideoId, type WoThemeId, type WoSiteContent } from "@/lib/woThemes"
import { organizerSiteHref, organizerSiteLabel } from "@/lib/organizerUrl"
import type { Org, Site, SiteEditorContext } from "@/components/organizer/site/types"
import ThemeSection from "@/components/organizer/site/ThemeSection"
import IdentitySection from "@/components/organizer/site/IdentitySection"
import HeroSection from "@/components/organizer/site/HeroSection"
import AboutSection from "@/components/organizer/site/AboutSection"
import PortfolioSection from "@/components/organizer/site/PortfolioSection"
import PackagesSection from "@/components/organizer/site/PackagesSection"
import ServicesSection from "@/components/organizer/site/ServicesSection"
import ProcessSection from "@/components/organizer/site/ProcessSection"
import TestimonialsSection from "@/components/organizer/site/TestimonialsSection"
import FaqSection from "@/components/organizer/site/FaqSection"
import ContactSection from "@/components/organizer/site/ContactSection"
import OrderFormSection from "@/components/organizer/site/OrderFormSection"
import { resolveOrderFormFields } from "@/lib/orderFormConfig"
import VisibilitySection from "@/components/organizer/site/VisibilitySection"
import PreviewSection from "@/components/organizer/site/PreviewSection"

export default function OrganizerSitePage() {
  const [org, setOrg] = useState<Org | null>(null)
  const [site, setSite] = useState<Site | null>(null)
  const [theme, setTheme] = useState<WoThemeId>("editorial")
  const [content, setContent] = useState<WoSiteContent | null>(null)
  const [packages, setPackages] = useState<{ id: string; name: string }[]>([])
  const [mobileSection, setMobileSection] = useState("tema")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState("")

  async function load() {
    const [res, pkgRes] = await Promise.all([
      fetch("/api/organizer/site", { cache: "no-store" }),
      fetch("/api/organizer/packages", { cache: "no-store" }),
    ])
    const data = await res.json()
    const pkgData = await pkgRes.json().catch(() => ({}))
    if (!res.ok) {
      setMessage(data.error || "Gagal memuat website")
      setLoading(false)
      return
    }
    setOrg(data.organization)
    setSite(data.site)
    setTheme(data.site?.theme_id || "editorial")
    const nextContent = data.site?.content || null
    if (nextContent) {
      nextContent.orderForm = {
        fields: resolveOrderFormFields(data.organization?.vertical, nextContent.orderForm?.fields),
      }
    }
    setContent(nextContent)
    setPackages((pkgData.packages || []).filter((p: { is_active?: boolean }) => p.is_active !== false).map((p: { id: string; name: string }) => ({ id: p.id, name: p.name })))
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  function patchContent(updater: (c: WoSiteContent) => WoSiteContent) {
    setContent((c) => (c ? updater(c) : c))
  }

  function toggleSection(id: string) {
    patchContent((c) => ({
      ...c,
      hiddenSections: c.hiddenSections.includes(id as never)
        ? c.hiddenSections.filter((s) => s !== id)
        : [...c.hiddenSections, id as never],
    }))
  }

  function changeTheme(id: WoThemeId) {
    setTheme(id)
    patchContent((c) => ({ ...c, sectionOrder: [...WO_THEMES[id].defaultOrder] }))
  }

  function setBackground(value: string) {
    const hex = normalizeHexColor(value)
    patchContent((c) => ({ ...c, appearance: { ...c.appearance, background: hex } }))
  }

  const removeAt = <T,>(items: T[], index: number): T[] => items.filter((_, i) => i !== index)

  function addStat() {
    patchContent((c) => ({ ...c, about: { ...c.about, stats: [...c.about.stats, { value: "100+", label: "Acara terselenggara" }] } }))
  }
  function removeStat(index: number) {
    patchContent((c) => ({ ...c, about: { ...c.about, stats: removeAt(c.about.stats, index) } }))
  }
  function addService() {
    patchContent((c) => ({ ...c, services: { ...c.services, items: [...c.services.items, { title: "Layanan baru", description: "" }] } }))
  }
  function removeService(index: number) {
    patchContent((c) => ({ ...c, services: { ...c.services, items: removeAt(c.services.items, index) } }))
  }
  function addPortfolio() {
    patchContent((c) => ({ ...c, portfolio: { ...c.portfolio, items: [...c.portfolio.items, { title: "Wedding baru", venue: "Venue", imageUrl: "", videoUrl: "" }] } }))
  }
  function removePortfolio(index: number) {
    patchContent((c) => ({ ...c, portfolio: { ...c.portfolio, items: removeAt(c.portfolio.items, index) } }))
  }
  function addProcess() {
    patchContent((c) => ({ ...c, process: { ...c.process, steps: [...c.process.steps, { title: "Tahap baru", description: "" }] } }))
  }
  function removeProcess(index: number) {
    patchContent((c) => ({ ...c, process: { ...c.process, steps: removeAt(c.process.steps, index) } }))
  }
  function addTestimonial() {
    patchContent((c) => ({ ...c, testimonials: { ...c.testimonials, items: [...c.testimonials.items, { quote: "", author: "", event: "" }] } }))
  }
  function removeTestimonial(index: number) {
    patchContent((c) => ({ ...c, testimonials: { ...c.testimonials, items: removeAt(c.testimonials.items, index) } }))
  }
  function addFaq() {
    patchContent((c) => ({ ...c, faq: { ...c.faq, items: [...c.faq.items, { question: "", answer: "" }] } }))
  }
  function removeFaq(index: number) {
    patchContent((c) => ({ ...c, faq: { ...c.faq, items: removeAt(c.faq.items, index) } }))
  }

  async function save(publish?: boolean) {
    if (!org || !content) return
    setSaving(true)
    setMessage("")
    try {
      const res = await fetch("/api/organizer/site", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          theme_id: theme,
          content,
          publish,
          name: org.name,
          tagline: org.tagline,
          description: org.description,
          logo_url: org.logo_url,
          primary_color: org.primary_color,
          accent_color: org.accent_color,
          city: org.city,
          service_area: org.service_area,
          whatsapp: org.whatsapp,
          phone: org.phone,
          email: org.email,
          instagram: org.instagram,
          tiktok: org.tiktok,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan")
      setSite(data.site)
      setOrg(data.organization)
      setMessage(publish ? "Website dipublikasikan." : "Perubahan tersimpan.")
    } catch (e) {
      setMessage((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <p className="text-sm text-brand-slate">Memuat website…</p>
  if (!org || !site || !content) return <div className="border border-red-200 bg-red-50 p-5 text-sm text-red-700">{message || "Website belum siap."}</div>

  const published = site.status === "published"

  const backgroundFields = (key: "services" | "process" | "testimonials" | "packages", label: string) => (
    <div className="border border-brand-border p-3 space-y-2">
      <p className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">{label} · latar section Canvas</p>
      <div className="grid gap-2 md:grid-cols-2">
        <ImageField
          label="Latar desktop"
          value={content.backgrounds[key].imageUrl}
          onChange={(url) => patchContent((c) => ({ ...c, backgrounds: { ...c.backgrounds, [key]: { ...c.backgrounds[key], imageUrl: url } } }))}
          hint="Landscape, 1920x1080"
          compact
        />
        <ImageField
          label="Latar mobile"
          value={content.backgrounds[key].mobileImageUrl}
          onChange={(url) => patchContent((c) => ({ ...c, backgrounds: { ...c.backgrounds, [key]: { ...c.backgrounds[key], mobileImageUrl: url } } }))}
          hint="Vertikal, 1080x1350"
          compact
        />
      </div>
    </div>
  )

  const ctx: SiteEditorContext = {
    content,
    mobileSection,
    patchContent,
    org,
    setOrg,
    theme,
    changeTheme,
    setBackground,
    packages,
    backgroundFields,
    addStat,
    removeStat,
    addService,
    removeService,
    addPortfolio,
    removePortfolio,
    addProcess,
    removeProcess,
    addTestimonial,
    removeTestimonial,
    addFaq,
    removeFaq,
    toggleSection,
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-label-md text-[10px] uppercase tracking-[0.2em] text-brand-terracotta mb-2">Website</p>
          <h1 className="font-headline-md text-3xl">Website organizer</h1>
          <p className="mt-2 text-sm text-brand-slate">
            Status: <span className={published ? "text-emerald-700" : "text-amber-700"}>{published ? "Published" : "Draft"}</span> · {organizerSiteLabel(org.slug)}
            {!published && <span className="block text-[11px] text-amber-700 mt-1">Draft tidak bisa diakses publik. Klik “Publish website” agar {organizerSiteLabel(org.slug)} aktif.</span>}
          </p>
        </div>
      </div>

      <div className="sticky top-16 z-20 -mx-4 px-4 py-2 bg-brand-cream/95 backdrop-blur border-y border-brand-border lg:static lg:mx-0 lg:px-0 lg:py-0 lg:border-0 lg:bg-transparent lg:backdrop-blur-none">
        <div className="action-grid">
          <a href={organizerSiteHref(org.slug)} target="_blank" rel="noreferrer" className="action-wide inline-flex items-center justify-center gap-1 border border-brand-border bg-white px-4 py-2.5 text-[10px] font-label-md uppercase tracking-[0.14em] hover:bg-brand-cream">
            <span className="material-symbols-outlined text-[15px]">open_in_new</span> Lihat website
          </a>
          <button onClick={() => save()} disabled={saving} className="border border-brand-border bg-white px-4 py-2.5 text-[10px] font-label-md uppercase tracking-[0.14em] hover:bg-brand-cream disabled:opacity-50">Simpan</button>
          <button onClick={() => save(!published)} disabled={saving} className="bg-brand-charcoal text-brand-cream px-4 py-2.5 text-[10px] font-label-md uppercase tracking-[0.14em] disabled:opacity-50">
            {published ? "Jadikan draft" : "Publish website"}
          </button>
        </div>
      </div>

      <div className="sticky top-16 z-20 -mx-4 overflow-x-auto bg-brand-cream/95 px-4 py-2 backdrop-blur no-scrollbar lg:mx-0 lg:rounded-xl lg:border lg:border-brand-border">
        <div className="flex gap-1.5">
          {[
            ["tema", "Tema"],
            ["identitas", "Identitas"],
            ["hero", "Hero"],
            ["tentang", "Tentang"],
            ["portfolio", "Portfolio"],
            ["paket", "Paket"],
            ["layanan", "Layanan"],
            ["proses", "Proses"],
            ["testimoni", "Testimoni"],
            ["faq", "FAQ"],
            ["kontak", "Kontak"],
            ["form", "Form Order"],
            ["tampilan", "Tampilan"],
          ].map(([key, label]) => (
            <button
              key={key}
              onClick={() => setMobileSection(key)}
              className={`shrink-0 px-3 py-2 text-[10px] font-label-md uppercase tracking-widest border ${mobileSection === key ? "bg-brand-terracotta text-white border-brand-terracotta" : "border-brand-border bg-white"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {message && <p className="text-sm border border-brand-border bg-white px-3 py-2">{message}</p>}

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
          <ThemeSection ctx={ctx} />

          <IdentitySection ctx={ctx} />

          <HeroSection ctx={ctx} />

          <AboutSection ctx={ctx} />

          <PortfolioSection ctx={ctx} />

          <PackagesSection ctx={ctx} />

          <ServicesSection ctx={ctx} />

          <ProcessSection ctx={ctx} />

          <TestimonialsSection ctx={ctx} />

          <FaqSection ctx={ctx} />

          <ContactSection ctx={ctx} />

          <OrderFormSection ctx={ctx} />
        </div>

        <div className="space-y-6">
          <VisibilitySection ctx={ctx} />



          <PreviewSection ctx={ctx} />
        </div>
      </div>
    </div>
  )
}
