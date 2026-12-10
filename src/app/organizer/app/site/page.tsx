"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import ImageField from "@/components/organizer/ImageField"
import { WO_THEME_IDS, WO_THEMES, normalizeHexColor, youtubeVideoId, type WoThemeId, type WoSiteContent } from "@/lib/woThemes"
import { organizerSiteHref, organizerSiteLabel } from "@/lib/organizerUrl"

type Org = {
  id: string
  slug: string
  name: string
  tagline: string | null
  description: string | null
  logo_url: string | null
  primary_color: string
  accent_color: string
  city: string | null
  service_area: string | null
  whatsapp: string | null
  phone: string | null
  email: string | null
  instagram: string | null
  tiktok: string | null
  status: string
}
type Site = { id: string; theme_id: WoThemeId; status: string; content: WoSiteContent; published_at: string | null }

const SECTION_LABELS: { id: keyof WoSiteContent | string; label: string }[] = [
  { id: "hero", label: "Hero" },
  { id: "about", label: "Tentang" },
  { id: "services", label: "Layanan" },
  { id: "packages", label: "Paket" },
  { id: "portfolio", label: "Portfolio" },
  { id: "process", label: "Proses" },
  { id: "testimonials", label: "Testimoni" },
  { id: "faq", label: "FAQ" },
  { id: "contact", label: "Kontak" },
]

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
    setContent(data.site?.content || null)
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

          <section className={`border border-brand-border bg-white p-5 space-y-3 ${mobileSection === "identitas" ? "block" : "hidden"}`}>
            <h2 className="font-headline-sm text-xl">Identitas & kontak</h2>
            <div className="grid gap-3 md:grid-cols-2">
              <label className="block md:col-span-2">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Nama organizer</span>
                <input value={org.name} onChange={(e) => setOrg({ ...org, name: e.target.value })} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm" />
              </label>
              <label className="block md:col-span-2">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Tagline</span>
                <input value={org.tagline || ""} onChange={(e) => setOrg({ ...org, tagline: e.target.value })} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm" />
              </label>
              <label className="block">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Kota</span>
                <input value={org.city || ""} onChange={(e) => setOrg({ ...org, city: e.target.value })} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm" />
              </label>
              <label className="block">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Area layanan</span>
                <input value={org.service_area || ""} onChange={(e) => setOrg({ ...org, service_area: e.target.value })} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm" />
              </label>
              <label className="block">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">WhatsApp</span>
                <input value={org.whatsapp || ""} onChange={(e) => setOrg({ ...org, whatsapp: e.target.value })} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm" />
              </label>
              <label className="block">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Email</span>
                <input value={org.email || ""} onChange={(e) => setOrg({ ...org, email: e.target.value })} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm" />
              </label>
              <label className="block">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Instagram</span>
                <input value={org.instagram || ""} onChange={(e) => setOrg({ ...org, instagram: e.target.value })} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm" placeholder="@username" />
              </label>
              <label className="block">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">TikTok</span>
                <input value={org.tiktok || ""} onChange={(e) => setOrg({ ...org, tiktok: e.target.value })} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm" placeholder="@username" />
              </label>
              <ImageField
                label="Logo organizer"
                value={org.logo_url || ""}
                onChange={(url) => setOrg({ ...org, logo_url: url })}
                hint="JPG/PNG/WebP, maks 2MB"
                compact
              />
              <label className="block">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Warna utama</span>
                <input type="color" value={org.primary_color} onChange={(e) => setOrg({ ...org, primary_color: e.target.value })} className="mt-1 h-10 w-20 border border-brand-border bg-white p-1" />
              </label>
              <label className="block">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Warna aksen</span>
                <input type="color" value={org.accent_color} onChange={(e) => setOrg({ ...org, accent_color: e.target.value })} className="mt-1 h-10 w-20 border border-brand-border bg-white p-1" />
              </label>
            </div>
          </section>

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
          </section>

          <section className={`border border-brand-border bg-white p-5 space-y-3 ${mobileSection === "layanan" ? "block" : "hidden"}`}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-headline-sm text-xl">Layanan</h2>
              <button type="button" onClick={addService} className="inline-flex items-center gap-1 border border-brand-border px-2.5 py-1.5 text-[10px] font-label-md uppercase tracking-widest hover:bg-brand-cream">
                <span className="material-symbols-outlined text-[14px]">add</span> Tambah
              </button>
            </div>
            {content.services.items.map((item, idx) => (
              <div key={idx} className="grid gap-2 md:grid-cols-[1fr_1.6fr_auto] border border-brand-border p-2 items-start">
                <input value={item.title} onChange={(e) => patchContent((c) => { const items = [...c.services.items]; items[idx] = { ...items[idx], title: e.target.value }; return { ...c, services: { ...c.services, items } } })} className="border border-brand-border px-2 py-1.5 text-xs" placeholder="Nama layanan" />
                <input value={item.description} onChange={(e) => patchContent((c) => { const items = [...c.services.items]; items[idx] = { ...items[idx], description: e.target.value }; return { ...c, services: { ...c.services, items } } })} className="border border-brand-border px-2 py-1.5 text-xs" placeholder="Deskripsi" />
                <button type="button" onClick={() => removeService(idx)} className="w-8 h-8 border border-brand-border flex items-center justify-center text-red-700 hover:bg-red-50" aria-label="Hapus layanan">
                  <span className="material-symbols-outlined text-[16px]">delete</span>
                </button>
              </div>
            ))}
            <p className="text-[11px] text-brand-slate">Tidak ada batas 4. Tambah/remove sesuai layanan yang Anda tawarkan.</p>
          </section>

          <section className={`border border-brand-border bg-white p-5 space-y-3 ${mobileSection === "proses" ? "block" : "hidden"}`}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-headline-sm text-xl">Proses</h2>
              <button type="button" onClick={addProcess} className="inline-flex items-center gap-1 border border-brand-border px-2.5 py-1.5 text-[10px] font-label-md uppercase tracking-widest hover:bg-brand-cream">
                <span className="material-symbols-outlined text-[14px]">add</span> Tambah
              </button>
            </div>
            <input value={content.process.heading} onChange={(e) => patchContent((c) => ({ ...c, process: { ...c.process, heading: e.target.value } }))} className="w-full border border-brand-border px-3 py-2 text-sm" placeholder="Judul section" />
            <input value={content.process.intro} onChange={(e) => patchContent((c) => ({ ...c, process: { ...c.process, intro: e.target.value } }))} className="w-full border border-brand-border px-3 py-2 text-sm" placeholder="Intro singkat" />
            {content.process.steps.map((step, idx) => (
              <div key={idx} className="grid gap-2 md:grid-cols-[1fr_1.7fr_auto] border border-brand-border p-2 items-start">
                <input value={step.title} onChange={(e) => patchContent((c) => { const steps = [...c.process.steps]; steps[idx] = { ...steps[idx], title: e.target.value }; return { ...c, process: { ...c.process, steps } } })} className="border border-brand-border px-2 py-1.5 text-xs" placeholder="Tahap" />
                <input value={step.description} onChange={(e) => patchContent((c) => { const steps = [...c.process.steps]; steps[idx] = { ...steps[idx], description: e.target.value }; return { ...c, process: { ...c.process, steps } } })} className="border border-brand-border px-2 py-1.5 text-xs" placeholder="Deskripsi tahap" />
                <button type="button" onClick={() => removeProcess(idx)} className="w-8 h-8 border border-brand-border flex items-center justify-center text-red-700 hover:bg-red-50" aria-label="Hapus tahap">
                  <span className="material-symbols-outlined text-[16px]">delete</span>
                </button>
              </div>
            ))}
          </section>

          <section className={`border border-brand-border bg-white p-5 space-y-3 ${mobileSection === "testimoni" ? "block" : "hidden"}`}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-headline-sm text-xl">Testimoni</h2>
              <button type="button" onClick={addTestimonial} className="inline-flex items-center gap-1 border border-brand-border px-2.5 py-1.5 text-[10px] font-label-md uppercase tracking-widest hover:bg-brand-cream">
                <span className="material-symbols-outlined text-[14px]">add</span> Tambah
              </button>
            </div>
            <input value={content.testimonials.heading} onChange={(e) => patchContent((c) => ({ ...c, testimonials: { ...c.testimonials, heading: e.target.value } }))} className="w-full border border-brand-border px-3 py-2 text-sm" placeholder="Judul section" />
            {content.testimonials.items.map((item, idx) => (
              <div key={idx} className="grid gap-2 md:grid-cols-[2fr_1fr_1fr_auto] border border-brand-border p-2 items-start">
                <textarea value={item.quote} onChange={(e) => patchContent((c) => { const items = [...c.testimonials.items]; items[idx] = { ...items[idx], quote: e.target.value }; return { ...c, testimonials: { ...c.testimonials, items } } })} rows={2} className="border border-brand-border px-2 py-1.5 text-xs" placeholder="Kutipan klien" />
                <input value={item.author} onChange={(e) => patchContent((c) => { const items = [...c.testimonials.items]; items[idx] = { ...items[idx], author: e.target.value }; return { ...c, testimonials: { ...c.testimonials, items } } })} className="border border-brand-border px-2 py-1.5 text-xs" placeholder="Nama / pasangan" />
                <input value={item.event} onChange={(e) => patchContent((c) => { const items = [...c.testimonials.items]; items[idx] = { ...items[idx], event: e.target.value }; return { ...c, testimonials: { ...c.testimonials, items } } })} className="border border-brand-border px-2 py-1.5 text-xs" placeholder="Kota / tahun" />
                <button type="button" onClick={() => removeTestimonial(idx)} className="w-8 h-8 border border-brand-border flex items-center justify-center text-red-700 hover:bg-red-50" aria-label="Hapus testimoni">
                  <span className="material-symbols-outlined text-[16px]">delete</span>
                </button>
              </div>
            ))}
          </section>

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
        </div>

        <div className="space-y-6">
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

          <section className={`border border-brand-border bg-white p-5 space-y-3 ${mobileSection === "tampilan" ? "block" : "hidden"}`}>
            <div>
              <h2 className="font-headline-sm text-xl">Latar section</h2>
              <p className="mt-1 text-[11px] text-brand-slate">
                Khusus tema Canvas. Tanpa gambar sendiri, latar memakai foto portfolio. Isi dua ukuran agar tidak ter-zoom.
              </p>
            </div>
            {([
              ["services", "Layanan"],
              ["process", "Cara kami bekerja"],
              ["testimonials", "Klien"],
              ["packages", "Paket"],
            ] as const).map(([key, label]) => (
              <div key={key} className="border border-brand-border p-3 space-y-2">
                <p className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">{label}</p>
                <div className="grid gap-2 md:grid-cols-2">
                  <ImageField
                    label="Desktop"
                    value={content.backgrounds[key].imageUrl}
                    onChange={(url) => patchContent((c) => ({ ...c, backgrounds: { ...c.backgrounds, [key]: { ...c.backgrounds[key], imageUrl: url } } }))}
                    hint="Landscape, 1920x1080"
                    compact
                  />
                  <ImageField
                    label="Mobile"
                    value={content.backgrounds[key].mobileImageUrl}
                    onChange={(url) => patchContent((c) => ({ ...c, backgrounds: { ...c.backgrounds, [key]: { ...c.backgrounds[key], mobileImageUrl: url } } }))}
                    hint="Vertikal, 1080x1350"
                    compact
                  />
                </div>
              </div>
            ))}
          </section>

          <section className={`border border-brand-border bg-white p-5 ${mobileSection === "tampilan" ? "block" : "hidden"}`}>
            <h2 className="font-headline-sm text-xl mb-2">Preview</h2>
            <img src={WO_THEMES[theme].previewImage} alt="" className="w-full aspect-[4/3] object-cover" />
            <p className="mt-2 text-[11px] text-brand-slate">{WO_THEMES[theme].description}</p>
            <a href={organizerSiteHref(org.slug)} target="_blank" rel="noreferrer" className="mt-3 hidden md:block text-center border border-brand-border px-3 py-2 text-[10px] font-label-md uppercase tracking-widest hover:bg-brand-cream">Buka website</a>
          </section>
        </div>
      </div>
    </div>
  )
}
