// WO website themes. Pure and client-safe: the public renderer, the organizer
// editor, and the ops preview all share this registry and content normalizer.

import { normalizeVertical, type OrgVerticalCode } from "@/lib/verticals"

import type { OrderFormField } from "@/lib/orderFormConfig"

export type WoThemeId = "editorial" | "garden" | "studio" | "canvas"

export type WoSiteSectionId =
  | "hero"
  | "about"
  | "services"
  | "packages"
  | "portfolio"
  | "process"
  | "testimonials"
  | "faq"
  | "contact"

export type WoHero = {
  eyebrow: string
  headline: string
  subheadline: string
  imageUrl: string
  mobileImageUrl: string
  ctaLabel: string
  /** Optional YouTube background video; imageUrl stays as poster/fallback. */
  youtubeUrl: string
}

export type WoAbout = {
  heading: string
  body: string
  imageUrl: string
  mobileImageUrl: string
  stats: { value: string; label: string }[]
}

export type WoService = { title: string; description: string }
export type WoPortfolioItem = {
  title: string
  venue: string
  imageUrl: string
  packageName?: string
  gallery?: string[]
  videoUrl?: string
}
export type WoProcessStep = { title: string; description: string }
export type WoTestimonial = { quote: string; author: string; event: string }

export type WoAppearance = {
  /** Custom page background. Empty string means "follow the theme default". */
  background: string
}

export type WoSiteContent = {
  appearance: WoAppearance
  hero: WoHero
  about: WoAbout
  services: { heading: string; intro: string; items: WoService[] }
  packages: { heading: string; intro: string; note: string; columnsMobile: number; columnsDesktop: number }
  portfolio: { heading: string; intro: string; items: WoPortfolioItem[] }
  process: { heading: string; intro: string; steps: WoProcessStep[] }
  testimonials: { heading: string; items: WoTestimonial[] }
  faq: { heading: string; items: { question: string; answer: string }[] }
  contact: { heading: string; whatsapp: string; email: string; address: string; instagram: string; tiktok: string }
  backgrounds: {
    services: { imageUrl: string; mobileImageUrl: string }
    process: { imageUrl: string; mobileImageUrl: string }
    testimonials: { imageUrl: string; mobileImageUrl: string }
    packages: { imageUrl: string; mobileImageUrl: string }
  }
  sectionOrder: WoSiteSectionId[]
  hiddenSections: WoSiteSectionId[]
  /** Order sheet fields configured by the organizer. Empty = vertical defaults. */
  orderForm: { fields: OrderFormField[] }
}

export type WoTheme = {
  id: WoThemeId
  name: string
  description: string
  previewImage: string
  /** Semantic hints used by the renderer, not arbitrary CSS. */
  mood: "editorial" | "romantic" | "modern"
  defaultOrder: WoSiteSectionId[]
  /** Page background when the organizer has not picked one. */
  defaultBackground: string
}

export const WO_THEMES: Record<WoThemeId, WoTheme> = {
  editorial: {
    id: "editorial",
    name: "Editorial Ivory",
    description: "Tipografi serif besar, foto full-bleed, dan whitespace lapang. Cocok untuk brand premium dan acara destination.",
    previewImage: "/templates/evermore/assets/kalyana-gallery-1.webp",
    mood: "editorial",
    defaultOrder: ["hero", "portfolio", "about", "services", "process", "testimonials", "faq", "packages", "contact"],
    defaultBackground: "#FBF8F3",
  },
  garden: {
    id: "garden",
    name: "Garden Romantic",
    description: "Palet hangat, sentuhan script, kartu paket, dan alur yang lembut. Cocok untuk perayaan outdoor dan bisnis yang personal.",
    previewImage: "/templates/piano-garden/gallery-05.webp",
    mood: "romantic",
    defaultOrder: ["hero", "about", "packages", "process", "portfolio", "testimonials", "faq", "contact"],
    defaultBackground: "#FBF7F1",
  },
  studio: {
    id: "studio",
    name: "Modern Studio",
    description: "Tipografi tegas, blok warna, grid portfolio, dan proses kerja yang jelas. Cocok untuk studio dan tim yang modern.",
    previewImage: "/templates/evermore/assets/kalyana-gallery-7.webp",
    mood: "modern",
    defaultOrder: ["hero", "about", "services", "portfolio", "process", "testimonials", "packages", "faq", "contact"],
    defaultBackground: "#F4F1EA",
  },
  canvas: {
    id: "canvas",
    name: "Canvas Full-Bleed",
    description: "Foto edge-to-edge di setiap section, teks di atas gambar, dan warna latar yang bisa diatur. Cocok untuk portfolio visual yang kuat.",
    previewImage: "/templates/evermore/assets/kalyana-gallery-3.webp",
    mood: "editorial",
    defaultOrder: ["hero", "portfolio", "about", "services", "process", "testimonials", "packages", "faq", "contact"],
    defaultBackground: "#101010",
  },
}

export const WO_THEME_IDS = Object.keys(WO_THEMES) as WoThemeId[]

export function isWoThemeId(value: unknown): value is WoThemeId {
  return typeof value === "string" && value in WO_THEMES
}

export type OrgVertical = OrgVerticalCode

export { normalizeVertical }

export function verticalCopy(vertical: unknown) {
  switch (normalizeVertical(vertical)) {
    case "salon":
      return { organizer: "Beauty Salon", event: "perawatan", client: "klien", portfolio: "Hasil Karya" }
    case "photography":
      return { organizer: "Photography Studio", event: "sesi foto", client: "klien", portfolio: "Portfolio Foto" }
    case "videography":
      return { organizer: "Videography Studio", event: "produksi video", client: "klien", portfolio: "Portfolio Video" }
    case "bridal":
      return { organizer: "Bridal & Makeup", event: "sesi bridal", client: "klien", portfolio: "Hasil Bridal" }
    case "event":
      return { organizer: "Event Organizer", event: "acara", client: "klien", portfolio: "Portfolio Acara" }
    case "decor":
      return { organizer: "Dekorasi & Florist", event: "dekorasi", client: "klien", portfolio: "Portfolio Dekorasi" }
    case "catering":
      return { organizer: "Katering", event: "acara", client: "klien", portfolio: "Menu & Hidangan" }
    case "venue":
      return { organizer: "Venue", event: "acara", client: "klien", portfolio: "Venue Kami" }
    case "kids":
      return { organizer: "Kids Party Planner", event: "pesta", client: "orang tua", portfolio: "Portfolio Pesta" }
    case "corporate":
      return { organizer: "Corporate Event", event: "acara perusahaan", client: "klien", portfolio: "Portfolio Perusahaan" }
    case "other":
      return { organizer: "Organizer", event: "layanan", client: "klien", portfolio: "Portfolio" }
    default:
      return { organizer: "Wedding Organizer", event: "pernikahan", client: "pasangan", portfolio: "Selected Weddings" }
  }
}

export type WoOrgBrand = {
  name: string
  vertical?: string | null
  tagline?: string | null
  description?: string | null
  logo_url?: string | null
  primary_color?: string | null
  accent_color?: string | null
  city?: string | null
  service_area?: string | null
  whatsapp?: string | null
  email?: string | null
  instagram?: string | null
  tiktok?: string | null
}

const ALL_SECTIONS: WoSiteSectionId[] = [
  "hero",
  "about",
  "services",
  "packages",
  "portfolio",
  "process",
  "testimonials",
  "faq",
  "contact",
]

export function buildDefaultSiteContent(org: WoOrgBrand): WoSiteContent {
  const city = (org.city || org.service_area || "Indonesia").trim()
  const name = org.name || verticalCopy(org.vertical).organizer
  const labels = verticalCopy(org.vertical)
  const vertical = normalizeVertical(org.vertical)
  const services = defaultServicesFor(vertical)
  return {
    appearance: { background: "" },
    hero: {
      eyebrow: `${labels.organizer} · ${city}`,
      headline: org.tagline?.trim() || `${name}, merancang hari yang tak terlupakan.`,
      subheadline:
        org.description?.trim() ||
        `Kami mendampingi setiap detail ${labels.event}, dari konsep dan vendor hingga hari-H, agar Anda dan keluarga bisa menikmati momennya.`,
      imageUrl: "/templates/evermore/assets/kalyana-gallery-1.webp",
      mobileImageUrl: "",
      ctaLabel: "Konsultasi via WhatsApp",
      youtubeUrl: "",
    },
    about: {
      heading: "Perencanaan yang tenang, hasil yang personal.",
      body:
        org.description?.trim() ||
        `${name} percaya bahwa ${labels.event} yang indah lahir dari detail yang terencana. Kami bekerja dekat dengan ${labels.client} untuk memastikan setiap momen terasa utuh.`,
      imageUrl: "/templates/evermore/assets/kalyana-gallery-7.webp",
      mobileImageUrl: "",
      stats: [
        { value: "120+", label: "Acara terselenggara" },
        { value: "8", label: "Tahun pengalaman" },
        { value: "98%", label: "Klien merekomendasikan" },
      ],
    },
    services: {
      heading: "Layanan",
      intro: "Pilih layanan yang paling sesuai dengan kebutuhan Anda.",
      items: services,
    },
    packages: {
      heading: "Paket",
      intro: "Harga transparan, disesuaikan dengan skala dan kebutuhan acara.",
      note: "Semua paket dapat disesuaikan. Hubungi kami untuk penawaran lengkap.",
      columnsMobile: 1,
      columnsDesktop: 3,
    },
    portfolio: {
      heading: labels.portfolio,
      intro: "Sebagian karya dan acara yang kami dampingi.",
      items: [
        { title: "Alya & Dimas", venue: "The Langham, Jakarta", imageUrl: "/templates/love-line/gallery-1.webp" },
        { title: "Nadia & Raka", venue: "Plataran, Bogor", imageUrl: "/templates/evermore/assets/kalyana-gallery-3.webp" },
        { title: "Sinta & Bima", venue: "Katamama, Bali", imageUrl: "/templates/evermore/assets/kalyana-gallery-12.webp" },
      ],
    },
    process: {
      heading: "Cara Kami Bekerja",
      intro: "Empat tahap yang membuat persiapan terasa lebih ringan.",
      steps: [
        { title: "01. Konsultasi", description: "Kami mendengar visi, budget, dan prioritas Anda." },
        { title: "02. Konsep & Vendor", description: "Moodboard, rekomendasi vendor, dan rencana biaya." },
        { title: "03. Persiapan", description: "Koordinasi detail, undangan, tamu, dan gladi." },
        { title: "04. Hari-H", description: "Tim kami hadir penuh agar Anda hanya perlu menikmati acara." },
      ],
    },
    testimonials: {
      heading: "Kata Klien",
      items: [
        { quote: "Semua terasa tenang. Kami benar-benar bisa menikmati hari pernikahan tanpa khawatir.", author: "Alya & Dimas", event: "Jakarta, 2026" },
        { quote: "Detailnya rapi, komunikasinya jelas, dan timnya sangat membantu keluarga kami.", author: "Nadia & Raka", event: "Bogor, 2026" },
      ],
    },
    faq: {
      heading: "Pertanyaan yang Sering Diajukan",
      items: [
        { question: "Berapa lama sebelumnya sebaiknya menghubungi WO?", answer: "Idealnya 6–12 bulan sebelum hari-H, tetapi kami juga menerima proyek dengan waktu lebih singkat." },
        { question: "Apakah bisa hanya menggunakan jasa koordinasi hari-H?", answer: "Bisa. Kami menyediakan paket koordinasi hari-H untuk pasangan yang sudah menyiapkan acara sendiri." },
        { question: "Apakah undangan digital sudah termasuk?", answer: "Paket tertentu sudah termasuk undangan digital. Detailnya bisa dilihat di daftar paket." },
      ],
    },
    contact: {
      heading: "Daftar / konsultasi",
      whatsapp: org.whatsapp || "",
      email: org.email || "",
      address: org.service_area || city,
      instagram: org.instagram || "",
      tiktok: org.tiktok || "",
    },
    backgrounds: {
      services: { imageUrl: "", mobileImageUrl: "" },
      process: { imageUrl: "", mobileImageUrl: "" },
      testimonials: { imageUrl: "", mobileImageUrl: "" },
      packages: { imageUrl: "", mobileImageUrl: "" },
    },
    sectionOrder: [...WO_THEMES.editorial.defaultOrder],
    hiddenSections: [],
    orderForm: { fields: [] },
  }
}

function asClampedInt(value: unknown, min: number, max: number, fallback: number): number {
  const parsed = Number(value)
  if (!Number.isFinite(parsed)) return fallback
  return Math.min(max, Math.max(min, Math.round(parsed)))
}

function asString(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim() ? value : fallback
}

function asArray<T>(value: unknown, fallback: T[]): T[] {
  return Array.isArray(value) && value.length > 0 ? (value as T[]) : fallback
}

/** Merge a stored JSONB blob over the defaults so old rows never crash a page. */
export function normalizeWoSiteContent(raw: unknown, org: WoOrgBrand): WoSiteContent {
  const base = buildDefaultSiteContent(org)
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return base
  const r = raw as Record<string, any>

  const hero = { ...base.hero, ...(r.hero && typeof r.hero === "object" ? r.hero : {}) }
  const about = { ...base.about, ...(r.about && typeof r.about === "object" ? r.about : {}) }
  about.stats = Array.isArray(about.stats) ? (about.stats as WoAbout["stats"]) : base.about.stats

  const services = { ...base.services, ...(r.services && typeof r.services === "object" ? r.services : {}) }
  services.items = asArray(services.items, base.services.items)

  const packages = { ...base.packages, ...(r.packages && typeof r.packages === "object" ? r.packages : {}) }
  const portfolio = { ...base.portfolio, ...(r.portfolio && typeof r.portfolio === "object" ? r.portfolio : {}) }
  portfolio.items = asArray(portfolio.items, base.portfolio.items)

  const process = { ...base.process, ...(r.process && typeof r.process === "object" ? r.process : {}) }
  process.steps = asArray(process.steps, base.process.steps)

  const testimonials = { ...base.testimonials, ...(r.testimonials && typeof r.testimonials === "object" ? r.testimonials : {}) }
  testimonials.items = asArray(testimonials.items, base.testimonials.items)

  const faq = { ...base.faq, ...(r.faq && typeof r.faq === "object" ? r.faq : {}) }
  faq.items = asArray(faq.items, base.faq.items)

  const contact = { ...base.contact, ...(r.contact && typeof r.contact === "object" ? r.contact : {}) }

  const order = Array.isArray(r.sectionOrder)
    ? r.sectionOrder.filter((s: unknown): s is WoSiteSectionId => ALL_SECTIONS.includes(s as WoSiteSectionId))
    : []
  const sectionOrder = order.length > 0 ? order : [...base.sectionOrder]
  for (const s of ALL_SECTIONS) if (!sectionOrder.includes(s)) sectionOrder.push(s)

  const hiddenSections = Array.isArray(r.hiddenSections)
    ? r.hiddenSections.filter((s: unknown): s is WoSiteSectionId => ALL_SECTIONS.includes(s as WoSiteSectionId))
    : []

  return {
    appearance: {
      background: normalizeHexColor(r.appearance?.background),
    },
    hero: {
      eyebrow: asString(hero.eyebrow, base.hero.eyebrow),
      headline: asString(hero.headline, base.hero.headline),
      subheadline: asString(hero.subheadline, base.hero.subheadline),
      imageUrl: asString(hero.imageUrl, base.hero.imageUrl),
      mobileImageUrl: asString(hero.mobileImageUrl, ""),
      ctaLabel: asString(hero.ctaLabel, base.hero.ctaLabel),
      youtubeUrl: normalizeYoutubeUrl(hero.youtubeUrl),
    },
    about: {
      heading: asString(about.heading, base.about.heading),
      body: asString(about.body, base.about.body),
      imageUrl: asString(about.imageUrl, base.about.imageUrl),
      mobileImageUrl: asString(about.mobileImageUrl, ""),
      stats: about.stats,
    },
    services: { heading: asString(services.heading, base.services.heading), intro: asString(services.intro, base.services.intro), items: services.items },
    packages: {
      heading: asString(packages.heading, base.packages.heading),
      intro: asString(packages.intro, base.packages.intro),
      note: asString(packages.note, base.packages.note),
      columnsMobile: asClampedInt(packages.columnsMobile, 1, 2, base.packages.columnsMobile),
      columnsDesktop: asClampedInt(packages.columnsDesktop, 1, 4, base.packages.columnsDesktop),
    },
    portfolio: { heading: asString(portfolio.heading, base.portfolio.heading), intro: asString(portfolio.intro, base.portfolio.intro), items: portfolio.items },
    process: { heading: asString(process.heading, base.process.heading), intro: asString(process.intro, base.process.intro), steps: process.steps },
    testimonials: { heading: asString(testimonials.heading, base.testimonials.heading), items: testimonials.items },
    faq: { heading: asString(faq.heading, base.faq.heading), items: faq.items },
    contact: {
      heading: asString(contact.heading, base.contact.heading),
      whatsapp: asString(contact.whatsapp, base.contact.whatsapp),
      email: asString(contact.email, base.contact.email),
      address: asString(contact.address, base.contact.address),
      instagram: asString(contact.instagram, base.contact.instagram),
      tiktok: asString(contact.tiktok, base.contact.tiktok),
    },
    backgrounds: {
      services: {
        imageUrl: asString((r.backgrounds as any)?.services?.imageUrl, ""),
        mobileImageUrl: asString((r.backgrounds as any)?.services?.mobileImageUrl, ""),
      },
      process: {
        imageUrl: asString((r.backgrounds as any)?.process?.imageUrl, ""),
        mobileImageUrl: asString((r.backgrounds as any)?.process?.mobileImageUrl, ""),
      },
      testimonials: {
        imageUrl: asString((r.backgrounds as any)?.testimonials?.imageUrl, ""),
        mobileImageUrl: asString((r.backgrounds as any)?.testimonials?.mobileImageUrl, ""),
      },
      packages: {
        imageUrl: asString((r.backgrounds as any)?.packages?.imageUrl, ""),
        mobileImageUrl: asString((r.backgrounds as any)?.packages?.mobileImageUrl, ""),
      },
    },
    sectionOrder,
    hiddenSections,
    orderForm: {
      fields: Array.isArray(r.orderForm?.fields) ? r.orderForm.fields : [],
    },
  }
}

export function visibleSections(content: WoSiteContent): WoSiteSectionId[] {
  return content.sectionOrder.filter((s) => !content.hiddenSections.includes(s))
}


const HEX_COLOR = /^#[0-9a-fA-F]{6}$/

/** Accept only #rrggbb; everything else falls back to "follow the theme". */
export function normalizeHexColor(value: unknown): string {
  const raw = String(value || "").trim()
  if (HEX_COLOR.test(raw)) return raw.toUpperCase()
  if (/^#[0-9a-fA-F]{3}$/.test(raw)) {
    return ("#" + raw.slice(1).split("").map((c) => c + c).join("")).toUpperCase()
  }
  return ""
}

export type WoContrast = {
  background: string
  foreground: string
  isDark: boolean
  surface: string
  surfaceStrong: string
  line: string
  header: string
}

/** Readable tokens derived from the chosen page background. */
export function woContrast(content: WoSiteContent, themeId: WoThemeId): WoContrast {
  const theme = WO_THEMES[themeId] || WO_THEMES.editorial
  const background = normalizeHexColor(content.appearance?.background) || theme.defaultBackground
  const hex = background.slice(1)
  const r = parseInt(hex.slice(0, 2), 16)
  const g = parseInt(hex.slice(2, 4), 16)
  const b = parseInt(hex.slice(4, 6), 16)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  const isDark = luminance < 0.55
  const foreground = isDark ? "#FBF8F3" : "#1A1817"
  return {
    background,
    foreground,
    isDark,
    surface: `color-mix(in srgb, ${background} 92%, ${foreground})`,
    surfaceStrong: `color-mix(in srgb, ${background} 86%, ${foreground})`,
    line: `color-mix(in srgb, ${foreground} 14%, transparent)`,
    header: `color-mix(in srgb, ${background} 94%, transparent)`,
  }
}


/** YouTube link -> 11-char video id. Accepts watch, youtu.be, shorts, embed, live. */
export function youtubeVideoId(value: unknown): string | null {
  const raw = String(value || "").trim()
  if (!raw) return null
  const patterns = [
    /(?:youtube\.com|youtube-nocookie\.com)\/watch\?(?:.*&)?v=([A-Za-z0-9_-]{11})/,
    /youtu\.be\/([A-Za-z0-9_-]{11})/,
    /(?:youtube\.com|youtube-nocookie\.com)\/(?:shorts|embed|live)\/([A-Za-z0-9_-]{11})/,
  ]
  for (const pattern of patterns) {
    const match = raw.match(pattern)
    if (match) return match[1]
  }
  return /^[A-Za-z0-9_-]{11}$/.test(raw) ? raw : null
}

export function normalizeYoutubeUrl(value: unknown): string {
  const id = youtubeVideoId(value)
  return id ? `https://youtu.be/${id}` : ""
}

/** `@name`, `name`, or a full instagram/tiktok URL -> handle without @. */
export function socialHandle(value: unknown): string {
  const raw = String(value || "").trim()
  if (!raw) return ""
  const urlMatch = raw.match(/(?:instagram\.com|tiktok\.com)\/@?([A-Za-z0-9._]+)/i)
  const handle = (urlMatch ? urlMatch[1] : raw).replace(/^@+/, "")
  return /^[A-Za-z0-9._]{1,60}$/.test(handle) ? handle : ""
}

function defaultServicesFor(vertical: OrgVerticalCode): { title: string; description: string }[] {
  switch (vertical) {
    case "salon":
      return [
        { title: "Hair & Makeup", description: "Look natural hingga glamour untuk acara Anda." },
        { title: "Bridal Styling", description: "Konsultasi look pengantin, trial, dan hari-H." },
        { title: "Hair Treatment", description: "Perawatan rambut dan kulit sebelum acara." },
        { title: "Makeup Class", description: "Kelas makeup personal atau grup." },
      ]
    case "photography":
      return [
        { title: "Wedding Photography", description: "Dokumentasi akad, resepsi, dan momen keluarga." },
        { title: "Pre-wedding Session", description: "Sesi foto konsep di studio atau luar ruang." },
        { title: "Event Coverage", description: "Foto dan video untuk acara perusahaan atau pribadi." },
        { title: "Product Photography", description: "Foto produk untuk brand dan katalog online." },
      ]
    case "videography":
      return [
        { title: "Wedding Film", description: "Film sinematik untuk akad dan resepsi." },
        { title: "Event Documentation", description: "Dokumentasi video acara perusahaan dan pribadi." },
        { title: "Brand Video", description: "Video profil dan konten kampanye untuk brand." },
        { title: "Drone Coverage", description: "Pengambilan gambar udara untuk acara outdoor." },
      ]
    case "bridal":
      return [
        { title: "Bridal Makeup", description: "Rias pengantin dengan trial sebelum hari-H." },
        { title: "Engagement Look", description: "Rias dan styling untuk sesi pertunangan." },
        { title: "Family Makeup", description: "Rias untuk keluarga inti di hari acara." },
        { title: "Hair Styling", description: "Penataan rambut sesuai tema acara." },
      ]
    case "decor":
      return [
        { title: "Dekorasi Akad", description: "Konsep dekorasi akad sesuai tema pilihan." },
        { title: "Dekorasi Resepsi", description: "Panggung, meja tamu, dan area foto." },
        { title: "Bunga & Florist", description: "Rangkaian bunga segar untuk acara." },
        { title: "Setup & Bongkar", description: "Tim dekorasi memasang dan membongkar di lokasi." },
      ]
    case "catering":
      return [
        { title: "Prasmanan", description: "Menu prasmanan dengan pilihan lauk dan dessert." },
        { title: "Buffet & Stall", description: "Booth makanan untuk tamu sepanjang acara." },
        { title: "Tasting Session", description: "Cicip menu sebelum acara untuk finalisasi." },
        { title: "Perlengkapan Acara", description: "Meja, piring, dan layanan pramusaji." },
      ]
    case "venue":
      return [
        { title: "Indoor Venue", description: "Ruang acara tertutup dengan kapasitas fleksibel." },
        { title: "Outdoor Venue", description: "Area terbuka untuk acara garden dan malam." },
        { title: "Site Visit", description: "Jadwalkan kunjungan untuk melihat tata letak." },
        { title: "Fasilitas Acara", description: "Parkir, ruang rias, dan area tamu." },
      ]
    case "kids":
      return [
        { title: "Paket Pesta", description: "Tema, dekorasi, dan permainan untuk anak." },
        { title: "Entertainment", description: "MC, badut, dan aktivitas panggung." },
        { title: "Katering Anak", description: "Menu dan snack yang disukai anak." },
        { title: "Goodie Bag", description: "Bingkisan pulang untuk tamu kecil." },
      ]
    case "corporate":
      return [
        { title: "Gathering & Offsite", description: "Perencanaan acara perusahaan di dalam dan luar kota." },
        { title: "Launching Produk", description: "Konsep acara, panggung, dan tamu undangan." },
        { title: "Seminar & Workshop", description: "Pengaturan ruang, registrasi, dan dokumentasi." },
        { title: "Award & Dinner", description: "Malam penghargaan dengan rundown resmi." },
      ]
    default:
      return [
        { title: "Full Wedding Planning", description: "Dari konsep, venue, vendor, undangan, hingga koordinasi hari-H." },
        { title: "Partial Planning", description: "Bantuan untuk bagian tertentu: dekorasi, vendor, rundown, atau undangan." },
        { title: "Day-of Coordination", description: "Tim profesional yang memastikan hari acara berjalan sesuai rencana." },
        { title: "Destination Wedding", description: "Perencanaan acara di luar kota dengan koordinasi vendor lokal." },
      ]
  }
}
