"use client"

import { useEffect, useState } from "react"
import WoLeadForm from "@/components/wo-site/WoLeadForm"

type PkgOption = { id: string; name: string }
type PackageCard = {
  id: string
  name: string
  price: number
  inclusions: string[]
}

/**
 * Package CTA on the tenant website. Opens the same lead form as the
 * Daftar/konsultasi section, with the clicked package already chosen, so the
 * inquiry lands in the organizer's Lead list instead of leaving the site.
 */
export default function WoPackageButton({
  slug,
  vertical,
  pkg,
  packages,
  accent,
  primary,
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
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener("keydown", onKey)
    }
  }, [open])

  const price = `Rp${Math.round(Number(pkg.price) || 0).toLocaleString("id-ID")}`

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`block w-full text-center px-4 text-white font-label-md uppercase tracking-[0.16em] ${
          compact ? "py-2 text-[9px] md:py-2.5 md:text-[10px]" : "py-2.5 text-[10px]"
        }`}
        style={{ backgroundColor: accent }}
      >
        Pilih paket
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-black/50 md:items-center md:p-6"
          onClick={() => setOpen(false)}
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Pilih paket ${pkg.name}`}
            className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-[28px] bg-white text-[#1A1817] shadow-2xl md:max-h-[86vh] md:rounded-3xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="sticky top-0 z-10 border-b border-black/10 bg-white px-5 pb-4 pt-2 md:pt-4">
              <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-black/15 md:hidden" aria-hidden />
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[9px] font-label-md uppercase tracking-[0.2em]" style={{ color: accent }}>
                    Paket
                  </p>
                  <h3 className="mt-1 font-headline-sm text-xl leading-tight">{pkg.name}</h3>
                  <p className="mt-1 font-headline-md text-2xl">{price}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Tutup"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-black/15 hover:bg-black/5"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>
              {pkg.inclusions.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[#1A1817]/65">
                  {pkg.inclusions.slice(0, 4).map((item) => (
                    <li key={item}>✓ {item}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="p-5" style={{ paddingBottom: "calc(1.25rem + env(safe-area-inset-bottom))" }}>
              <p className="font-headline-sm text-lg">Daftar / konsultasi</p>
              <p className="mb-3 mt-1 text-[12px] text-[#1A1817]/60">
                Isi data di bawah. Organizer akan menghubungi Anda tentang paket {pkg.name}.
              </p>
              <WoLeadForm slug={slug} accent={primary} packages={packages} initialPackage={pkg.name} vertical={vertical} />
            </div>
          </div>
        </div>
      )}
    </>
  )
}
