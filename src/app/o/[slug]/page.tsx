import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { supabaseAdmin } from "@/lib/supabase"
import WoSite from "@/components/wo-site/WoSite"
import { normalizeWoSiteContent } from "@/lib/woThemes"

export const revalidate = 300

async function loadOrganization(slug: string) {
  const { data } = await supabaseAdmin
    .from("organizations")
    .select(
      "id, slug, name, vertical, tagline, description, logo_url, primary_color, accent_color, city, service_area, whatsapp, email, instagram, tiktok, status, is_active, organization_sites (id, theme_id, status, content, published_at)",
    )
    .eq("slug", slug)
    .maybeSingle()

  if (!data) return null
  const site = Array.isArray(data.organization_sites) ? data.organization_sites[0] : data.organization_sites
  return { org: data, site }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const found = await loadOrganization(slug)
  if (!found || !found.org.is_active || found.org.status === "suspended" || found.site?.status !== "published") {
    return { title: "Organizer" }
  }
  const content = normalizeWoSiteContent(found.site.content, found.org)
  return {
    title: { absolute: `${found.org.name} · ${found.org.tagline || "Wedding Organizer"}` },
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

export default async function OrganizationSitePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const found = await loadOrganization(slug)
  if (!found || !found.org.is_active || found.org.status === "suspended" || found.site?.status !== "published") {
    notFound()
  }

  const { data: packages } = await supabaseAdmin
    .from("wo_packages")
    .select("id, name, description, price, inclusions, cover_url, media, is_featured")
    .eq("organization_id", found.org.id)
    .eq("is_active", true)
    .order("sort_order", { ascending: true })

  return (
    <WoSite
      org={found.org}
      site={{ theme_id: found.site.theme_id, content: found.site.content }}
      packages={(packages || []).map((p) => ({
        ...p,
        inclusions: Array.isArray(p.inclusions) ? (p.inclusions as string[]) : [],
        media: Array.isArray(p.media) ? p.media : [],
        price: Number(p.price) || 0,
      }))}
    />
  )
}
