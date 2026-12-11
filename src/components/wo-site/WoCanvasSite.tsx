import type { CSSProperties } from "react"
import type { WoContrast, WoThemeId, WoSiteContent, WoSiteSectionId } from "@/lib/woThemes"
import WoLeadForm from "@/components/wo-site/WoLeadForm"
import WoPackageButton from "@/components/wo-site/WoPackageButton"
import SafeImage from "@/components/wo-site/SafeImage"
import WoPortfolioVideo from "@/components/wo-site/WoPortfolioVideo"
import { groupPackages } from "@/lib/packageGroups"
import WoMobileTabs, { type WoMobileTab } from "@/components/wo-site/WoMobileTabs"
import WoHeroVideo from "@/components/wo-site/WoHeroVideo"
import WoTestimonials from "@/components/wo-site/WoTestimonials"
import type { WoAttachment } from "@/lib/attachments"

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

function Bleed({
  image,
  mobileImage,
  children,
  id,
  tall,
  videoId,
}: {
  image: string
  mobileImage?: string
  children: React.ReactNode
  id?: string
  tall?: boolean
  videoId?: string | null
}) {
  return (
    <section id={id} className={`relative overflow-hidden ${tall ? "min-h-[86vh]" : "min-h-[70vh]"} flex items-center`}>
      {videoId ? (
        <WoHeroVideo videoId={videoId} poster={image} posterMobile={mobileImage} />
      ) : mobileImage ? (
        <>
          <img src={mobileImage} alt="" className="absolute inset-0 h-full w-full object-cover md:hidden" />
          <img src={image} alt="" className="absolute inset-0 hidden h-full w-full object-cover md:block" />
        </>
      ) : (
        <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/40 to-black/75" />
      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 py-20 text-white md:px-8 md:py-28">
        {children}
      </div>
    </section>
  )
}

export default function WoCanvasSite({
  org,
  packages,
  content,
  sections,
  mobileTabs,
  primary,
  accent,
  tokens,
  heroVideoId,
  instagramHandle,
  tiktokHandle,
}: {
  org: Org
  packages: Pkg[]
  content: WoSiteContent
  sections: WoSiteSectionId[]
  mobileTabs: WoMobileTab[]
  primary: string
  accent: string
  tokens: WoContrast
  heroVideoId: string | null
  instagramHandle: string
  tiktokHandle: string
}) {
  const wa = (text: string) => waHref(org.whatsapp, text)
  const heroImage = content.hero.imageUrl
  const aboutImage = content.about.imageUrl
  const p1 = content.portfolio.items[0]?.imageUrl || heroImage
  const p2 = content.portfolio.items[1]?.imageUrl || aboutImage
  const p3 = content.portfolio.items[2]?.imageUrl || heroImage
  const bleed = (key: "services" | "process" | "testimonials" | "packages", fallback: string) => ({
    image: content.backgrounds[key]?.imageUrl || fallback,
    mobileImage: content.backgrounds[key]?.mobileImageUrl || undefined,
  })
  const styleVars = {
    "--wo-primary": primary,
    "--wo-accent": accent,
    "--wo-bg": tokens.background,
    "--wo-fg": tokens.foreground,
    "--wo-surface": tokens.surface,
    "--wo-surface-strong": tokens.surfaceStrong,
    "--wo-line": tokens.line,
  } as CSSProperties

  function renderSection(id: WoSiteSectionId) {
    switch (id) {
      case "hero":
        return (
          <Bleed key={id} image={heroImage} mobileImage={content.hero.mobileImageUrl || undefined} tall videoId={heroVideoId}>
            <p className="text-[10px] font-label-md uppercase tracking-[0.26em] text-white/75">{content.hero.eyebrow}</p>
            <h1 className="mt-4 max-w-4xl font-display-lg text-[38px] leading-[1.02] sm:text-[52px] md:text-[76px]">
              {content.hero.headline}
            </h1>
            <p className="mt-5 max-w-xl whitespace-pre-wrap text-sm leading-7 text-white/85 md:text-base md:leading-8">{content.hero.subheadline}</p>
            <div className="mt-8 flex flex-col gap-2 sm:flex-row">
              <a href="#contact" className="rounded-full px-6 py-3 text-center text-[11px] font-label-md uppercase tracking-[0.16em] text-white" style={{ backgroundColor: primary }}>
                {content.hero.ctaLabel}
              </a>
              <a href="#portfolio" className="rounded-full border border-white/45 px-6 py-3 text-center text-[11px] font-label-md uppercase tracking-[0.16em] text-white">
                Lihat portfolio
              </a>
            </div>
          </Bleed>
        )

      case "about":
        return (
          <Bleed key={id} id="about" image={aboutImage} mobileImage={content.about.mobileImageUrl || undefined}>
            <div className="max-w-3xl">
              <p className="text-[10px] font-label-md uppercase tracking-[0.26em] text-white/70">Tentang</p>
              <h2 className="mt-3 font-display-lg text-3xl leading-tight md:text-[46px]">{content.about.heading}</h2>
              <p className="mt-5 whitespace-pre-line text-sm leading-7 text-white/85 md:text-base md:leading-8">{content.about.body}</p>
              <div className={`mt-8 grid grid-cols-3 gap-4 border-t border-white/20 pt-5 ${content.about.stats.length === 0 ? "hidden" : ""}`}>
                {content.about.stats.map((stat) => (
                  <div key={stat.label}>
                    <p className="font-headline-sm text-2xl md:text-3xl">{stat.value}</p>
                    <p className="mt-1 text-[9px] uppercase tracking-widest text-white/60 md:text-[10px]">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </Bleed>
        )

      case "services":
        return (
          <Bleed key={id} id="services" image={bleed("services", p1).image} mobileImage={bleed("services", p1).mobileImage}>
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-xl">
                <p className="text-[10px] font-label-md uppercase tracking-[0.26em] text-white/70">Layanan</p>
                <h2 className="mt-3 font-display-lg text-3xl leading-tight md:text-[44px]">{content.services.heading}</h2>
              </div>
              <p className="max-w-md text-sm leading-7 text-white/80">{content.services.intro}</p>
            </div>
            <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {content.services.items.map((service, index) => (
                <div key={service.title} className="rounded-2xl border border-white/20 bg-black/25 p-5 backdrop-blur-sm">
                  <p className="font-display-lg text-2xl text-white/35">{String(index + 1).padStart(2, "0")}</p>
                  <h3 className="mt-3 font-headline-sm text-lg">{service.title}</h3>
                  <p className="mt-2 text-[12.5px] leading-6 text-white/75">{service.description}</p>
                </div>
              ))}
            </div>
          </Bleed>
        )

      case "packages":
        if (packages.length === 0) return null
        return (
          <Bleed key={id} id="packages" image={bleed("packages", p3).image} mobileImage={bleed("packages", p3).mobileImage}>
            <div className="max-w-xl">
              <p className="text-[10px] font-label-md uppercase tracking-[0.26em] text-white/70">Paket</p>
              <h2 className="mt-3 font-display-lg text-3xl leading-tight md:text-[44px]">{content.packages.heading}</h2>
              <p className="mt-3 text-sm leading-7 text-white/80">{content.packages.intro}</p>
            </div>
            {groupPackages(packages).map((group) => (
              <div key={group.name || "ungrouped"} className="mt-8">
                {group.name && (
                  <h3 className="mb-4 font-headline-sm text-lg text-white/90 md:text-xl">{group.name}</h3>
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
              {group.items.map((pkg) => {
                const compact = content.packages.columnsMobile > 1
                const tight = content.packages.columnsDesktop >= 4
                return (
                <article key={pkg.id} className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-white/20 bg-black/40 backdrop-blur-md">
                  {pkg.cover_url && (
                    <SafeImage
                      src={pkg.cover_url}
                      alt={pkg.name}
                      className={`w-full object-cover ${compact ? "aspect-[4/3] md:aspect-[16/10]" : "aspect-[16/10]"}`}
                    />
                  )}
                  <div className={`flex flex-1 flex-col ${compact ? "p-3 md:p-5" : "p-5"}`}>
                    {pkg.is_featured && <p className={`font-label-md uppercase tracking-[0.18em] ${compact ? "mb-1 text-[8px] md:mb-2 md:text-[9px]" : "mb-2 text-[9px]"}`} style={{ color: accent }}>Paling populer</p>}
                    <h3 className={`font-headline-sm ${compact ? "line-clamp-2 text-[13px] leading-snug md:text-xl" : "text-xl"} ${tight ? "md:text-lg" : ""}`}>{pkg.name}</h3>
                    <p className={`font-headline-md ${compact ? "mt-1 text-[15px] md:mt-2 md:text-2xl" : "mt-2 text-2xl"} ${tight ? "md:text-xl" : ""}`}>{rupiah(pkg.price)}</p>
                    {pkg.description && (
                      <p className={`text-white/70 ${compact ? "mt-1 line-clamp-2 text-[11px] leading-4 md:mt-2 md:text-[12.5px] md:leading-6" : "mt-2 text-[12.5px] leading-6"}`}>{pkg.description}</p>
                    )}
                    <ul className={`text-white/80 ${compact ? "mt-2 space-y-1 text-[11px] md:mt-4 md:space-y-1.5 md:text-[12.5px]" : "mt-4 space-y-1.5 text-[12.5px]"}`}>
                      {(pkg.inclusions || []).map((item) => <li key={item}>✓ {item}</li>)}
                    </ul>
                    {pkg.media?.length > 0 && (
                      <div className={`grid grid-cols-3 gap-1 ${compact ? "mt-3 hidden md:mt-4 md:grid" : "mt-4"}`}>
                        {pkg.media.slice(0, 3).map((m) =>
                          m.kind === "video" ? (
                            <video key={m.url} src={m.url} className="aspect-square w-full rounded object-cover" muted />
                          ) : (
                            <SafeImage key={m.url} src={m.url} alt="" className="aspect-square w-full rounded object-cover" />
                          ),
                        )}
                      </div>
                    )}
                    <div className="mt-auto pt-4">
                      <WoPackageButton
                        compact={compact}
                        slug={org.slug}
                        vertical={org.vertical}
                        pkg={{ id: pkg.id, name: pkg.name, price: pkg.price, inclusions: pkg.inclusions || [] }}
                        packages={packages.map((item) => ({ id: item.id, name: item.name }))}
                        accent={pkg.is_featured ? primary : accent}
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
            {content.packages.note && <p className="mt-4 text-center text-[11px] text-white/60">{content.packages.note}</p>}
          </Bleed>
        )

      case "portfolio":
        return (
          <section key={id} id="portfolio" style={{ backgroundColor: tokens.background }}>
            <div className="mx-auto max-w-6xl px-5 pb-6 pt-16 text-center md:px-8 md:pt-20">
              <p className="text-[10px] font-label-md uppercase tracking-[0.26em]" style={{ color: accent }}>Portfolio</p>
              <h2 className="mt-3 font-display-lg text-3xl leading-tight md:text-[44px]">{content.portfolio.heading}</h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-7 opacity-70">{content.portfolio.intro}</p>
            </div>
            <div className="grid grid-cols-2 gap-px md:grid-cols-3" style={{ backgroundColor: tokens.line }}>
              {content.portfolio.items.map((item, index) => (
                <figure key={`${item.title}-${index}`} className="group relative aspect-[4/5] overflow-hidden">
                  <WoPortfolioVideo
                    videoUrl={item.videoUrl}
                    imageUrl={item.imageUrl}
                    alt={item.title}
                    imageClassName="h-full w-full object-cover"
                    placeholderClassName="h-full w-full"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent opacity-80" />
                  <figcaption className="absolute inset-x-0 bottom-0 p-4 text-white md:p-5">
                    <p className="font-headline-sm text-base md:text-lg">{item.title}</p>
                    <p className="mt-0.5 text-[10px] uppercase tracking-[0.14em] text-white/70">{item.venue}</p>
                    {item.packageName && <p className="mt-1 text-[9px] uppercase tracking-widest" style={{ color: accent }}>Paket: {item.packageName}</p>}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )

      case "process":
        return (
          <Bleed key={id} image={bleed("process", p2).image} mobileImage={bleed("process", p2).mobileImage}>
            <div className="max-w-xl">
              <p className="text-[10px] font-label-md uppercase tracking-[0.26em] text-white/70">Proses</p>
              <h2 className="mt-3 font-display-lg text-3xl leading-tight md:text-[44px]">{content.process.heading}</h2>
              <p className="mt-3 text-sm leading-7 text-white/80">{content.process.intro}</p>
            </div>
            <div className="mt-9 grid gap-5 md:grid-cols-4">
              {content.process.steps.map((step) => (
                <div key={step.title} className="border-t border-white/35 pt-4">
                  <h3 className="font-headline-sm text-lg">{step.title}</h3>
                  <p className="mt-2 text-[12.5px] leading-6 text-white/70">{step.description}</p>
                </div>
              ))}
            </div>
          </Bleed>
        )

      case "testimonials":
        if (content.testimonials.items.length === 0) return null
        return (
          <Bleed key={id} image={bleed("testimonials", p3).image} mobileImage={bleed("testimonials", p3).mobileImage}>
            <div className="text-center">
              <p className="text-[10px] font-label-md uppercase tracking-[0.26em] text-white/70">Testimoni</p>
              <h2 className="mt-3 font-display-lg text-3xl leading-tight md:text-[44px]">{content.testimonials.heading}</h2>
            </div>
            <div className="mt-8 text-white">
              <WoTestimonials
                items={content.testimonials.items}
                accent={accent}
                cardBg="rgba(0,0,0,0.35)"
                cardBorder="rgba(255,255,255,0.25)"
                dot="rgba(255,255,255,0.35)"
              />
            </div>
          </Bleed>
        )

      case "faq":
        return (
          <section key={id} style={{ backgroundColor: tokens.background, color: tokens.foreground }}>
            <div className="mx-auto max-w-3xl px-5 py-16 md:px-8 md:py-20">
              <p className="text-[10px] font-label-md uppercase tracking-[0.26em]" style={{ color: accent }}>FAQ</p>
              <h2 className="mt-3 font-display-lg text-3xl leading-tight md:text-[40px]">{content.faq.heading}</h2>
              <div className="mt-7 divide-y border-y" style={{ borderColor: tokens.line }}>
                {content.faq.items.map((faq) => (
                  <details key={faq.question} className="group py-4">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold">
                      {faq.question}
                      <span className="text-lg opacity-40 transition-transform group-open:rotate-45">+</span>
                    </summary>
                    <p className="mt-3 text-[13px] leading-6 opacity-70">{faq.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        )

      case "contact":
        return (
          <Bleed key={id} id="contact" image={aboutImage}>
            <div className="grid gap-10 md:grid-cols-[0.9fr_1.1fr]">
              <div className="text-white">
                <p className="text-[10px] font-label-md uppercase tracking-[0.26em] text-white/70">Kontak</p>
                <h2 className="mt-3 font-display-lg text-3xl leading-tight md:text-[44px]">{content.contact.heading}</h2>
                <div className="mt-6 space-y-2 text-sm text-white/85">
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
                  <a href={wa(`Halo ${org.name}, saya ingin bertanya tentang layanan.`)} target="_blank" rel="noreferrer" className="mt-6 inline-block rounded-full px-6 py-3 text-[11px] font-label-md uppercase tracking-[0.16em] text-white" style={{ backgroundColor: primary }}>
                    Chat WhatsApp
                  </a>
                )}
              </div>
              <div className="rounded-2xl border border-white/20 bg-black/45 p-5 backdrop-blur-md md:p-6">
                <p className="font-headline-sm text-xl">Daftar / konsultasi</p>
                <p className="mb-4 mt-2 text-[12px] text-white/70">Isi data di bawah. Organizer akan menghubungi Anda untuk membahas paket dan tanggal.</p>
                <WoLeadForm slug={org.slug} accent={accent} vertical={org.vertical} packages={packages.map((pkg) => ({ id: pkg.id, name: pkg.name }))} />
              </div>
            </div>
          </Bleed>
        )

      default:
        return null
    }
  }

  return (
    <div className="wo-site" style={{ ...styleVars, backgroundColor: tokens.background, color: tokens.foreground }}>
      <header className="sticky top-0 z-40 border-b backdrop-blur" style={{ backgroundColor: tokens.header, color: tokens.foreground, borderColor: tokens.line }}>
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-5 md:px-8">
          <a href="#top" className="flex min-w-0 flex-1 items-center gap-2">
            {org.logo_url ? (
              <img src={org.logo_url} alt={org.name} className="h-8 w-8 shrink-0 rounded-md object-cover" />
            ) : (
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md font-headline-sm text-sm text-white" style={{ backgroundColor: primary }}>{org.name.slice(0, 1)}</span>
            )}
            <span className="line-clamp-2 max-w-[160px] font-label-md text-[9px] uppercase leading-tight tracking-[0.1em] sm:max-w-none sm:text-[11px] sm:tracking-[0.18em]">{org.name}</span>
          </a>
          <nav className="hidden items-center gap-6 text-[10px] font-label-md uppercase tracking-[0.16em] opacity-80 md:flex">
            <a href="#about">Tentang</a>
            <a href="#services">Layanan</a>
            {packages.length > 0 && <a href="#packages">Paket</a>}
            <a href="#portfolio">Portfolio</a>
            <a href="#contact">Kontak</a>
          </nav>
          <a href={`/portal/${org.slug}`} className="shrink-0 whitespace-nowrap rounded-full border px-3 py-2 text-[9px] font-label-md uppercase tracking-[0.12em] sm:text-[10px] sm:tracking-[0.16em]" style={{ borderColor: tokens.line }}>
            <span className="sm:hidden">Login</span>
            <span className="hidden sm:inline">Login Klien</span>
          </a>
        </div>
      </header>

      <div id="top">
        {sections.map((id) => renderSection(id))}
      </div>

      <footer className="border-t" style={{ borderColor: tokens.line }}>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-10 md:px-8">
          <div className="flex items-center gap-3">
            {org.logo_url ? <img src={org.logo_url} alt="" className="h-9 w-9 rounded-md object-cover" /> : <span className="flex h-9 w-9 items-center justify-center rounded-md text-sm text-white" style={{ backgroundColor: primary }}>{org.name.slice(0, 1)}</span>}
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
        <p className="mx-auto max-w-6xl px-5 pb-8 text-[10px] opacity-40 md:px-8">© {new Date().getFullYear()} {org.name}. All rights reserved.</p>
      </footer>

      <div className="h-16 md:hidden" aria-hidden />
      <WoMobileTabs items={mobileTabs} accent={accent} dark={tokens.isDark} background={tokens.background} foreground={tokens.foreground} line={tokens.line} />
    </div>
  )
}
