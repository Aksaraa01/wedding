import type { ReactNode } from "react"

type FooterProfile = {
  brand?: { name?: string | null; logo_url?: string | null } | null
}

/** Inline 1x1 placeholder so a brand without a logo never renders a broken image. */
const BLANK_LOGO =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1' height='1'/%3E"

export function brandFooterLogo(profile: FooterProfile, fallbackLogo: string): string {
  if (!profile.brand) return fallbackLogo
  return profile.brand.logo_url || BLANK_LOGO
}

export function brandFooterName(profile: FooterProfile): string {
  return profile.brand?.name || "Aksaraa Wedding"
}

type BrandFooterMarkProps = {
  profile: FooterProfile
  fallbackLogo: string
  /** Omit both class names for footers that render a bare logo and label. */
  badgeClassName?: string
  logoClassName?: string
  ctaClassName?: string
  loading?: "lazy" | "eager"
  children: ReactNode
}

/**
 * Badge, logo and credit of an invitation footer. Every in-house template keeps
 * its own anchor and styling, but the organizer brand resolution (logo, logo
 * fallback, alt name) lives here so a white-label project can never fall back to
 * the Aksaraa mark by accident.
 */
export default function BrandFooterMark({
  profile,
  fallbackLogo,
  badgeClassName,
  logoClassName,
  ctaClassName,
  loading = "lazy",
  children,
}: BrandFooterMarkProps) {
  const logo = (
    <img
      src={brandFooterLogo(profile, fallbackLogo)}
      alt={brandFooterName(profile)}
      className={logoClassName}
      draggable={false}
      loading={loading}
      decoding="async"
    />
  )
  return (
    <>
      {badgeClassName ? <span className={badgeClassName}>{logo}</span> : logo}
      {ctaClassName ? <span className={ctaClassName}>{children}</span> : <span>{children}</span>}
    </>
  )
}
