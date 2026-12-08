// Organizer subdomain hosts. Production will resolve this from the domain
// table at the edge; for now the known tenant slugs are supplied by env so the
// proxy never needs a database round-trip.
const DEFAULT_SLUGS = ["ever-after", "taman-saraswati", "studio-lumen"]

export function organizerSlugs(): string[] {
  const raw = process.env.WO_HOST_SLUGS || ""
  const list = raw
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
  return list.length > 0 ? list : DEFAULT_SLUGS
}

/** `ever-after.aksaraa.com` or `ever-after.localhost` -> `ever-after`. */
export function organizerSlugFromHost(host: string): string | null {
  const clean = String(host || "").split(":")[0].toLowerCase()
  const match = clean.match(/^([a-z0-9-]+)\.(aksaraa\.com|localhost)$/)
  if (!match) return null
  const slug = match[1]
  if (slug === "www" || slug === "app" || slug === "api" || slug === "cdn") return null
  return organizerSlugs().includes(slug) ? slug : null
}


/** Organizer slug from the `wo_host` cookie set by the proxy (client-safe). */
export function getOrganizerHostSlugClient(): string | null {
  if (typeof document === "undefined") return null
  const match = document.cookie.match(/(?:^|; )wo_host=([^;]+)/)
  return match ? decodeURIComponent(match[1]) : null
}
