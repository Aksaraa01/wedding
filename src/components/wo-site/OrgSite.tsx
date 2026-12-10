import type { Metadata } from "next"
import { supabaseAdmin } from "@/lib/supabase"
import WoSite from "@/components/wo-site/WoSite"
import { normalizeWoSiteContent } from "@/lib/woThemes"

export type OrganizationSiteData = {
  org: {
    id: string
    slug: string
    name: string
    vertical: string | null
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
    status: string
    is_active: boolean
  }
  site: { theme_id: string; content: unknown }
  packages: {
    id: string
    name: string
    group_name: string | null
    description: string | null
    price: number
    inclusions: string[]
    cover_url: string | null
    media: unknown[]
    is_featured: boolean
  }[]
}

export function isOrganizationSitePublished(found: { org: { is_active: boolean; status: string }; site: { status: string } | null } | null): boolean {
  if (!found || !found.org.is_active || found.org.status === "suspended") return false
  return found.site?.status === "published"
}

/**
 * One loader for the tenant website. Both /o/{slug} and the organizer host
 * ({slug}.aksaraa.com, rewritten to /w/{slug}) call this, so the same content
 * renders on the subdomain and on the path form.
 */
export async function loadOrganizationSite(slug: string): Promise<OrganizationSiteData | null> {
  const { data } = await supabaseAdmin
    .from("organizations")
    .select(
      "id, slug, name, vertical, tagline, description, logo_url, primary_color, accent_color, city, service_area, whatsapp, email, instagram, tiktok, status, is_active, organization_sites (id, theme_id, status, content, published_at)",
    )
    .ilike("slug", slug)
    .maybeSingle()

  if (!data) return null
  const site = Array.isArray(data.organization_sites) ? data.organization_sites[0] : data.organization_sites
  if (!isOrganizationSitePublished({ org: data, site })) return null

  const { data: packages } = await supabaseAdmin
    .from("wo_packages")
    .select("id, name, group_name, description, price, inclusions, cover_url, media, is_featured")
    .eq("organization_id", data.id)
    .eq("is_active", true)
    .order("sort_order", { ascending: true })

  return {
    org: data,
    site: { theme_id: site.theme_id, content: site.content },
    packages: (packages || []).map((p) => ({
      ...p,
      inclusions: Array.isArray(p.inclusions) ? (p.inclusions as string[]) : [],
      media: Array.isArray(p.media) ? p.media : [],
      price: Number(p.price) || 0,
    })),
  }
}

export async function organizationSiteMetadata(slug: string): Promise<Metadata | null> {
  const found = await loadOrganizationSite(slug)
  if (!found) return null
  const content = normalizeWoSiteContent(found.site.content, found.org)
  return {
    title: { absolute: `${found.org.name} · ${found.org.tagline || "Organizer"}` },
    description: content.hero.subheadline,
    openGraph: {
      title: found.org.name,
      description: content.hero.subheadline,
      images: [{ url: content.hero.imageUrl }],
      type: "website",
      siteName: found.org.name,
    },
    twitter: {
      card: "summary_large_image",
      title: found.org.name,
      description: content.hero.subheadline,
      images: [content.hero.imageUrl],
    },
  }
}

export function OrgSite({ data }: { data: OrganizationSiteData }) {
  return (
    <WoSite
      org={data.org}
      site={{ theme_id: data.site.theme_id as never, content: data.site.content }}
      packages={data.packages.map((p) => ({
        ...p,
        media: p.media as never,
      }))}
    />
  )
}
