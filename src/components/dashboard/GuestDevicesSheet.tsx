"use client"

// Bottom sheet (mobile) / centred modal (desktop) listing the devices that hold
// a slot for one guest, with the per-guest reset. Kept separate from the
// qr-guestbook page because that file is already large.

export type GuestDevice = {
  id: string
  guest_id: string | null
  /** "iPhone · Safari"; null when the browser reported nothing useful. */
  label: string | null
  created_at: string
  last_seen_at: string
}

function formatDate(value: string): string {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return "-"
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
}

export default function GuestDevicesSheet({
  open,
  guestName,
  devices,
  limit,
  busy,
  onClose,
  onReset,
}: {
  open: boolean
  guestName: string
  devices: GuestDevice[]
  limit: number
  busy: boolean
  onClose: () => void
  onReset: () => void
}) {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-sm bg-white rounded-t-3xl sm:rounded-2xl border border-[#E2D9CF] shadow-2xl max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden flex justify-center pt-3">
          <span className="w-10 h-1 rounded-full bg-[#D1C7BD]" />
        </div>

        <div className="p-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-[#F5EFE6] flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[#B34E3F] text-[20px]">devices</span>
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-headline-md text-[17px] font-medium text-[#2C2A29] truncate">
                Perangkat {guestName}
              </h3>
              <p className="font-body-md text-[12px] text-on-surface-variant">
                {devices.length} dari {limit} perangkat terpakai
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup"
              className="w-8 h-8 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-[#F5EFE6] transition-colors shrink-0"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          <ul className="mt-4 divide-y divide-[#E2D9CF] border-y border-[#E2D9CF]">
            {devices.length === 0 ? (
              <li className="py-4 font-body-md text-[12px] text-on-surface-variant">
                Belum ada perangkat yang membuka tautan tamu ini.
              </li>
            ) : (
              devices.map((device, index) => (
                <li key={device.id} className="py-3 flex items-center gap-3">
                  <span className="material-symbols-outlined text-[18px] text-[#B34E3F]">smartphone</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-body-md text-[13px] text-[#2C2A29] truncate">
                        {device.label || `Dibuka ${formatDate(device.created_at)}`}
                      </p>
                      {index === 0 && (
                        <span className="shrink-0 inline-flex items-center rounded-full bg-[#F5EFE6] px-2 py-0.5 font-label-md text-[9px] uppercase tracking-wider text-[#8B6F2A]">
                          Pertama
                        </span>
                      )}
                    </div>
                    {device.label && (
                      <p className="font-body-md text-[11px] text-on-surface-variant">
                        Dibuka {formatDate(device.created_at)}
                      </p>
                    )}
                  </div>
                </li>
              ))
            )}
          </ul>

          <div className="mt-4 rounded-xl border border-[#E2D9CF] bg-[#FAF7F2] p-3">
            <p className="font-label-md text-[10px] uppercase tracking-widest text-[#8B6F2A]">
              Yang terjadi setelah reset
            </p>
            <p className="mt-1 font-body-md text-[12px] leading-relaxed text-on-surface-variant">
              Semua perangkat tamu ini dikeluarkan. Kuota kembali kosong, jadi tamu bisa membuka
              tautannya lagi dari perangkat mana pun.
            </p>
          </div>

          <p className="mt-3 font-label-md text-[10px] uppercase tracking-widest text-on-surface-variant">
            Pakai reset kalau
          </p>
          <ul className="mt-1 space-y-1 font-body-md text-[12px] leading-relaxed text-on-surface-variant">
            <li>• Tamu terkunci setelah ganti HP atau menghapus data browser.</li>
            <li>• Tautan salah kirim ke orang lain.</li>
          </ul>

          <p className="mt-2 font-body-md text-[11px] leading-relaxed text-on-surface-variant/80">
            Alamat tautan tidak berubah. Kalau tautan sudah tersebar, gunakan
            &ldquo;Tutup semua akses&rdquo; di kartu Keamanan Undangan.
          </p>

          <button
            type="button"
            onClick={onReset}
            disabled={busy || devices.length === 0}
            className="mt-4 w-full py-3 min-h-[44px] rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] text-[#B91C1C] font-label-md text-[11px] uppercase tracking-widest hover:bg-[#FEE2E2] transition-colors disabled:opacity-40"
          >
            {busy ? "Memproses..." : "Reset perangkat tamu ini"}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="mt-2 w-full py-3 min-h-[44px] rounded-xl border border-[#E2D9CF] text-[#2C2A29] font-label-md text-[11px] uppercase tracking-widest hover:bg-[#F5EFE6] transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  )
}
