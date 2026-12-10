import type { CSSProperties } from "react"
import { normalizeWoSiteContent, socialHandle, visibleSections, woContrast, youtubeVideoId, type WoThemeId, type WoSiteSectionId } from "@/lib/woThemes"
import WoCanvasSite from "@/components/wo-site/WoCanvasSite"
import WoHeroVideo from "@/components/wo-site/WoHeroVideo"
import WoLeadForm from "@/components/wo-site/WoLeadForm"
import WoPackageButton from "@/components/wo-site/WoPackageButton"
import SafeImage from "@/components/wo-site/SafeImage"
import WoPortfolioVideo from "@/components/wo-site/WoPortfolioVideo"
import { groupPackages } from "@/lib/packageGroups"
import WoMobileTabs, { type WoMobileTab } from "@/components/wo-site/WoMobileTabs"
import WoTestimonials from "@/components/wo-site/WoTestimonials"
import type { WoAttachment } from "@/lib/attachments"

const MOBILE_TAB_META: Record<string, { label: string; icon: string }> = {
  about: { label: "Tentang", icon: "info" },
  services: { label: "Layanan", icon: "grid_view" },
  packages: { label: "Paket", icon: "local_offer" },
  portfolio: { label: "Portfolio", icon: "photo_library" },
  contact: { label: "Kontak", icon: "call" },
}

type Org = {
  slug: string
  name: string
  vertical?: string | null
  tagline: string | null
  description: string | null
  logo_url: string | null
  primary_color: string
  accent_color: string
  city: string | null
  service_area: string | null
  whatsapp: string | null
  email: string | null
  instagram: string | null
  tiktok: string | null
}
type Site = { theme_id: WoThemeId; content: unknown }
type Pkg = { id: string; name: string; group_name: string | null; description: string | null; price: number; inclusions: string[]; cover_url: string | null; media: WoAttachment[]; is_featured: boolean }

function waHref(phone: string | null | undefined, text: string): string {
  const digits = String(phone || "").replace(/\D/g, "")
  if (!digits) return "#contact"
  const intl = digits.startsWith("62") ? digits : digits.replace(/^0/, "62")
  return `https://wa.me/${intl}?text=${encodeURIComponent(text)}`
}

function rupiah(n: number): string {
  return `Rp${Math.round(Number(n) || 0).toLocaleString("id-ID")}`
}

function SectionTitle({ kicker, title, intro, center, accent }: { kicker?: string; title: string; intro?: string; center?: boolean; accent: string }) {
  return (
    <div className={center ? "text-center max-w-2xl mx-auto" : "max-w-2xl"}>
      {kicker && <p className="text-[10px] font-label-md uppercase tracking-[0.24em] mb-3" style={{ color: accent }}>{kicker}</p>}
      <h2 className="font-headline-md text-3xl md:text-[40px] leading-tight">{title}</h2>
      {intro && <p className="mt-3 text-sm md:text-base leading-7 opacity-70">{intro}</p>}
    </div>
  )
}

export default function WoSite({ org, site, packages }: { org: Org; site: Site; packages: Pkg[] }) {
  const content = normalizeWoSiteContent(site.content, org)
  const theme = site.theme_id
  const accent = org.accent_color || "#B89058"
  const primary = org.primary_color || "#8D4D39"
  const sections = visibleSections(content)
  const tokens = woContrast(content, theme)
  const bg = tokens.background
  const fg = tokens.foreground
  const heroVideoId = youtubeVideoId(content.hero.youtubeUrl)
  const instagramHandle = socialHandle(content.contact.instagram || org.instagram)
  const tiktokHandle = socialHandle(content.contact.tiktok || org.tiktok)
  const wa = (text: string) => waHref(org.whatsapp, text)
  const mobileTabs: WoMobileTab[] = sections
    .filter((id) => MOBILE_TAB_META[id] && (id !== "packages" || packages.length > 0))
    .slice(0, 5)
    .map((id) => ({ id, ...MOBILE_TAB_META[id] }))
  const styleVars = {
    "--wo-primary": primary,
    "--wo-accent": accent,
    "--wo-bg": bg,
    "--wo-fg": fg,
    "--wo-surface": tokens.surface,
    "--wo-surface-strong": tokens.surfaceStrong,
    "--wo-line": tokens.line,
  } as CSSProperties

  if (theme === "canvas") {
    return (
      <WoCanvasSite
        org={org}
        packages={packages}
        content={content}
        sections={sections}
        mobileTabs={mobileTabs}
        primary={primary}
        accent={accent}
        tokens={tokens}
        heroVideoId={heroVideoId}
        instagramHandle={instagramHandle}
        tiktokHandle={tiktokHandle}
      />
    )
  }

  const shell = "wo-site"

  function renderSection(id: WoSiteSectionId) {
    switch (id) {
      case "hero":
        return theme === "editorial" ? (
          <section key={id} className="relative min-h-[72vh] md:min-h-[78vh] flex items-end overflow-hidden">
            <WoHeroVideo videoId={heroVideoId} poster={content.hero.imageUrl} posterMobile={content.hero.mobileImageUrl || undefined} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/10" />
            <div className="relative z-10 w-full max-w-6xl mx-auto px-5 md:px-8 pb-12 md:pb-20 text-white">
              <p className="text-[9px] sm:text-[10px] font-label-md uppercase tracking-[0.24em] sm:tracking-[0.28em] text-white/80 mb-3 sm:mb-4">{content.hero.eyebrow}</p>
              <h1 className="font-display-lg text-[34px] sm:text-[42px] md:text-[68px] leading-[1.04] md:leading-[1.02] max-w-4xl">{content.hero.headline}</h1>
              <p className="mt-4 sm:mt-5 max-w-xl text-[13px] sm:text-sm md:text-base leading-6 sm:leading-7 text-white/85 whitespace-pre-line">{content.hero.subheadline}</p>
              <div className="cta-stack mt-6 sm:mt-7">
                <a href="#contact" className="bg-white text-black px-6 py-3 text-[11px] font-label-md uppercase tracking-[0.16em]">{content.hero.ctaLabel}</a>
                <a href="#portfolio" className="border border-white/50 px-6 py-3 text-[11px] font-label-md uppercase tracking-[0.16em] text-white">Lihat portfolio</a>
              </div>
            </div>
          </section>
        ) : theme === "garden" ? (
          <section key={id} className="px-5 md:px-8 py-14 md:py-24">
            <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-10 md:gap-16 items-center">
              <div>
                <p className="text-[10px] font-label-md uppercase tracking-[0.24em] mb-4" style={{ color: accent }}>{content.hero.eyebrow}</p>
                <h1 className="font-headline-md text-[32px] sm:text-[40px] md:text-[56px] leading-[1.05]">
                  {content.hero.headline.split(",")[0]}
                  {content.hero.headline.includes(",") ? "," : ""}
                  {content.hero.headline.includes(",") && <span className="block italic" style={{ color: primary }}>{content.hero.headline.split(",").slice(1).join(",").trim()}</span>}
                </h1>
                <p className="mt-4 sm:mt-5 text-[13px] sm:text-sm md:text-base leading-6 sm:leading-7 opacity-70 whitespace-pre-line">{content.hero.subheadline}</p>
                <div className="cta-stack mt-6 sm:mt-7">
                  <a href={wa(`Halo ${org.name}, saya ingin konsultasi.`)} target="_blank" rel="noreferrer" className="px-6 py-3 text-[11px] font-label-md uppercase tracking-[0.16em] text-white" style={{ backgroundColor: primary }}>{content.hero.ctaLabel}</a>
                  <a href="#packages" className="border px-6 py-3 text-[11px] font-label-md uppercase tracking-[0.16em]" style={{ borderColor: `${primary}55` }}>Lihat paket</a>
                </div>
              </div>
              <div className="relative">
                <div className="absolute -inset-3 opacity-20" style={{ backgroundColor: accent }} />
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[120px_16px_120px_16px]">
                  <WoHeroVideo videoId={heroVideoId} poster={content.hero.imageUrl} posterMobile={content.hero.mobileImageUrl || undefined} />
                </div>
              </div>
            </div>
          </section>
        ) : (
          <section key={id} className="grid md:grid-cols-2 min-h-[70vh]">
            <div className="flex items-center px-6 md:px-12 py-14 text-white" style={{ backgroundColor: primary }}>
              <div>
                <p className="text-[10px] font-label-md uppercase tracking-[0.24em] text-white/70 mb-4">{content.hero.eyebrow}</p>
                <h1 className="font-headline-md text-[32px] sm:text-[38px] md:text-[56px] leading-[1.04] md:leading-[1.02]">{content.hero.headline}</h1>
                <p className="mt-4 sm:mt-5 max-w-md text-[13px] sm:text-sm leading-6 sm:leading-7 text-white/80 whitespace-pre-line">{content.hero.subheadline}</p>
                <div className="cta-stack mt-6 sm:mt-7">
                  <a href="#contact" className="bg-white text-black px-6 py-3 text-[11px] font-label-md uppercase tracking-[0.16em]">{content.hero.ctaLabel}</a>
                  <a href="#services" className="border border-white/40 px-6 py-3 text-[11px] font-label-md uppercase tracking-[0.16em] text-white">Layanan</a>
                </div>
              </div>
            </div>
            <div className="relative min-h-[320px]">
              <WoHeroVideo videoId={heroVideoId} poster={content.hero.imageUrl} posterMobile={content.hero.mobileImageUrl || undefined} />
              <div className="absolute left-0 bottom-0 bg-white px-5 py-3 text-[10px] font-label-md uppercase tracking-[0.18em]">
                {org.city || org.service_area || "Indonesia"}
              </div>
            </div>
          </section>
        )

      case "about":
        return (
          <section key={id} id="about" className="px-5 md:px-8 py-14 md:py-20" style={theme === "studio" ? { backgroundColor: tokens.surface } : undefined}>
            <div className="max-w-6xl mx-auto grid gap-10 md:grid-cols-2 items-center">
              <div className={theme === "garden" ? "md:order-2" : ""}>
                <SectionTitle kicker="Tentang" title={content.about.heading} accent={accent} />
                <p className="mt-4 text-sm md:text-base leading-7 opacity-75 whitespace-pre-line">{content.about.body}</p>
                <div className={`mt-7 grid grid-cols-3 gap-4 ${content.about.stats.length === 0 ? "hidden" : ""}`}>
                  {content.about.stats.map((s) => (
                    <div key={s.label} className="border-t pt-3" style={{ borderColor: `${accent}66` }}>
                      <p className="font-headline-sm text-2xl md:text-3xl" style={{ color: primary }}>{s.value}</p>
                      <p className="mt-1 text-[10px] uppercase tracking-widest opacity-60">{s.label}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className={theme === "garden" ? "md:order-1" : ""}>
                <div className={`relative w-full aspect-[4/5] overflow-hidden ${theme === "studio" ? "" : "rounded-sm"}`}>
                  {content.about.mobileImageUrl ? (
                    <img src={content.about.mobileImageUrl} alt="" className="h-full w-full object-cover md:hidden" />
                  ) : null}
                  <img src={content.about.imageUrl} alt="" className={`h-full w-full object-cover ${content.about.mobileImageUrl ? "hidden md:block" : ""}`} />
                </div>
              </div>
            </div>
          </section>
        )

      case "services":
        return (
          <section key={id} id="services" className="px-5 md:px-8 py-14 md:py-20" style={{ backgroundColor: theme === "studio" ? `${primary}0d` : undefined }}>
            <div className="max-w-6xl mx-auto">
              <SectionTitle kicker="Layanan" title={content.services.heading} intro={content.services.intro} accent={accent} center={theme !== "editorial"} />
              <div className="mt-9 grid gap-px md:grid-cols-2 lg:grid-cols-4" style={{ backgroundColor: tokens.line, borderColor: tokens.line, borderWidth: 1 }}>
                {content.services.items.map((s, i) => (
                  <div key={s.title} className="p-5 md:p-6" style={{ backgroundColor: tokens.surface }}>
                    <p className="font-display-lg text-2xl opacity-20">{String(i + 1).padStart(2, "0")}</p>
                    <h3 className="font-headline-sm text-lg mt-3">{s.title}</h3>
                    <p className="mt-2 text-[13px] leading-6 opacity-70">{s.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )

      case "packages":
        if (packages.length === 0) return null
        return (
          <section key={id} id="packages" className="px-5 md:px-8 py-14 md:py-20">
            <div className="max-w-6xl mx-auto">
              <SectionTitle kicker="Paket" title={content.packages.heading} intro={content.packages.intro} accent={accent} center />
              {groupPackages(packages).map((group) => (
                <div key={group.name || "ungrouped"} className="mt-9">
                  {group.name && (
                    <h3 className="mb-4 text-center font-headline-sm text-lg md:text-xl">{group.name}</h3>
                  )}
                  <div
                    className="pkg-grid"
                    style={
                      {
                        "--pkg-mobile": content.packages.columnsMobile,
                        "--pkg-desktop": content.packages.columnsDesktop,
                      } as CSSProperties
                    }
                  >
                {group.items.map((p) => {
                  const compact = content.packages.columnsMobile > 1
                  const tight = content.packages.columnsDesktop >= 4
                  return (
                  <article key={p.id} className={`flex min-w-0 flex-col overflow-hidden border ${p.is_featured ? "shadow-xl" : ""}`} style={{ backgroundColor: tokens.surfaceStrong, borderColor: p.is_featured ? primary : tokens.line }}>
                    {p.cover_url && (
                      <SafeImage
                        src={p.cover_url}
                        alt={p.name}
                        className={`w-full object-cover ${compact ? "aspect-[4/3] md:aspect-[16/10]" : "aspect-[16/10]"}`}
                      />
                    )}
                    <div className={`flex flex-1 flex-col ${compact ? "p-3 md:p-6" : "p-6"}`}>
                    {p.is_featured && <p className={`font-label-md uppercase tracking-[0.18em] ${compact ? "mb-1 text-[8px] md:mb-2 md:text-[9px]" : "mb-2 text-[9px]"}`} style={{ color: primary }}>Paling populer</p>}
                    <h3 className={`font-headline-sm ${compact ? "line-clamp-2 text-[13px] leading-snug md:text-xl" : "text-xl"} ${tight ? "md:text-lg" : ""}`}>{p.name}</h3>
                    <p className={`font-headline-md ${compact ? "mt-1 text-[15px] md:mt-2 md:text-2xl" : "mt-2 text-2xl"} ${tight ? "md:text-xl" : ""}`}>{rupiah(p.price)}</p>
                    {p.description && (
                      <p className={`opacity-70 ${compact ? "mt-1 line-clamp-2 text-[11px] leading-4 md:mt-2 md:text-[13px] md:leading-6" : "mt-2 text-[13px] leading-6"}`}>{p.description}</p>
                    )}
                    <ul className={`opacity-80 ${compact ? "mt-2 space-y-1 text-[11px] md:mt-4 md:space-y-1.5 md:text-[13px]" : "mt-4 space-y-1.5 text-[13px]"}`}>
                      {(p.inclusions || []).map((inc) => <li key={inc}>✓ {inc}</li>)}
                    </ul>
                    {p.media?.length > 0 && (
                      <div className={`grid grid-cols-3 gap-1 ${compact ? "mt-3 hidden md:mt-4 md:grid" : "mt-4"}`}>
                        {p.media.slice(0, 3).map((m) => (
                          m.kind === "video" ? (
                            <video key={m.url} src={m.url} className="w-full aspect-square object-cover" muted />
                          ) : (
                            <SafeImage key={m.url} src={m.url} alt="" className="w-full aspect-square object-cover" />
                          )
                        ))}
                      </div>
                    )}
                    <div className="mt-auto pt-4">
                      <WoPackageButton
                        compact={compact}
                        slug={org.slug}
                        vertical={org.vertical}
                        pkg={{ id: p.id, name: p.name, price: p.price, inclusions: p.inclusions || [] }}
                        packages={packages.map((item) => ({ id: item.id, name: item.name }))}
                        accent={p.is_featured ? primary : accent}
                        primary={primary}
                      />
                    </div>
                    </div>
                  </article>
                  )
                })}
                  </div>
                </div>
              ))}
              {content.packages.note && <p className="mt-4 text-center text-[11px] opacity-60">{content.packages.note}</p>}
            </div>
          </section>
        )

      case "portfolio":
        return (
          <section key={id} id="portfolio" className={`px-5 md:px-8 py-14 md:py-20 ${theme === "studio" ? "bg-[#151412] text-[#FBF8F3]" : ""}`} style={theme === "studio" ? undefined : { backgroundColor: tokens.surface }}>
            <div className="max-w-6xl mx-auto">
              <SectionTitle kicker="Portfolio" title={content.portfolio.heading} intro={content.portfolio.intro} accent={accent} center={theme === "garden"} />
              <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 items-start">
                {content.portfolio.items.map((item, i) => (
                  <figure key={`${item.title}-${i}`} className="overflow-hidden">
                    <div className="aspect-[4/5] overflow-hidden" style={{ backgroundColor: tokens.surfaceStrong }}>
                      <WoPortfolioVideo
                        videoUrl={item.videoUrl}
                        imageUrl={item.imageUrl}
                        alt={item.title}
                        imageClassName="h-full w-full object-cover"
                        placeholderClassName="h-full w-full"
                      />
                    </div>
                    {item.gallery && item.gallery.filter(Boolean).length > 0 && (
                      <div className="mt-1 grid grid-cols-4 gap-1">
                        {item.gallery.filter(Boolean).slice(0, 4).map((url) => (
                          <SafeImage key={url} src={url} alt="" className="w-full aspect-square object-cover" placeholderClassName="w-full aspect-square" />
                        ))}
                      </div>
                    )}
                    <figcaption className="mt-2 min-h-[58px] flex flex-col gap-0.5 text-[11px]">
                      <span className="flex items-center justify-between gap-2">
                        <span className="font-semibold">{item.title}</span>
                        <span className="opacity-60">{item.venue}</span>
                      </span>
                      {item.packageName && (
                        <a href="#packages" className="text-[10px] uppercase tracking-widest" style={{ color: accent }}>
                          Paket: {item.packageName}
                        </a>
                      )}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>
        )

      case "process":
        return (
          <section key={id} className="px-5 md:px-8 py-14 md:py-20" style={theme === "studio" ? { backgroundColor: tokens.surface } : undefined}>
            <div className="max-w-6xl mx-auto">
              <SectionTitle kicker="Proses" title={content.process.heading} intro={content.process.intro} accent={accent} center />
              <div className="mt-9 grid gap-5 md:grid-cols-4">
                {content.process.steps.map((s) => (
                  <div key={s.title} className="border-t-2 pt-4" style={{ borderColor: accent }}>
                    <h3 className="font-headline-sm text-lg">{s.title}</h3>
                    <p className="mt-2 text-[13px] leading-6 opacity-70">{s.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )

      case "testimonials":
        return (
          <section key={id} className="px-5 md:px-8 py-14 md:py-20" style={{ backgroundColor: `color-mix(in srgb, ${accent} 10%, ${bg})` }}>
            <div className="max-w-6xl mx-auto">
              <SectionTitle kicker="Testimoni" title={content.testimonials.heading} accent={accent} center />
              <WoTestimonials items={content.testimonials.items} accent={accent} cardBg={tokens.surfaceStrong} cardBorder={tokens.line} dot={tokens.line} />
            </div>
          </section>
        )

      case "faq":
        return (
          <section key={id} className="px-5 md:px-8 py-14 md:py-20">
            <div className="max-w-3xl mx-auto">
              <SectionTitle kicker="FAQ" title={content.faq.heading} accent={accent} />
              <div className="mt-7 divide-y border-y" style={{ borderColor: tokens.line }}>
                {content.faq.items.map((f) => (
                  <details key={f.question} className="group py-4">
                    <summary className="flex cursor-pointer items-center justify-between gap-4 text-sm font-semibold list-none">
                      {f.question}
                      <span className="text-lg opacity-40 group-open:rotate-45 transition-transform">+</span>
                    </summary>
                    <p className="mt-3 text-[13px] leading-6 opacity-70">{f.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        )

      case "contact":
        return (
          <section key={id} id="contact" className={`px-5 md:px-8 py-14 md:py-20 ${theme === "studio" ? "text-[#FBF8F3]" : ""}`} style={theme === "studio" ? { backgroundColor: primary } : { backgroundColor: tokens.surface }}>
            <div className="max-w-6xl mx-auto grid gap-10 md:grid-cols-[0.9fr_1.1fr]">
              <div>
                <SectionTitle kicker="Kontak" title={content.contact.heading} accent={theme === "studio" ? "#FBF8F3" : accent} />
                <div className="mt-6 space-y-2 text-sm">
                  {org.whatsapp && <p>WhatsApp · {org.whatsapp}</p>}
                  {org.email && <p>Email · {org.email}</p>}
                  {content.contact.address && <p>{content.contact.address}</p>}
                  {instagramHandle && (
                    <p>
                      Instagram ·{" "}
                      <a href={`https://instagram.com/${instagramHandle}`} target="_blank" rel="noreferrer" className="underline underline-offset-2">
                        @{instagramHandle}
                      </a>
                    </p>
                  )}
                  {tiktokHandle && (
                    <p>
                      TikTok ·{" "}
                      <a href={`https://tiktok.com/@${tiktokHandle}`} target="_blank" rel="noreferrer" className="underline underline-offset-2">
                        @{tiktokHandle}
                      </a>
                    </p>
                  )}
                </div>
                {org.whatsapp && (
                  <a href={wa(`Halo ${org.name}, saya ingin bertanya tentang layanan.`)} target="_blank" rel="noreferrer" className="mt-6 block w-full sm:inline-block sm:w-auto text-center px-6 py-3 text-[11px] font-label-md uppercase tracking-[0.16em] text-white" style={{ backgroundColor: primary }}>
                    Chat WhatsApp
                  </a>
                )}
              </div>
              <div className="p-5 md:p-6" style={{ backgroundColor: tokens.surfaceStrong }}>
                <p className="font-headline-sm text-xl mb-2">Daftar / konsultasi</p>
                <p className="text-[12px] opacity-70 mb-4">Isi data di bawah. Organizer akan menghubungi Anda untuk membahas paket dan tanggal.</p>
                <WoLeadForm slug={org.slug} accent={accent} vertical={org.vertical} packages={packages.map((p) => ({ id: p.id, name: p.name }))} />
              </div>
            </div>
          </section>
        )

      default:
        return null
    }
  }

  return (
    <div className={shell} style={{ ...styleVars, backgroundColor: bg, color: fg }}>
      <header className="sticky top-0 z-40 border-b backdrop-blur" style={{ backgroundColor: tokens.header, color: fg, borderColor: tokens.line }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-5 md:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
          <a href="#top" className="flex items-center gap-2 min-w-0 flex-1">
            {org.logo_url ? (
              <img src={org.logo_url} alt={org.name} className="h-8 w-8 rounded-md object-cover shrink-0" />
            ) : (
              <span className="w-8 h-8 rounded-md flex items-center justify-center text-white font-headline-sm text-sm shrink-0" style={{ backgroundColor: primary }}>{org.name.slice(0, 1)}</span>
            )}
            <span className="font-label-md text-[9px] sm:text-[11px] uppercase tracking-[0.1em] sm:tracking-[0.18em] leading-tight line-clamp-2 max-w-[160px] sm:max-w-none">{org.name}</span>
          </a>
          <nav className="hidden md:flex items-center gap-6 text-[10px] font-label-md uppercase tracking-[0.16em] opacity-80">
            <a href="#about">Tentang</a>
            <a href="#services">Layanan</a>
            {packages.length > 0 && <a href="#packages">Paket</a>}
            <a href="#portfolio">Portfolio</a>
            <a href="#contact">Daftar</a>
            <a href="#contact">Kontak</a>
          </nav>
          <a href={`/portal/${org.slug}`} className="shrink-0 whitespace-nowrap border px-2.5 py-2 text-[9px] font-label-md uppercase tracking-[0.12em] sm:px-3 sm:text-[10px] sm:tracking-[0.16em]" style={{ borderColor: tokens.line }}>
            <span className="sm:hidden">Login</span>
            <span className="hidden sm:inline">Login Klien</span>
          </a>
        </div>
      </header>

      <div id="top">
        {sections.map((id) => renderSection(id))}
      </div>

      <footer className="border-t px-5 py-10 md:px-8" style={{ borderColor: tokens.line }}>
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {org.logo_url ? <img src={org.logo_url} alt="" className="h-9 w-9 rounded-md object-cover" /> : <span className="w-9 h-9 rounded-md flex items-center justify-center text-white text-sm" style={{ backgroundColor: primary }}>{org.name.slice(0, 1)}</span>}
            <div>
              <p className="font-headline-sm text-lg">{org.name}</p>
              <p className="text-[10px] uppercase tracking-widest opacity-60">{org.city || org.service_area || "Indonesia"}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-[10px] font-label-md uppercase tracking-[0.14em] opacity-70">
            <a href={`/portal/${org.slug}`}>Portal Klien</a>
            {org.whatsapp && <a href={wa(`Halo ${org.name}`)} target="_blank" rel="noreferrer">WhatsApp</a>}
            {instagramHandle && <a href={`https://instagram.com/${instagramHandle}`} target="_blank" rel="noreferrer">Instagram</a>}
            {tiktokHandle && <a href={`https://tiktok.com/@${tiktokHandle}`} target="_blank" rel="noreferrer">TikTok</a>}
          </div>
        </div>
        <p className="max-w-6xl mx-auto mt-6 text-[10px] opacity-40">© {new Date().getFullYear()} {org.name}. All rights reserved.</p>
      </footer>

      <div className="h-16 md:hidden" aria-hidden />
      <WoMobileTabs items={mobileTabs} accent={accent} dark={tokens.isDark} background={bg} foreground={fg} line={tokens.line} />
    </div>
  )
}
