import Link from "next/link"

export function OrganizerFooter() {
  return (
    <footer className="border-t border-white/10 bg-brand-charcoal text-brand-cream/60">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-[11px] font-label-md uppercase tracking-[0.14em] md:px-8">
        <span>© {new Date().getFullYear()} Aksaraa Organizer</span>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/organizer" className="hover:text-brand-cream">
            Beranda
          </Link>
          <Link href="/organizer#paket" className="hover:text-brand-cream">
            Paket
          </Link>
          <Link href="/organizer/studi-kasus" className="hover:text-brand-cream">
            Studi kasus
          </Link>
          <Link href="/organizer/login" className="hover:text-brand-cream">
            Login organizer
          </Link>
          <Link href="/" className="hover:text-brand-cream">
            Aksaraa Wedding
          </Link>
        </div>
      </div>
    </footer>
  )
}
