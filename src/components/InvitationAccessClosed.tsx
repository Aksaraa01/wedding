// Shown on /w/[slug] when the couple pressed "Tutup semua akses"
// (wedding_profiles.device_access_closed_at). Read-only, no data fetches.

export default function InvitationAccessClosed({ coupleName }: { coupleName?: string | null }) {
  return (
    <main className="min-h-screen bg-brand-cream flex items-center justify-center px-6 py-16">
      <div className="max-w-md w-full bg-white border border-surface-variant shadow-sm px-8 py-10 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-cream border border-brand-goldMuted/50">
          <span className="material-symbols-outlined text-[26px] text-brand-terracotta">do_not_disturb_on</span>
        </div>

        {coupleName ? (
          <p className="mt-5 text-[10px] tracking-[0.3em] uppercase text-brand-slate">{coupleName}</p>
        ) : (
          <p className="mt-5 text-[10px] tracking-[0.3em] uppercase text-brand-slate">Aksaraa Wedding</p>
        )}

        <div className="w-12 h-px bg-brand-goldMuted mx-auto my-5" />

        <h1 className="font-headline-md text-2xl text-brand-charcoal">Akses Undangan Ditutup</h1>

        <p className="mt-4 text-[14px] leading-relaxed text-brand-slate">
          Mempelai menutup akses undangan untuk sementara. Silakan coba beberapa saat lagi, atau
          hubungi mempelai secara langsung.
        </p>
      </div>
    </main>
  )
}
