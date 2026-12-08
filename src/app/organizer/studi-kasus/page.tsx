import type { Metadata } from "next"
import Link from "next/link"
import { waLink } from "@/lib/contact"

export const metadata: Metadata = {
  title: { absolute: "Studi Kasus | Aksaraa Organizer" },
  description:
    "Dua cara melihat Aksaraa Organizer: komunikasi klien yang rapi lewat portal, dan kontrol bisnis lewat dashboard, pembayaran, serta komisi.",
  alternates: { canonical: "https://aksaraa.com/organizer/studi-kasus" },
  openGraph: {
    title: { absolute: "Studi Kasus | Aksaraa Organizer" },
    description: "Pilih cerita yang paling dekat dengan masalah bisnis Anda.",
    url: "https://aksaraa.com/organizer/studi-kasus",
    type: "website",
  },
}

const CASES = [
  {
    tag: "Untuk tim dan klien",
    title: "Kabar proyek tercecer di banyak chat?",
    body: "Portal klien menyatukan progres, file, tugas, dan pembayaran. Klien bisa melihat sendiri tanpa harus bertanya terus.",
    image: "/product/img/portal-client.jpg",
    alt: "Portal klien di ponsel",
    points: ["Progres dan paket terlihat klien", "Tugas dan file di satu proyek", "Brand organizer, bukan Aksaraa"],
    href: "/product/aksaraa-organizer.html",
    cta: "Baca studi kasus komunikasi",
  },
  {
    tag: "Untuk pemilik bisnis",
    title: "Proyek banyak, angka tidak kelihatan?",
    body: "Dashboard, pembayaran, dan komisi tercatat di satu tempat. Anda tidak perlu menunggu laporan tim untuk tahu posisi bisnis.",
    image: "/product/img/organizer-dashboard.jpg",
    alt: "Dashboard bisnis organizer",
    points: ["Semua proyek dalam satu layar", "DP dan pelunasan tercatat", "Komisi tiap penjualan terlihat"],
    href: "/product/aksaraa-organizer-bisnis.html",
    cta: "Baca studi kasus bisnis",
  },
]

export default function OrganizerCaseStudiesPage() {
  return (
    <main className="bg-brand-cream text-brand-charcoal">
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
          <nav className="hidden items-center gap-7 text-[12px] font-label-md uppercase tracking-[0.16em] text-brand-slate md:flex">
            <Link href="/organizer#fitur" className="hover:text-brand-charcoal">Fitur</Link>
            <Link href="/organizer#tema" className="hover:text-brand-charcoal">Tema</Link>
            <Link href="/organizer#alur" className="hover:text-brand-charcoal">Cara kerja</Link>
            <Link href="/organizer#harga" className="hover:text-brand-charcoal">Harga</Link>
            <span className="text-brand-charcoal">Studi kasus</span>
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/organizer/login"
              className="hidden rounded-full border border-brand-charcoal/20 px-4 py-2 text-[11px] font-label-md uppercase tracking-[0.16em] hover:bg-white lg:inline-flex"
            >
              Masuk
            </Link>
            <a
              href={waLink("Halo Aksaraa Organizer, saya ingin menjadwalkan demo untuk bisnis kami.")}
              target="_blank"
              rel="noreferrer"
              className="hidden rounded-full bg-brand-terracotta px-4 py-2 text-[11px] font-label-md uppercase tracking-[0.16em] text-white hover:bg-[#7a3f2e] md:inline-flex"
            >
              Jadwalkan demo
            </a>
            <Link
              href="/organizer"
              className="inline-flex h-10 items-center rounded-full border border-brand-charcoal/20 px-4 text-[10px] font-label-md uppercase tracking-[0.14em] md:hidden"
            >
              Kembali
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-5 pb-10 pt-12 md:px-8 md:pb-14 md:pt-20">
        <p className="font-label-md text-[10px] uppercase tracking-[0.24em] text-brand-terracotta md:text-[11px]">
          Studi kasus · Aksaraa Organizer
        </p>
        <h1 className="mt-4 max-w-3xl font-display-lg text-[34px] leading-[1.06] tracking-[-0.02em] sm:text-[44px] md:text-[56px]">
          Dua sudut pandang, satu platform.
        </h1>
        <p className="mt-4 max-w-2xl text-[14px] leading-7 text-brand-slate md:mt-5 md:text-[16px] md:leading-8">
          Pilih cerita yang paling dekat dengan masalah Anda. Keduanya memakai produk yang sama,
          hanya dibuka dari titik yang berbeda.
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-14 md:px-8 md:pb-20">
        <div className="grid gap-6 md:grid-cols-2">
          {CASES.map((item) => (
            <article
              key={item.href}
              className="flex flex-col overflow-hidden rounded-3xl border border-brand-border bg-white"
            >
              <div className="aspect-[16/10] overflow-hidden border-b border-brand-border bg-[#F2EBE1]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image}
                  alt={item.alt}
                  className="h-full w-full object-cover object-top"
                  loading="lazy"
                />
              </div>
              <div className="flex flex-1 flex-col p-6 md:p-7">
                <p className="font-label-md text-[9px] uppercase tracking-[0.2em] text-brand-gold md:text-[10px]">
                  {item.tag}
                </p>
                <h2 className="mt-2 font-headline-md text-2xl leading-tight md:text-[28px]">
                  {item.title}
                </h2>
                <p className="mt-3 text-[13px] leading-6 text-brand-slate md:text-[14px] md:leading-7">
                  {item.body}
                </p>
                <ul className="mt-4 space-y-2">
                  {item.points.map((point) => (
                    <li key={point} className="flex items-start gap-2 text-[12px] text-brand-charcoal md:text-[13px]">
                      <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-brand-terracotta" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-brand-terracotta px-5 py-3 font-label-md text-[10px] uppercase tracking-[0.16em] text-white hover:bg-[#7a3f2e]"
                >
                  {item.cta}
                  <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="border-t border-brand-border bg-brand-charcoal text-brand-cream">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-5 py-12 md:px-8 md:py-14">
          <div>
            <h2 className="font-headline-md text-2xl md:text-3xl">Mau dibahas langsung?</h2>
            <p className="mt-2 text-sm text-brand-cream/70">
              Demo 20 menit. Kami siapkan tenant percobaan dengan data contoh.
            </p>
          </div>
          <a
            href={waLink("Halo Aksaraa Organizer, saya ingin demo platform.")}
            target="_blank"
            rel="noreferrer"
            className="rounded-full bg-brand-cream px-6 py-3 font-label-md text-[11px] uppercase tracking-[0.18em] text-brand-charcoal"
          >
            Jadwalkan demo
          </a>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-brand-charcoal text-brand-cream/60">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-8 text-[11px] font-label-md uppercase tracking-[0.14em] md:px-8">
          <span>© {new Date().getFullYear()} Aksaraa Organizer</span>
          <div className="flex gap-6">
            <Link href="/organizer" className="hover:text-brand-cream">Beranda</Link>
            <Link href="/organizer/login" className="hover:text-brand-cream">Login WO</Link>
          </div>
        </div>
      </footer>
    </main>
  )
}
