/**
 * Public address of an organizer website. Production serves every tenant on
 * `{slug}.aksaraa.com`; staging has no per-tenant DNS, so it keeps the path
 * form. Client-safe: only reads the baked NEXT_PUBLIC_SITE_URL.
 */
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/+$/, "")
const IS_PRODUCTION = SITE_URL === "https://wedding.aksaraa.com"

export function organizerSiteHref(slug: string): string {
  return IS_PRODUCTION ? `https://${slug}.aksaraa.com` : `/o/${slug}`
}

export function organizerSiteLabel(slug: string): string {
  return IS_PRODUCTION ? `${slug}.aksaraa.com` : `/o/${slug}`
}
