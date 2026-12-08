/** Resolve the fallback destination for an error/404 from the current path. */
export function organizerFallback(pathname: string, storedOrgSlug?: string | null): { href: string; label: string } {
  const tenant = pathname.match(/^\/(?:o|portal)\/([^/?#]+)/)
  if (tenant?.[1]) {
    const slug = decodeURIComponent(tenant[1])
    return { href: `/o/${slug}`, label: "Kembali ke website organizer" }
  }
  if (pathname.startsWith("/organizer/app") && storedOrgSlug) {
    return { href: `/o/${storedOrgSlug}`, label: "Kembali ke website organizer" }
  }
  return { href: "/organizer", label: "Kembali ke landing organizer" }
}
