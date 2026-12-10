import type { Metadata } from "next"
import Link from "next/link"
import { waLink } from "@/lib/contact"
import { OrganizerHeader } from "@/components/organizer-landing/OrganizerHeader"
import { OrganizerFooter } from "@/components/organizer-landing/OrganizerFooter"

export const metadata: Metadata = {
  title: "Studi Kasus | Aksaraa Organizer",
  description:
    "Dua cara melihat Aksaraa Organizer: komunikasi klien yang rapi lewat portal, dan kontrol bisnis lewat dashboard, pembayaran, serta komisi.",
  alternates: { canonical: "https://aksaraa.com/organizer/studi-kasus" },
  openGraph: {
    title: "Studi Kasus | Aksaraa Organizer",
    description: "Pilih cerita yang paling dekat dengan masalah bisnis Anda.",
    url: "https://aksaraa.com/organizer/studi-kasus",
    type: "website",
    images: [{ url: "https://aksaraa.com/og/aksaraa-organizer.jpg", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Studi Kasus | Aksaraa Organizer",
    description: "Dua sudut pandang, satu platform: komunikasi klien dan kontrol bisnis.",
    images: ["https://aksaraa.com/og/aksaraa-organizer.jpg"],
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
      <OrganizerHeader active="studi-kasus" />

      <section className="mx-auto max-w-6xl px-5 pb-10 pt-12 md:px-8 md:pb-14 md:pt-20">
        <p className="font-label-md text-[10px] uppercase tracking-[0.24em] text-brand-terracotta md:text-[11px]">
          Studi kasus · Aksaraa Organizer
        </p>
        <h1 className="mt-4 max-w-3xl font-display-lg text-[34px] leading-[1.06] tracking-[-0.02em] sm:text-[44px] md:text-[56px]">
          Dua sudut pandang, satu platform.
        </h1>
        <p className="mt-4 max-w-2xl text-[14px] leading-7 text-brand-slate md:mt-5 md:text-[16px] md:leading-8">
          Pilih cerita yang paling dekat dengan masalah Anda. Keduanya memakai produk yang sama, hanya dibuka
          dari titik yang berbeda.
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-14 md:px-8 md:pb-20">
        <div className="grid gap-6 md:grid-cols-2">
          {CASES.map((item) => (
            <article
              key={item.href}
              className="flex flex-col overflow-hidden rounded-3xl border border-brand-border bg-white"
            >
              <div className="aspect-[16/10] overflow-hidden border-b border-brand-border bg-[#F2EBE1] p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image}
                  alt={item.alt}
                  className="h-full w-full object-contain object-center"
                  loading="lazy"
                />
              </div>
              <div className="flex flex-1 flex-col p-6 md:p-7">
                <p className="font-label-md text-[9px] uppercase tracking-[0.2em] text-brand-gold md:text-[10px]">
                  {item.tag}
                </p>
                <h2 className="mt-2 font-headline-md text-2xl leading-tight md:text-[28px]">{item.title}</h2>
                <p className="mt-3 text-[13px] leading-6 text-brand-slate md:text-[14px] md:leading-7">{item.body}</p>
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
                  className="mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-brand-terracotta px-5 py-3 font-label-md text-[10px] uppercase tracking-[0.16em] text-white hover:bg-[#9e3b2d]"
                >
                  {item.cta}
                  <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="border-t border-brand-border bg-white">
        <div className="mx-auto max-w-6xl px-5 py-12 md:px-8 md:py-16">
          <div className="grid gap-6 rounded-2xl border border-brand-border bg-brand-cream p-6 md:grid-cols-[1fr_auto] md:items-center md:p-8">
            <div>
              <h2 className="font-headline-md text-2xl md:text-3xl">Ingin melihat dari dekat?</h2>
              <p className="mt-2 text-sm text-brand-slate">
                Demo 20 menit dengan tenant percobaan. Kami tunjukkan website, portal, dan undangan memakai data
                contoh.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/organizer#tema"
                className="inline-flex items-center justify-center rounded-full border border-brand-charcoal/20 px-5 py-3 font-label-md text-[10px] uppercase tracking-[0.16em] hover:bg-white"
              >
                Lihat tema
              </Link>
              <a
                href={waLink("Halo Aksaraa Organizer, saya ingin demo platform.")}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center rounded-full bg-brand-terracotta px-5 py-3 font-label-md text-[10px] uppercase tracking-[0.16em] text-white hover:bg-[#9e3b2d]"
              >
                Jadwalkan demo
              </a>
            </div>
          </div>
        </div>
      </section>

      <OrganizerFooter />
    </main>
  )
}
