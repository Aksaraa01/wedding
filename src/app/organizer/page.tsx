import type { Metadata } from "next"
import Link from "next/link"
import { waLink } from "@/lib/contact"
import { WO_THEMES, WO_THEME_IDS } from "@/lib/woThemes"

export const metadata: Metadata = {
  title: "Aksaraa Organizer | Website, Client Portal & Undangan untuk Wedding Organizer, Salon & Photography",
  description:
    "Platform untuk wedding organizer, salon, dan studio fotografi: website sendiri, paket, status proyek yang bisa dilihat klien, dan undangan digital dengan branding organizer Anda.",
  alternates: { canonical: "https://aksaraa.com/organizer" },
  openGraph: {
    title: "Aksaraa Organizer | Platform untuk Wedding Organizer, Salon & Photography",
    description: "Website, client portal, dan undangan digital white-label dalam satu platform.",
    url: "https://aksaraa.com/organizer",
    type: "website",
  },
}

const FEATURES = [
  { icon: "public", title: "Website organizer", body: "Tema siap pakai, paket, portfolio, dan form inquiry. Alamat website bisa dibagikan dalam hitungan menit." },
  { icon: "dashboard", title: "Client portal", body: "Klien login dengan nomor WhatsApp dan PIN untuk melihat status, timeline, task, paket, dan link undangan." },
  { icon: "view_timeline", title: "Status yang transparan", body: "Update tahap proyek, progress, dan catatan. Klien hanya melihat apa yang Anda izinkan." },
  { icon: "local_offer", title: "Paket & harga", body: "Buat paket sendiri, atur inclusion, dan assign ke proyek. Harga organizer terpisah dari biaya Aksaraa." },
  { icon: "group", title: "Tim & role", body: "Owner, admin, planner, finance, dan viewer. Setiap anggota hanya melihat data organisasinya." },
  { icon: "favorite", title: "Undangan white-label", body: "Undangan, RSVP, QR check-in, wish wall, dan galeri tamu Aksaraa dengan branding organizer Anda." },
]

const FLOW = [
  { step: "01", title: "Aksaraa membuatkan tenant", body: "Tim Aksaraa menyiapkan organisasi, website, dan akun owner. Anda menerima link aktivasi." },
  { step: "02", title: "Owner mengatur brand & paket", body: "Upload logo, pilih tema, isi paket dan kontak. Website langsung bisa dipublikasikan." },
  { step: "03", title: "Tambah klien & proyek", body: "Masukkan data pasangan, tanggal, dan paket. Klien menerima akses portal." },
  { step: "04", title: "Update status, klien tenang", body: "Setiap progres muncul di portal klien. Undangan digital mengikuti branding organizer." },
]

const PLANS = [
  { name: "Starter", projects: "5 proyek aktif", for: "Studio kecil / baru mulai", highlight: false },
  { name: "Growth", projects: "25 proyek aktif", for: "WO dengan tim tetap", highlight: true },
  { name: "Enterprise", projects: "100+ proyek aktif", for: "WO multi-kota / franchise", highlight: false },
]

export default function OrganizerLandingPage() {
  return (
    <main className="bg-brand-cream text-brand-charcoal pb-20 lg:pb-0">
      <header className="sticky top-0 z-40 border-b border-brand-border bg-brand-cream/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-5 md:px-8 h-16 flex items-center justify-between gap-3">
          <Link href="/organizer" className="flex items-center gap-2 min-w-0">
            <span className="w-8 h-8 shrink-0 rounded-md bg-brand-charcoal text-brand-cream flex items-center justify-center font-display-lg text-lg">A</span>
            <span className="font-label-md text-[10px] sm:text-[11px] uppercase tracking-[0.18em] sm:tracking-[0.22em] truncate">Aksaraa Organizer</span>
          </Link>
          <nav className="hidden md:flex items-center gap-7 text-[12px] font-label-md uppercase tracking-[0.16em] text-brand-slate">
            <a href="#fitur">Fitur</a>
            <a href="#tema">Tema</a>
            <a href="#alur">Cara kerja</a>
            <a href="#harga">Harga</a>
            <Link href="/organizer/studi-kasus">Studi kasus</Link>
          </nav>
          <div className="flex items-center gap-2 shrink-0">
            <Link href="/organizer/login" className="hidden lg:inline-flex border border-brand-charcoal/20 px-4 py-2 text-[11px] font-label-md uppercase tracking-[0.16em] hover:bg-white">
              Masuk
            </Link>
            <a href={waLink("Halo Aksaraa Organizer, saya ingin menjadwalkan demo untuk bisnis kami.")} target="_blank" rel="noreferrer" className="hidden md:inline-flex bg-brand-terracotta text-white px-4 py-2 text-[11px] font-label-md uppercase tracking-[0.16em] hover:bg-[#7a3f2e]">
              Jadwalkan demo
            </a>
            <details className="relative md:hidden">
              <summary className="list-none [&::-webkit-details-marker]:hidden w-10 h-10 border border-brand-charcoal/20 flex items-center justify-center select-none" aria-label="Menu">
                <span className="material-symbols-outlined text-[20px]">menu</span>
              </summary>
              <div className="absolute right-0 top-12 w-56 border border-brand-border bg-brand-cream p-2 shadow-xl">
                <a href="#fitur" className="block px-3 py-2 text-[10px] font-label-md uppercase tracking-[0.14em]">Fitur</a>
                <a href="#tema" className="block px-3 py-2 text-[10px] font-label-md uppercase tracking-[0.14em]">Tema</a>
                <a href="#alur" className="block px-3 py-2 text-[10px] font-label-md uppercase tracking-[0.14em]">Cara kerja</a>
                <a href="#harga" className="block px-3 py-2 text-[10px] font-label-md uppercase tracking-[0.14em]">Harga</a>
                <Link href="/organizer/studi-kasus" className="block px-3 py-2 text-[10px] font-label-md uppercase tracking-[0.14em]">Studi kasus</Link>
                <Link href="/organizer/login" className="mt-1 block border-t border-brand-border px-3 py-2.5 text-[10px] font-label-md uppercase tracking-[0.14em]">Masuk</Link>
                <a href={waLink("Halo Aksaraa Organizer, saya ingin demo platform untuk bisnis kami.")} target="_blank" rel="noreferrer" className="mt-1 block bg-brand-terracotta px-3 py-2.5 text-center text-[10px] font-label-md uppercase tracking-[0.14em] text-white">Jadwalkan demo</a>
              </div>
            </details>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-brand-border">
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[46%] bg-[#F3ECE1] lg:block" aria-hidden />
        <div className="relative mx-auto max-w-6xl px-5 md:px-8 pt-10 md:pt-20 pb-10 md:pb-20 grid lg:grid-cols-[0.98fr_1.02fr] gap-8 lg:gap-14 items-center">
          <div className="min-w-0">
            <p className="font-label-md text-[9px] md:text-[11px] uppercase tracking-[0.2em] md:tracking-[0.24em] text-brand-terracotta mb-3 md:mb-4">Platform untuk wedding organizer, salon & photography</p>
            <h1 className="font-display-lg text-[36px] leading-[1.06] sm:text-[42px] md:text-[58px] tracking-[-0.025em] max-w-[620px] break-words">
              Website, portal klien, dan undangan digital dalam <em className="font-headline-md italic text-brand-terracotta">satu brand.</em>
            </h1>
            <p className="mt-4 md:mt-6 max-w-xl text-[14px] md:text-[16px] leading-7 md:leading-8 text-brand-slate break-words">
              Website sendiri, back office untuk proyek dan paket, portal klien yang transparan, serta undangan digital dengan branding bisnis Anda.
            </p>
            <div className="cta-stack mt-6 md:mt-7">
              <a href={waLink("Halo Aksaraa Organizer, saya ingin demo platform untuk bisnis kami.")} target="_blank" rel="noreferrer" className="bg-brand-charcoal text-brand-cream px-6 py-3 font-label-md text-[11px] uppercase tracking-[0.18em] hover:bg-black">
                Minta demo
              </a>
              <Link href="/organizer/login" className="border border-brand-charcoal/20 px-6 py-3 font-label-md text-[11px] uppercase tracking-[0.18em] hover:bg-white">
                Masuk ke back office
              </Link>
            </div>
            <div className="mt-6 md:mt-7 flex flex-wrap gap-x-6 gap-y-2 text-[10px] font-label-md uppercase tracking-[0.14em] text-brand-slate">
              <span>✓ 3 tema siap pakai</span>
              <span>✓ Portal status klien</span>
              <span>✓ Undangan digital</span>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 bg-brand-goldMuted/20 blur-3xl" aria-hidden />
            <div className="relative space-y-3">
              <div className="overflow-hidden border border-brand-border bg-white shadow-[0_24px_60px_-30px_rgba(26,24,23,0.35)]">
                <div className="flex items-center gap-1.5 border-b border-brand-border px-3 py-2">
                  <span className="w-2 h-2 rounded-full bg-[#E5A08C]" />
                  <span className="w-2 h-2 rounded-full bg-[#E7C88A]" />
                  <span className="w-2 h-2 rounded-full bg-[#A8C5A1]" />
                  <span className="ml-2 text-[9px] uppercase tracking-widest text-brand-slate">ever-after.aksaraa.com</span>
                  <span className="ml-auto text-[9px] uppercase tracking-widest text-brand-slate">Live</span>
                </div>
                <div className="relative">
                  <img src={WO_THEMES.editorial.previewImage} alt="Contoh website organizer" className="w-full aspect-[16/10] object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                  <div className="absolute inset-x-0 top-0 flex items-center justify-between px-4 py-3 text-[9px] font-label-md uppercase tracking-[0.18em] text-white/90">
                    <span>Ever After</span>
                    <span className="hidden sm:inline">Tentang · Paket · Portfolio · Kontak</span>
                  </div>
                  <div className="absolute inset-x-0 bottom-0 p-4 md:p-5 text-white">
                    <p className="text-[9px] uppercase tracking-[0.2em] text-white/70">Jakarta · Bali</p>
                    <p className="font-headline-sm text-lg md:text-2xl leading-tight mt-1">Merancang hari yang tak terlupakan.</p>
                    <span className="mt-3 inline-block border border-white/50 px-3 py-1.5 text-[9px] uppercase tracking-[0.16em]">Lihat portfolio</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-[1.15fr_0.85fr] gap-3">
                <div className="border border-brand-border bg-white p-4 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[9px] uppercase tracking-widest text-brand-slate">Portal klien</p>
                    <span className="text-[9px] uppercase tracking-widest text-emerald-700">Aktif</span>
                  </div>
                  <p className="font-headline-sm text-lg mt-1">Alya & Dimas</p>
                  <p className="text-[10px] text-brand-slate">12 September 2026</p>
                  <div className="mt-3 h-1.5 bg-brand-goldMuted/35"><div className="h-full w-[60%] bg-brand-terracotta" /></div>
                  <div className="mt-1 flex items-center justify-between text-[9px] uppercase tracking-widest text-brand-slate">
                    <span>Desain & Undangan</span><span>60%</span>
                  </div>
                  <div className="mt-3 space-y-1.5 border-t border-brand-border pt-3">
                    {["Konsultasi", "Booking & DP", "Konsep & Vendor"].map((s) => (
                      <div key={s} className="flex items-center gap-2 text-[10px]">
                        <span className="w-3 h-3 rounded-full bg-emerald-500" />
                        <span>{s}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="relative overflow-hidden bg-[#1A1817] p-3 text-brand-cream shadow-sm">
                  <p className="text-[9px] uppercase tracking-widest text-brand-cream/60">Undangan white-label</p>
                  <div className="mx-auto mt-3 w-[120px] sm:w-[136px] rounded-[22px] border-[5px] border-[#33302c] bg-white overflow-hidden shadow-2xl">
                    <img src="/templates/love-line/thumbnail.webp" alt="Contoh undangan digital" className="w-full aspect-[9/19] object-cover" />
                  </div>
                  <p className="mt-3 text-center text-[9px] text-brand-cream/60">Dipersembahkan oleh Ever After</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="fitur" className="border-y border-brand-border bg-white">
        <div className="mx-auto max-w-6xl px-5 md:px-8 py-16 md:py-20">
          <div className="max-w-2xl">
            <p className="font-label-md text-[11px] uppercase tracking-[0.24em] text-brand-terracotta mb-3">Yang organizer dapatkan</p>
            <h2 className="font-headline-md text-3xl md:text-4xl">Bukan hanya undangan. Ini back office bisnis Anda.</h2>
          </div>
          <div className="mt-10 grid gap-px bg-brand-border border border-brand-border md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="bg-white p-6">
                <span className="material-symbols-outlined text-brand-terracotta text-[26px]">{f.icon}</span>
                <h3 className="font-headline-sm text-xl mt-4">{f.title}</h3>
                <p className="mt-2 text-sm leading-6 text-brand-slate">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="tema" className="mx-auto max-w-6xl px-5 md:px-8 py-16 md:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="font-label-md text-[11px] uppercase tracking-[0.24em] text-brand-terracotta mb-3">Tiga tema awal</p>
            <h2 className="font-headline-md text-3xl md:text-4xl">Website yang terasa milik Anda.</h2>
          </div>
          <p className="max-w-sm text-sm leading-6 text-brand-slate">Pilih tema, isi konten, toggle section, lalu publikasikan. Tidak perlu coding dan tidak perlu menunggu desainer.</p>
        </div>
        <div className="mt-8 grid grid-cols-3 gap-2 md:gap-5">
          {WO_THEME_IDS.map((id) => {
            const theme = WO_THEMES[id]
            return (
              <article key={id} className="border border-brand-border bg-white">
                <img src={theme.previewImage} alt={theme.name} className="w-full aspect-[4/3] object-cover" />
                <div className="p-2 md:p-5">
                  <h3 className="font-headline-sm text-[11px] md:text-xl leading-tight">{theme.name}</h3>
                  <p className="mt-1.5 hidden md:block text-[11px] md:text-sm leading-5 md:leading-6 text-brand-slate">{theme.description}</p>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <section id="alur" className="border-y border-brand-border bg-[#F6F0E6]">
        <div className="mx-auto max-w-6xl px-5 md:px-8 py-16 md:py-20">
          <p className="font-label-md text-[11px] uppercase tracking-[0.24em] text-brand-terracotta mb-3">Cara kerja</p>
          <h2 className="font-headline-md text-3xl md:text-4xl max-w-xl">Dari onboarding ke klien pertama dalam satu hari.</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-4">
            {FLOW.map((f) => (
              <div key={f.step} className="border-t-2 border-brand-terracotta pt-4">
                <p className="font-display-lg text-4xl text-brand-terracotta/30">{f.step}</p>
                <h3 className="font-headline-sm text-lg mt-2">{f.title}</h3>
                <p className="mt-2 text-sm leading-6 text-brand-slate">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="harga" className="mx-auto max-w-6xl px-5 md:px-8 py-16 md:py-20">
        <div className="max-w-2xl">
          <p className="font-label-md text-[11px] uppercase tracking-[0.24em] text-brand-terracotta mb-3">Harga</p>
          <h2 className="font-headline-md text-3xl md:text-4xl">Bayar per proyek. Tanpa biaya tersembunyi.</h2>
          <p className="mt-4 text-sm leading-6 text-brand-slate">Setiap proyek mendapat website, portal klien, dan akses fitur undangan sesuai paket. Hubungi kami untuk penawaran sesuai volume organizer Anda.</p>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {PLANS.map((p) => (
            <div key={p.name} className={`border p-6 ${p.highlight ? "border-brand-terracotta bg-white shadow-lg" : "border-brand-border bg-white"}`}>
              {p.highlight && <p className="font-label-md text-[10px] uppercase tracking-[0.18em] text-brand-terracotta mb-2">Paling populer</p>}
              <h3 className="font-headline-md text-2xl">{p.name}</h3>
              <p className="mt-1 text-sm text-brand-slate">{p.projects}</p>
              <p className="mt-4 text-sm leading-6 text-brand-slate">{p.for}</p>
              <a href={waLink(`Halo Aksaraa Organizer, saya ingin penawaran plan ${p.name}.`)} target="_blank" rel="noreferrer" className="mt-6 block text-center bg-brand-charcoal text-brand-cream px-4 py-3 text-[11px] font-label-md uppercase tracking-[0.16em] hover:bg-black">
                Minta penawaran
              </a>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-brand-border bg-brand-charcoal text-brand-cream">
        <div className="mx-auto max-w-6xl px-5 md:px-8 py-14 flex flex-wrap items-center justify-between gap-6">
          <div>
            <h2 className="font-headline-md text-2xl md:text-3xl">Siap membawa organizer Anda ke Aksaraa?</h2>
            <p className="mt-2 text-sm text-brand-cream/70">Demo 20 menit. Kami siapkan tenant percobaan dengan data contoh.</p>
          </div>
          <a href={waLink("Halo Aksaraa Organizer, saya ingin demo platform.")} target="_blank" rel="noreferrer" className="bg-brand-cream text-brand-charcoal px-6 py-3 font-label-md text-[11px] uppercase tracking-[0.18em]">
            Jadwalkan demo
          </a>
        </div>
      </section>

      <footer className="bg-brand-charcoal text-brand-cream/60 border-t border-white/10">
        <div className="mx-auto max-w-6xl px-5 md:px-8 py-8 flex flex-wrap items-center justify-between gap-3 text-[11px] font-label-md uppercase tracking-[0.14em]">
          <span>© {new Date().getFullYear()} Aksaraa Organizer</span>
          <div className="flex gap-6">
            <Link href="/" className="hover:text-brand-cream">Aksaraa Wedding</Link>
            <Link href="/organizer/studi-kasus" className="hover:text-brand-cream">Studi kasus</Link>
            <Link href="/organizer/login" className="hover:text-brand-cream">Login WO</Link>
          </div>
        </div>
      </footer>

      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-brand-border bg-brand-cream/95 backdrop-blur p-3 grid grid-cols-2 gap-2" style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}>
        <Link href="/organizer/login" className="border border-brand-charcoal/20 px-4 py-2.5 text-center text-[10px] font-label-md uppercase tracking-[0.14em]">Masuk</Link>
        <a href={waLink("Halo Aksaraa Organizer, saya ingin demo platform untuk bisnis kami.")} target="_blank" rel="noreferrer" className="bg-brand-terracotta px-4 py-2.5 text-center text-[10px] font-label-md uppercase tracking-[0.14em] text-white">Jadwalkan demo</a>
      </div>
    </main>
  )
}
