import Link from "next/link"

export default function OrganizerNotFound() {
  return (
    <main className="min-h-screen bg-brand-cream text-brand-charcoal flex items-center justify-center px-5 text-center">
      <div>
        <p className="font-label-md text-[10px] uppercase tracking-[0.22em] text-brand-terracotta mb-3">Aksaraa Organizer</p>
        <h1 className="font-headline-md text-3xl">Halaman tidak ditemukan.</h1>
        <p className="mt-3 text-sm text-brand-slate max-w-sm mx-auto">Halaman organizer yang Anda cari tidak tersedia atau sudah dipindahkan.</p>
        <Link href="/organizer" className="mt-6 inline-block bg-brand-charcoal text-brand-cream px-5 py-2.5 text-[10px] font-label-md uppercase tracking-widest">Kembali ke landing organizer</Link>
      </div>
    </main>
  )
}
