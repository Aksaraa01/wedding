import { supabaseAdmin } from "@/lib/supabase"
import { cachedRead } from "@/lib/refCache"
import type { TemplateBrand } from "@/types/template"
import { socialHandle } from "@/lib/woThemes"

export type OrgBrand = {
  id: string
  slug: string
  name: string
  logo_url: string | null
  whatsapp: string | null
  website_url: string | null
  instagram: string | null
  tiktok: string | null
  /** Organizer site hero photo, used as the OG fallback for invitations. */
  hero_image: string | null
}

const TTL = 10 * 60_000

export async function getOrgBrandById(id: string | null | undefined): Promise<OrgBrand | null> {
  if (!id) return null
  return cachedRead<OrgBrand | null>(`org-brand:${id}`, TTL, async () => {
    const [{ data: org }, { data: site }] = await Promise.all([
      supabaseAdmin
        .from("organizations")
        .select("id, slug, name, logo_url, whatsapp, website_url, instagram, tiktok")
        .eq("id", id)
        .maybeSingle(),
      supabaseAdmin
        .from("organization_sites")
        .select("content")
        .eq("organization_id", id)
        .maybeSingle(),
    ])
    if (!org) return null
    const hero = (site?.content as { hero?: { imageUrl?: string } } | null)?.hero?.imageUrl || null
    return {
      id: String(org.id),
      slug: String(org.slug),
      name: String(org.name),
      logo_url: org.logo_url || null,
      whatsapp: org.whatsapp || null,
      website_url: org.website_url || null,
      instagram: org.instagram || null,
      tiktok: org.tiktok || null,
      hero_image: hero,
    }
  })
}

export async function getOrgBrandBySlug(slug: string): Promise<OrgBrand | null> {
  const { data } = await supabaseAdmin
    .from("organizations")
    .select("id")
    .eq("slug", slug)
    .maybeSingle()
  return data?.id ? getOrgBrandById(String(data.id)) : null
}

export function toTemplateBrand(brand: OrgBrand | null): TemplateBrand | undefined {
  if (!brand) return undefined
  return {
    name: brand.name,
    whatsapp: brand.whatsapp,
    logo_url: brand.logo_url,
    url: brand.website_url || `/o/${brand.slug}`,
    instagram_url: brand.instagram ? `https://instagram.com/${socialHandle(brand.instagram)}` : null,
    tiktok_url: brand.tiktok ? `https://tiktok.com/@${socialHandle(brand.tiktok)}` : null,
  }
}

export function withBrandLabels<T extends Record<string, unknown>>(
  labels: T,
  brand: OrgBrand | null,
): T {
  if (!brand) return labels
  return { ...labels, brand: brand.name, site: brand.website_url || `/o/${brand.slug}` }
}
