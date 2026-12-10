import Link from "next/link"
import { waLink } from "@/lib/contact"

const DEMO_TEXT = "Halo Aksaraa Organizer, saya ingin menjadwalkan demo untuk bisnis kami."

const NAV = [
  { href: "/organizer#rantai", label: "Fitur" },
  { href: "/organizer#tema", label: "Tema" },
  { href: "/organizer#untuk-siapa", label: "Untuk siapa" },
  { href: "/organizer#paket", label: "Paket" },
  { href: "/organizer/studi-kasus", label: "Studi kasus" },
]

export function OrganizerHeader({ active }: { active?: "beranda" | "studi-kasus" }) {
  return (
    <header className="sticky top-0 z-40 border-b border-brand-border bg-brand-cream/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-5 md:px-8">
        <Link href="/organizer" className="flex min-w-0 items-center gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-charcoal font-display-lg text-lg text-brand-cream">
            A
          </span>
          <span className="truncate font-label-md text-[10px] uppercase tracking-[0.18em] sm:text-[11px] sm:tracking-[0.22em]">
            Aksaraa Organizer
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-[11px] font-label-md uppercase tracking-[0.14em] text-brand-slate lg:flex xl:gap-7 xl:text-[12px] xl:tracking-[0.16em]">
          {NAV.map((item) =>
            item.href === "/organizer/studi-kasus" && active === "studi-kasus" ? (
              <span key={item.href} className="text-brand-charcoal">
                {item.label}
              </span>
            ) : (
              <Link key={item.href} href={item.href} className="hover:text-brand-charcoal">
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/organizer/login"
            className="hidden rounded-full border border-brand-charcoal/20 px-4 py-2 text-[11px] font-label-md uppercase tracking-[0.16em] hover:bg-white lg:inline-flex"
          >
            Masuk
          </Link>
          <a
            href={waLink(DEMO_TEXT)}
            target="_blank"
            rel="noreferrer"
            className="hidden rounded-full bg-brand-terracotta px-4 py-2 text-[11px] font-label-md uppercase tracking-[0.16em] text-white hover:bg-[#7a3f2e] md:inline-flex"
          >
            Jadwalkan demo
          </a>
          <details className="relative lg:hidden">
            <summary
              className="flex h-10 w-10 list-none items-center justify-center rounded-full border border-brand-charcoal/20 select-none [&::-webkit-details-marker]:hidden"
              aria-label="Menu"
            >
              <span className="material-symbols-outlined text-[20px]">menu</span>
            </summary>
            <div className="absolute right-0 top-12 w-60 rounded-2xl border border-brand-border bg-brand-cream p-2 shadow-xl">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block rounded-xl px-3 py-2.5 text-[10px] font-label-md uppercase tracking-[0.14em]"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/organizer/login"
                className="mt-1 block rounded-xl border-t border-brand-border px-3 py-2.5 text-[10px] font-label-md uppercase tracking-[0.14em]"
              >
                Masuk
              </Link>
              <a
                href={waLink(DEMO_TEXT)}
                target="_blank"
                rel="noreferrer"
                className="mt-1 block rounded-xl bg-brand-terracotta px-3 py-2.5 text-center text-[10px] font-label-md uppercase tracking-[0.14em] text-white"
              >
                Jadwalkan demo
              </a>
            </div>
          </details>
        </div>
      </div>
    </header>
  )
}

export { DEMO_TEXT as ORGANIZER_DEMO_TEXT }
