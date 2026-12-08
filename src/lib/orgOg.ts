import { getOrgBrandById, getOrgBrandBySlug } from "@/lib/orgBrand"
import { SITE_URL } from "@/lib/seo"

export function absoluteImage(path?: string | null): string | undefined {
  if (!path) return undefined
  if (/^https?:\/\//i.test(path)) return path
  try {
    return new URL(path, SITE_URL).toString()
  } catch {
    return undefined
  }
}

function ogFromBrand(brand: Awaited<ReturnType<typeof getOrgBrandById>>) {
  if (!brand) return null
  return {
    name: brand.name,
    image: absoluteImage(brand.hero_image || brand.logo_url),
  }
}

export async function getOrganizationOg(slug: string) {
  return ogFromBrand(await getOrgBrandBySlug(slug))
}

export async function getOrganizationOgById(id: string) {
  return ogFromBrand(await getOrgBrandById(id))
}
