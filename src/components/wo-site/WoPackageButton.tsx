"use client"

import Link from "next/link"

type PkgOption = { id: string; name: string }
type PackageCard = {
  id: string
  name: string
  price: number
  inclusions: string[]
}

/**
 * Package CTA on the tenant website. Opens the order catalogue with the
 * clicked package pre-selected, so the visitor orders through the same sheet
 * (and the organizer's configured form) instead of a separate lead form.
 */
export default function WoPackageButton({
  slug,
  pkg,
  accent,
  compact,
}: {
  slug: string
  vertical?: string | null
  pkg: PackageCard
  packages: PkgOption[]
  accent: string
  primary: string
  compact?: boolean
}) {
  return (
    <Link
      href={`/o/${slug}/paket?pkg=${encodeURIComponent(pkg.id)}`}
      className={`block w-full text-center px-4 text-white font-label-md uppercase tracking-[0.16em] ${
        compact ? "py-2 text-[9px] md:py-2.5 md:text-[10px]" : "py-2.5 text-[10px]"
      }`}
      style={{ backgroundColor: accent }}
    >
      Pilih paket
    </Link>
  )
}
