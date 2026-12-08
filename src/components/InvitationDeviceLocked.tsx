// Shown on /w/[slug] when a Terbatas guest link has already been opened on the
// maximum number of devices (wedding_profiles.device_limit). Read-only, no data
// fetches, so the guest never reaches the invitation content.
//
// `variant: "cookie"` covers the cookie-disabled / cookie-blocked case, where
// redirecting again would loop forever.

export default function InvitationDeviceLocked({
  coupleName,
  guestName,
  variant = "locked",
  retryHref,
}: {
  coupleName?: string | null
  guestName?: string | null
  variant?: "locked" | "cookie"
  retryHref?: string
}) {
  const cookieIssue = variant === "cookie"

  return (
    <main className="min-h-screen bg-brand-cream flex items-center justify-center px-6 py-16">
      <div className="max-w-md w-full bg-white border border-surface-variant shadow-sm px-8 py-10 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-cream border border-brand-goldMuted/50">
          <span className="material-symbols-outlined text-[26px] text-brand-terracotta">
            {cookieIssue ? "cookie_off" : "lock"}
          </span>
        </div>

        {coupleName ? (
          <p className="mt-5 text-[10px] tracking-[0.3em] uppercase text-brand-slate">{coupleName}</p>
        ) : (
          <p className="mt-5 text-[10px] tracking-[0.3em] uppercase text-brand-slate">Aksaraa Wedding</p>
        )}

        <div className="w-12 h-px bg-brand-goldMuted mx-auto my-5" />

        <h1 className="font-headline-md text-2xl text-brand-charcoal">
          {cookieIssue ? "Aktifkan Cookie" : "Undangan Terkunci"}
        </h1>

        <p className="mt-4 text-[14px] leading-relaxed text-brand-slate">
          {cookieIssue ? (
            <>
              Browser Anda menolak cookie dari situs ini, jadi undangan belum bisa dibuka.
            </>
          ) : (
            <>
              Tautan undangan tamu ini sudah dibuka di semua perangkat yang diizinkan.
              {guestName ? (
                <>
                  {" "}
                  Untuk tamu <span className="font-semibold text-brand-charcoal">{guestName}</span>,
                </>
              ) : null}{" "}
              silakan hubungi mempelai agar akses perangkat lama direset.
            </>
          )}
        </p>

        {cookieIssue ? (
          <>
            <a
              href={retryHref || "#"}
              className="mt-6 inline-flex w-full min-h-[48px] items-center justify-center gap-2 rounded-full bg-brand-terracotta px-6 py-3.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-brand-terracotta/90"
            >
              <span className="material-symbols-outlined text-[18px]">check_circle</span>
              Buka Undangan
            </a>
            <p className="mt-3 text-[11px] leading-relaxed text-brand-slate/70">
              Tekan tombol ini setelah cookie diizinkan di pengaturan browser.
            </p>

            <details className="group mt-5 border-t border-surface-variant pt-4 text-left">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.15em] text-brand-charcoal">
                Cara mengizinkan cookie
                <span className="material-symbols-outlined text-[18px] text-brand-slate transition-transform group-open:rotate-180">
                  expand_more
                </span>
              </summary>
              <ul className="mt-3 space-y-2 text-[12px] leading-relaxed text-brand-slate">
                <li>
                  <span className="font-semibold text-brand-charcoal">Safari (iPhone/iPad):</span>{" "}
                  Pengaturan → Safari → Privasi &amp; Keamanan → matikan &ldquo;Blokir Semua
                  Cookie&rdquo;.
                </li>
                <li>
                  <span className="font-semibold text-brand-charcoal">Chrome (Android):</span> menu ⋮
                  → Setelan → Situs → Cookie → pilih &ldquo;Izinkan semua cookie&rdquo;.
                </li>
                <li>
                  Mode <span className="font-semibold text-brand-charcoal">Incognito/Private</span>{" "}
                  juga menolak cookie. Buka tautan di tab biasa.
                </li>
                <li>
                  Masih gagal? Tutup browser, buka lagi, lalu tempel tautan undangan dari WhatsApp.
                </li>
              </ul>
            </details>
          </>
        ) : (
          <p className="mt-5 text-[11px] leading-relaxed text-brand-slate/70">
            Demi privasi, satu tautan undangan hanya dapat dibuka di sejumlah perangkat yang
            ditentukan mempelai.
          </p>
        )}
      </div>
    </main>
  )
}
