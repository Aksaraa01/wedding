import type { Dispatch, ReactNode, SetStateAction } from "react"
import type { WoSiteContent, WoThemeId } from "@/lib/woThemes"

export type Org = {
  id: string
  slug: string
  name: string
  app_name?: string | null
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
  vertical?: string | null
}

export type Site = {
  id: string
  theme_id: WoThemeId
  status: string
  content: WoSiteContent
  published_at: string | null
}

export type BackgroundKey = "services" | "process" | "testimonials" | "packages"

export type SiteEditorContext = {
  content: WoSiteContent
  mobileSection: string
  patchContent: (updater: (c: WoSiteContent) => WoSiteContent) => void
  org: Org
  setOrg: Dispatch<SetStateAction<Org | null>>
  theme: WoThemeId
  changeTheme: (id: WoThemeId) => void
  setBackground: (value: string) => void
  packages: { id: string; name: string }[]
  backgroundFields: (key: BackgroundKey, label: string) => ReactNode
  addStat: () => void
  removeStat: (index: number) => void
  addService: () => void
  removeService: (index: number) => void
  addPortfolio: () => void
  removePortfolio: (index: number) => void
  addProcess: () => void
  removeProcess: (index: number) => void
  addTestimonial: () => void
  removeTestimonial: (index: number) => void
  addFaq: () => void
  removeFaq: (index: number) => void
  toggleSection: (id: string) => void
}

export const SECTION_LABELS: { id: keyof WoSiteContent | string; label: string }[] = [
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
