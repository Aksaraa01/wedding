/**
 * Public addresses for an organizer website and client portal. Production
 * serves every tenant on `{slug}.aksaraa.com`; staging has no per-tenant DNS,
 * so it keeps the path forms. Client-safe: only reads NEXT_PUBLIC_SITE_URL.
 */

export type OrganizerUrls = {
  siteHref: (slug: string) => string
  siteLabel: (slug: string) => string
  siteAbsolute: (slug: string) => string
  portalHref: (slug: string, profileId?: string) => string
  portalAbsolute: (slug: string, profileId?: string) => string
}

export function organizerUrlsFor(siteUrl: string): OrganizerUrls {
  const base = siteUrl.replace(/\/+$/, "")
  const production = base === "https://wedding.aksaraa.com"
  return {
    siteHref: (slug) => (production ? `https://${slug}.aksaraa.com` : `/o/${slug}`),
    siteLabel: (slug) => (production ? `${slug}.aksaraa.com` : `/o/${slug}`),
    siteAbsolute: (slug) => (production ? `https://${slug}.aksaraa.com` : `${base}/o/${slug}`),
    portalHref: (slug, profileId) => {
      const path = profileId ? `/portal/${profileId}` : "/portal"
      return production ? `https://${slug}.aksaraa.com${path}` : profileId ? `/portal/${slug}/${profileId}` : `/portal/${slug}`
    },
    portalAbsolute: (slug, profileId) => {
      const path = profileId ? `/portal/${profileId}` : "/portal"
      return production ? `https://${slug}.aksaraa.com${path}` : `${base}${path.replace(/^\/portal/, `/portal/${slug}`)}`
    },
  }
}

const urls = organizerUrlsFor(process.env.NEXT_PUBLIC_SITE_URL || "")

export const organizerSiteHref = urls.siteHref
export const organizerSiteLabel = urls.siteLabel
export const organizerSiteAbsolute = urls.siteAbsolute
export const organizerPortalHref = urls.portalHref
export const organizerPortalAbsolute = urls.portalAbsolute
