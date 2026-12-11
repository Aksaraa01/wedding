import type { Metadata } from "next"
import Link from "next/link"
import { waLink } from "@/lib/contact"
import { WO_THEMES, WO_THEME_IDS, type WoThemeId } from "@/lib/woThemes"
import { OrganizerHeader, ORGANIZER_DEMO_TEXT } from "@/components/organizer-landing/OrganizerHeader"
import { OrganizerFooter } from "@/components/organizer-landing/OrganizerFooter"

export const metadata: Metadata = {
  title: "Aksaraa Organizer | Website, Portal Klien & Undangan untuk Semua Organizer",
  description:
    "Satu platform untuk bisnis organizer apa pun: website full-bleed, katalog paket, back office proyek, portal klien, dan undangan digital dengan brand Anda.",
  alternates: { canonical: "https://aksaraa.com/organizer" },
  openGraph: {
    title: "Aksaraa Organizer | Website, Portal Klien & Undangan untuk Semua Organizer",
    description:
      "Website yang menjual, back office yang rapi, portal klien yang transparan, dan undangan berbranding Anda. Untuk wedding organizer, event organizer, studio foto, salon, dekorasi, katering, venue, dan lainnya.",
    url: "https://aksaraa.com/organizer",
    type: "website",
    images: [{ url: "https://aksaraa.com/og/aksaraa-organizer.jpg", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Aksaraa Organizer | Website, Portal Klien & Undangan",
    description: "Satu platform dari inquiry sampai hari acara, dengan brand organizer Anda.",
    images: ["https://aksaraa.com/og/aksaraa-organizer.jpg"],
  },
}

type Chain = {
  step: string
  title: string
  body: string
  image: string
  alt: string
  fit: string
}

const CHAIN: Chain[] = [
  {
    step: "01",
    title: "Ditemukan",
    body: "Website organizer dengan tema full-bleed, portfolio, paket, dan kontak. Alamatnya siap dibagikan sejak hari pertama.",
    image: "/organizer/website-detail.webp",
    alt: "Contoh website organizer dengan tema full-bleed",
    fit: "object-top",
  },
  {
    step: "02",
    title: "Dipercaya",
    body: "Halaman paket dan portfolio yang rapi. Calon klien tahu apa yang mereka dapat sebelum mulai chat.",
    image: "/product/img/organizer-catalogue.jpg",
    alt: "Halaman katalog paket organizer",
    fit: "object-top",
  },
  {
    step: "03",
    title: "Dipesan",
    body: "Inquiry masuk ke daftar lead, lalu berubah jadi proyek tanpa rekap manual di banyak chat.",
    image: "/product/img/organizer-project.jpg",
    alt: "Detail proyek di back office organizer",
    fit: "object-top",
  },
  {
    step: "04",
    title: "Dikelola",
    body: "Tahap proyek, task, tim, dan pembayaran ada di satu dashboard. Progres ketahuan tanpa meeting.",
    image: "/product/img/organizer-dashboard.jpg",
    alt: "Dashboard bisnis organizer",
    fit: "object-top",
  },
  {
    step: "05",
    title: "Klien tenang",
    body: "Portal klien dengan login WhatsApp dan PIN. Progres, paket, dan file ada di satu tempat.",
    image: "/product/img/portal-client.jpg",
    alt: "Portal klien organizer di ponsel",
    fit: "object-top",
  },
  {
    step: "06",
    title: "Tamu terkesan",
    body: "Undangan digital, RSVP, QR check-in, wish wall, dan galeri tamu. Semuanya memakai brand Anda.",
    image: "/product/img/invitation-aadc.jpg",
    alt: "Undangan digital berbranding organizer",
    fit: "object-top",
  },
]

type ThemeCard = {
  id: WoThemeId
  name: string
  description: string
  tags: string[]
}

const THEME_TAGS: Record<WoThemeId, string[]> = {
  editorial: ["Brand premium", "Destination", "Studio editorial"],
  garden: ["Perayaan outdoor", "WO boutique", "Florist dan dekorasi"],
  studio: ["Event organizer", "Studio foto", "Salon dan bridal"],
  canvas: ["Portfolio visual", "Venue dan katering", "Event organizer"],
}

const THEMES: ThemeCard[] = WO_THEME_IDS.map((id) => ({
  id,
  name: WO_THEMES[id].name,
  description: WO_THEMES[id].description,
  tags: THEME_TAGS[id],
}))

const VERTICALS = [
  "Wedding organizer",
  "Event organizer",
  "Studio foto",
  "Videografi",
  "Salon dan MUA",
  "Dekorasi dan florist",
  "Katering",
  "Venue",
  "Bridal",
  "Kids party",
  "Corporate event",
  "Lainnya",
]

type Plan = {
  name: string
  capacity: string
  for: string
  includes: string[]
  highlight: boolean
}

const PLANS: Plan[] = [
  {
    name: "Starter",
    capacity: "5 proyek aktif",
    for: "Studio kecil atau bisnis yang baru mulai",
    includes: ["Website organizer", "Portal klien", "Undangan white-label", "Akun owner dan akses penuh"],
    highlight: false,
  },
  {
    name: "Growth",
    capacity: "25 proyek aktif",
    for: "Tim yang menangani banyak acara sekaligus",
    includes: ["Semua di Starter", "5 akun tim dengan role", "Katalog paket dan add-on", "Rekap pembayaran dan Excel"],
    highlight: true,
  },
  {
    name: "Enterprise",
    capacity: "100+ proyek aktif",
    for: "Multi-cabang, franchise, dan tim besar",
    includes: ["Semua di Growth", "Tim tanpa batas praktis", "Pendampingan onboarding", "Prioritas support"],
    highlight: false,
  },
]

const FAQ = [
  {
    q: "Apakah harus wedding organizer?",
    a: "Tidak. Platform ini dipakai wedding organizer, event organizer, studio foto, videografi, salon, dekorasi, katering, venue, dan bisnis acara lain.",
  },
  {
    q: "Apakah undangan digital wajib?",
    a: "Tidak. Website dan portal klien bisa dipakai tanpa undangan. Undangan bisa diaktifkan per proyek saat klien membutuhkannya.",
  },
  {
    q: "Berapa lama proses onboarding?",
    a: "Satu hari kerja. Tim Aksaraa menyiapkan tenant, website, dan akun owner. Setelah itu Anda mengisi brand, paket, dan kontak.",
  },
  {
    q: "Bagaimana pembayaran dari klien tercatat?",
    a: "Anda mencatat DP dan pelunasan di proyek. Dashboard menampilkan total nilai, jumlah dibayar, dan sisa tagihan, dan bisa diunduh ke Excel.",
  },
  {
    q: "Apakah branding Aksaraa muncul di website saya?",
    a: "Website, portal, dan undangan memakai nama serta logo organizer Anda. Aksaraa hanya muncul di halaman masuk dan dokumen platform.",
  },
]

export default function OrganizerLandingPage() {
  return (
    <main className="bg-brand-cream pb-24 text-brand-charcoal lg:pb-0">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: "Aksaraa Organizer",
            alternateName: "Aksaraa WO",
            applicationCategory: "BusinessApplication",
            operatingSystem: "Web",
            url: "https://aksaraa.com/organizer",
            description:
              "Platform organizer: website berbranding, katalog paket, back office proyek, portal klien, dan undangan digital.",
            areaServed: "ID",
            publisher: { "@type": "Organization", name: "Aksaraa", url: "https://aksaraa.com" },
          }),
        }}
      />
      <OrganizerHeader active="beranda" />

      <section className="relative isolate w-full overflow-hidden bg-[#171310] text-brand-cream">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/organizer/hero.webp"
          alt=""
          aria-hidden
          className="absolute inset-0 h-full w-full object-cover object-[62%_center]"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/65 to-black/35" aria-hidden />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#171310] to-transparent" aria-hidden />

        <div className="relative mx-auto flex min-h-[92svh] max-w-6xl flex-col justify-center px-5 pb-32 pt-16 md:min-h-[86svh] md:px-8 md:pb-20 md:pt-24 lg:grid lg:grid-cols-[1.04fr_0.96fr] lg:items-center lg:gap-14">
          <div className="max-w-[620px]">
            <p className="font-label-md text-[10px] uppercase leading-5 tracking-[0.2em] text-brand-cream/70 md:text-[11px] md:tracking-[0.24em]">
              Untuk wedding organizer, event organizer, studio foto, salon, dekorasi, katering, MUA, dan venue
            </p>
            <h1 className="mt-4 text-balance font-display-lg text-[32px] leading-[1.05] tracking-[-0.025em] sm:text-[44px] md:text-[56px]">
              Website, portal klien, dan undangan digital untuk{" "}
              <em className="font-headline-md italic text-[#E8B9A5]">bisnis organizer Anda.</em>
            </h1>
            <p className="mt-4 max-w-xl text-[14px] leading-7 text-brand-cream/80 md:mt-6 md:text-[16px] md:leading-8">
              Satu sistem dari inquiry sampai hari acara. Website yang menjual, back office yang rapi, portal
              klien yang transparan, dan undangan berbranding Anda.
            </p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center md:mt-8">
              <a
                href={waLink(ORGANIZER_DEMO_TEXT)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center rounded-full bg-brand-terracotta px-6 py-3.5 font-label-md text-[11px] uppercase tracking-[0.18em] text-white hover:bg-[#9e3b2d]"
              >
                Jadwalkan demo
              </a>
              <Link
                href="#tema"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 px-6 py-3.5 font-label-md text-[11px] uppercase tracking-[0.18em] text-brand-cream hover:bg-white/10"
              >
                Lihat tema
                <span className="material-symbols-outlined text-[16px]">arrow_downward</span>
              </Link>
            </div>
            <dl className="mt-8 flex max-w-lg flex-wrap gap-x-6 gap-y-2.5 border-t border-white/15 pt-5 text-[10px] font-label-md uppercase tracking-[0.12em] text-brand-cream/75 md:text-[11px]">
              {["4 tema", "Portal klien", "Undangan", "Komisi 20%"].map((item) => (
                <div key={item} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-terracotta" aria-hidden />
                  {item}
                </div>
              ))}
            </dl>
          </div>

          <div className="relative mt-10 hidden lg:mt-0 lg:block">
            <div className="absolute -inset-6 rounded-[40px] bg-white/5 blur-2xl" aria-hidden />
            <div className="relative mx-auto flex w-full max-w-[420px] items-end gap-4">
              <div className="relative w-[196px] shrink-0 overflow-hidden rounded-[30px] border border-white/25 bg-black/40 p-1.5 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/organizer/themes/canvas-mobile.webp"
                  alt="Tampilan website organizer di ponsel"
                  className="w-full rounded-[24px]"
                />
              </div>
              <div className="flex-1 space-y-3 pb-6">
                <div className="rounded-2xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[9px] uppercase tracking-[0.18em] text-brand-cream/60">Portal klien</p>
                    <span className="text-[9px] uppercase tracking-[0.18em] text-emerald-300">Aktif</span>
                  </div>
                  <p className="mt-1 font-headline-sm text-lg">Alya dan Dimas</p>
                  <p className="text-[10px] text-brand-cream/60">12 September 2026</p>
                  <div className="mt-3 h-1.5 rounded-full bg-white/15">
                    <div className="h-full w-[60%] rounded-full bg-brand-terracotta" />
                  </div>
                  <p className="mt-1.5 text-[9px] uppercase tracking-[0.16em] text-brand-cream/60">Desain dan undangan 60%</p>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur">
                  <p className="text-[9px] uppercase tracking-[0.18em] text-brand-cream/60">Undangan white-label</p>
                  <p className="mt-1 text-[13px]">Dipersembahkan oleh Ever After</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="rantai" className="w-full scroll-mt-16 border-b border-brand-border bg-brand-cream">
        <div className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-20">
          <div className="max-w-3xl">
            <p className="font-label-md text-[10px] uppercase tracking-[0.24em] text-brand-terracotta md:text-[11px]">
              Bukan hanya undangan
            </p>
            <h2 className="mt-3 font-headline-md text-[28px] leading-tight md:text-4xl">
              Satu platform, dari klien menemukan Anda sampai hari acara.
            </h2>
            <p className="mt-3 max-w-2xl text-[13px] leading-6 text-brand-slate md:mt-4 md:text-sm md:leading-7">
              Undangan hanya pintu masuk. Yang Anda kelola adalah alur kerja satu bisnis: website, lead, proyek,
              pembayaran, klien, dan tamu.
            </p>
          </div>

          <ol className="no-scrollbar mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-px lg:overflow-visible lg:rounded-2xl lg:border lg:border-brand-border lg:bg-brand-border lg:pb-0">
            {CHAIN.map((item) => (
              <li
                key={item.step}
                className="w-[80vw] shrink-0 snap-start overflow-hidden rounded-2xl border border-brand-border bg-white sm:w-[52vw] lg:w-auto lg:rounded-none lg:border-0"
              >
                <div className="aspect-[16/10] overflow-hidden bg-[#F2EBE1]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt={item.alt}
                    loading="lazy"
                    className={`h-full w-full object-cover ${item.fit}`}
                  />
                </div>
                <div className="p-5 md:p-6">
                  <div className="flex items-center gap-2 text-brand-terracotta">
                    <span className="font-display-lg text-[13px]">{item.step}</span>
                    <span className="h-px flex-1 bg-brand-terracotta/25" aria-hidden />
                  </div>
                  <h3 className="mt-2 font-headline-sm text-lg md:text-xl">{item.title}</h3>
                  <p className="mt-1.5 text-[12.5px] leading-6 text-brand-slate md:text-sm">{item.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="tema" className="w-full scroll-mt-16 bg-brand-charcoal text-brand-cream">
        <div className="mx-auto max-w-6xl px-5 pb-10 pt-14 md:px-8 md:pb-14 md:pt-20">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="font-label-md text-[10px] uppercase tracking-[0.24em] text-[#E8B9A5] md:text-[11px]">
                Empat tema
              </p>
              <h2 className="mt-3 font-headline-md text-[28px] leading-tight md:text-4xl">Website yang terasa milik Anda.</h2>
              <p className="mt-3 text-[13px] leading-6 text-brand-cream/70 md:mt-4 md:text-sm md:leading-7">
                Pilih tema, isi konten, atur warna latar, lalu publikasikan. Tanpa coding dan tanpa menunggu
                desainer. Di bawah ini tiap tema ditampilkan dalam bingkai contoh, lengkap dengan nama dan
                keterangannya.
              </p>
            </div>
            <p className="hidden text-[10px] uppercase tracking-[0.18em] text-brand-cream/50 md:block">
              Empat tema, empat suasana
            </p>
          </div>
        </div>

        <div className="w-full px-3 pb-2 md:px-0">
          {THEMES.map((theme, index) => (
            <article
              key={theme.id}
              className="mx-auto mb-6 w-full max-w-[1400px] overflow-hidden rounded-2xl border border-white/10 bg-[#141110] shadow-[0_30px_80px_-40px_rgba(0,0,0,0.9)] md:mb-10 md:rounded-3xl"
            >
              <div className="flex items-center gap-2 border-b border-white/10 bg-[#1b1713] px-4 py-2.5">
                <span className="flex items-center gap-1.5" aria-hidden>
                  <span className="h-2 w-2 rounded-full bg-white/20" />
                  <span className="h-2 w-2 rounded-full bg-white/20" />
                  <span className="h-2 w-2 rounded-full bg-white/20" />
                </span>
                <span className="ml-2 truncate text-[10px] tracking-[0.12em] text-white/50">{theme.id}.aksaraa.com</span>
                <span className="ml-auto hidden text-[9px] uppercase tracking-[0.14em] text-white/35 sm:block">
                  Contoh website
                </span>
              </div>
              <div className="relative bg-[#0f0d0b]">
                {/* Desktop: the real desktop site inside the frame. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/organizer/themes/${theme.id}.webp`}
                  alt={`Contoh website organizer tema ${theme.name} di desktop`}
                  loading="lazy"
                  className="hidden aspect-[16/10] w-full object-cover object-top md:block"
                />
                {/* Mobile: the real mobile site, cropped to its hero. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/organizer/themes/${theme.id}-mobile.webp`}
                  alt={`Contoh website organizer tema ${theme.name} di ponsel`}
                  loading="lazy"
                  className="aspect-[4/5] w-full object-cover object-top md:hidden"
                />
              </div>
              <div className="border-t border-white/10 p-5 md:p-7">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div className="max-w-xl">
                    <p className="font-label-md text-[10px] uppercase tracking-[0.2em] text-[#E8B9A5]">
                      Tema {String(index + 1).padStart(2, "0")}
                    </p>
                    <h3 className="mt-1 font-headline-md text-2xl leading-tight md:text-[30px]">{theme.name}</h3>
                    <p className="mt-2 text-[12.5px] leading-6 text-brand-cream/75 md:text-sm md:leading-7">
                      {theme.description}
                    </p>
                  </div>
                  <ul className="flex max-w-full flex-wrap gap-1.5">
                    {theme.tags.map((tag) => (
                      <li
                        key={tag}
                        className="rounded-full border border-white/25 px-3 py-1.5 text-[9px] font-label-md uppercase tracking-[0.14em] text-brand-cream/85 md:text-[10px]"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="untuk-siapa" className="w-full scroll-mt-16 border-b border-brand-border bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-14 md:px-8 md:py-20 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <div>
            <p className="font-label-md text-[10px] uppercase tracking-[0.24em] text-brand-terracotta md:text-[11px]">
              Untuk siapa
            </p>
            <h2 className="mt-3 font-headline-md text-[28px] leading-tight md:text-4xl">Bukan hanya wedding organizer.</h2>
            <p className="mt-3 text-[13px] leading-6 text-brand-slate md:mt-4 md:text-sm md:leading-7">
              Kalau bisnis Anda punya klien, portfolio, dan hari acara, platform ini cocok. Satu sistem yang sama,
              dengan konten dan istilah yang menyesuaikan jenis usaha Anda.
            </p>
          </div>
          <ul className="flex flex-wrap content-start gap-2">
            {VERTICALS.map((vertical) => (
              <li
                key={vertical}
                className="rounded-full border border-brand-border bg-brand-cream px-4 py-2 text-[11px] font-label-md uppercase tracking-[0.12em] text-brand-charcoal md:text-[12px]"
              >
                {vertical}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="paket" className="w-full scroll-mt-16 bg-brand-cream">
        <div className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-20">
          <div className="max-w-2xl">
            <p className="font-label-md text-[10px] uppercase tracking-[0.24em] text-brand-terracotta md:text-[11px]">
              Paket
            </p>
            <h2 className="mt-3 font-headline-md text-[28px] leading-tight md:text-4xl">
              Pilih titik mulai yang paling dekat dengan tim Anda.
            </h2>
            <p className="mt-3 text-[13px] leading-6 text-brand-slate md:mt-4 md:text-sm md:leading-7">
              Setiap paket menjelaskan cakupannya. Ceritakan jumlah proyek aktif dan tim Anda, lalu kami sesuaikan
              bersama.
            </p>
          </div>

          <div className="no-scrollbar mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:pb-0">
            {PLANS.map((plan) => (
              <div
                key={plan.name}
                className={`flex w-[84vw] shrink-0 snap-start flex-col rounded-2xl border bg-white p-6 sm:w-[60vw] md:w-auto ${
                  plan.highlight ? "border-brand-terracotta shadow-[0_20px_60px_-30px_rgba(179,78,63,0.55)]" : "border-brand-border"
                }`}
              >
                <p className="font-label-md text-[9px] uppercase tracking-[0.18em] text-brand-terracotta">
                  {plan.highlight ? "Paling populer" : "\u00A0"}
                </p>
                <h3 className="font-headline-md text-2xl">{plan.name}</h3>
                <p className="mt-1 text-[12px] font-label-md uppercase tracking-[0.12em] text-brand-slate">{plan.capacity}</p>
                <p className="mt-3 text-[12.5px] leading-6 text-brand-slate">{plan.for}</p>
                <ul className="mt-4 flex-1 space-y-2">
                  {plan.includes.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-[12.5px] leading-6 text-brand-charcoal">
                      <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-brand-terracotta" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
                <a
                  href={waLink(`Halo Aksaraa Organizer, saya ingin berdiskusi tentang plan ${plan.name}.`)}
                  target="_blank"
                  rel="noreferrer"
                  className={`mt-6 inline-flex items-center justify-center rounded-full px-4 py-3 text-[10px] font-label-md uppercase tracking-[0.16em] ${
                    plan.highlight
                      ? "bg-brand-terracotta text-white hover:bg-[#9e3b2d]"
                      : "border border-brand-charcoal/20 text-brand-charcoal hover:bg-brand-cream"
                  }`}
                >
                  Diskusikan kebutuhan Anda
                </a>
              </div>
            ))}
          </div>

          <div className="mt-6 grid gap-3 rounded-2xl border border-brand-border bg-white p-5 md:grid-cols-2 md:p-6">
            <p className="text-[12.5px] leading-6 text-brand-charcoal">
              Semua plan termasuk website, portal klien, undangan white-label, dan komisi undangan 20% per order.
            </p>
            <p className="text-[12.5px] leading-6 text-brand-slate">
              Penawaran tertulis, tanpa biaya tersembunyi, dan bisa berubah saat tim Anda bertambah.
            </p>
          </div>
        </div>
      </section>

      <section id="faq" className="w-full scroll-mt-16 border-y border-brand-border bg-white">
        <div className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-20">
          <h2 className="font-headline-md text-[26px] leading-tight md:text-4xl">Pertanyaan yang sering muncul.</h2>
          <div className="mt-7 divide-y divide-brand-border border-y border-brand-border">
            {FAQ.map((item) => (
              <details key={item.q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[14px] font-semibold marker:hidden [&::-webkit-details-marker]:hidden md:text-[15px]">
                  {item.q}
                  <span className="material-symbols-outlined text-[20px] text-brand-terracotta transition-transform group-open:rotate-45">
                    add
                  </span>
                </summary>
                <p className="mt-2 max-w-2xl text-[12.5px] leading-6 text-brand-slate md:text-sm md:leading-7">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="w-full bg-brand-terracotta text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-5 py-12 md:px-8 md:py-14">
          <div className="max-w-xl">
            <h2 className="font-headline-md text-2xl md:text-3xl">Siap membawa bisnis organizer Anda ke Aksaraa?</h2>
            <p className="mt-2 text-sm text-white/80">
              Demo 20 menit. Kami siapkan tenant percobaan dengan data contoh, bukan slide.
            </p>
          </div>
          <a
            href={waLink(ORGANIZER_DEMO_TEXT)}
            target="_blank"
            rel="noreferrer"
            className="hidden items-center justify-center rounded-full bg-brand-cream px-6 py-3.5 font-label-md text-[11px] uppercase tracking-[0.18em] text-brand-charcoal md:inline-flex"
          >
            Jadwalkan demo
          </a>
        </div>
      </section>

      <OrganizerFooter />

      <div
        className="fixed inset-x-0 bottom-0 z-40 px-3 md:hidden"
        style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto flex max-w-md items-center gap-1.5 rounded-full border border-white/10 bg-gradient-to-b from-[#2E2520] to-[#171310] p-1.5 shadow-[0_22px_50px_-14px_rgba(0,0,0,0.65)] backdrop-blur-xl">
          <Link
            href="/organizer/login"
            className="flex-1 rounded-full px-4 py-2.5 text-center text-[10px] font-label-md uppercase tracking-[0.14em] text-white/75 transition hover:text-white"
          >
            Masuk
          </Link>
          <a
            href={waLink(ORGANIZER_DEMO_TEXT)}
            target="_blank"
            rel="noreferrer"
            className="flex-1 rounded-full bg-brand-terracotta px-4 py-2.5 text-center text-[10px] font-label-md uppercase tracking-[0.14em] text-white shadow-[0_10px_22px_-10px_rgba(179,78,63,0.95)] active:scale-95"
          >
            Jadwalkan demo
          </a>
        </div>
      </div>
    </main>
  )
}
