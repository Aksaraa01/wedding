"use client"

export type CommissionRow = {
  code: string
  name: string
  percent: number
  max_amount: number
  is_active: boolean
  overridden?: boolean
}

export default function CommissionFields({
  rows,
  onChange,
  disabled = false,
  loading = false,
}: {
  rows: CommissionRow[]
  onChange: (code: string, patch: Partial<CommissionRow>) => void
  disabled?: boolean
  loading?: boolean
}) {
  if (loading) return <p className="text-sm text-on-surface-variant">Memuat komisi…</p>
  if (rows.length === 0) return <p className="text-sm text-on-surface-variant">Belum ada produk komisi.</p>

  return (
    <div className="space-y-2">
      {rows.map((row) => (
        <div key={row.code} className="border border-outline-variant/70 px-3 py-2">
          <div className="flex flex-wrap items-end gap-2">
            <div className="min-w-[140px] flex-1">
              <p className="text-sm font-semibold">{row.name}</p>
              <p className="text-[10px] uppercase tracking-widest text-on-surface-variant">
                {row.code}
                {row.overridden ? " · Khusus" : ""}
              </p>
            </div>
            <label className="block w-20">
              <span className="text-[9px] font-label-md uppercase tracking-widest text-on-surface-variant">Persen</span>
              <input
                type="number"
                min={0}
                max={100}
                value={row.percent}
                disabled={disabled}
                onChange={(e) => onChange(row.code, { percent: Number(e.target.value) })}
                className="mt-1 w-full border border-outline-variant bg-white px-2 py-1.5 text-sm disabled:opacity-60"
              />
            </label>
            <label className="block w-28">
              <span className="text-[9px] font-label-md uppercase tracking-widest text-on-surface-variant">Maks (Rp)</span>
              <input
                type="number"
                min={0}
                value={row.max_amount}
                disabled={disabled}
                onChange={(e) => onChange(row.code, { max_amount: Number(e.target.value) })}
                className="mt-1 w-full border border-outline-variant bg-white px-2 py-1.5 text-sm disabled:opacity-60"
              />
            </label>
            <label className="flex items-center gap-1.5 pb-2 text-[11px]">
              <input
                type="checkbox"
                checked={row.is_active}
                disabled={disabled}
                onChange={(e) => onChange(row.code, { is_active: e.target.checked })}
              />
              Aktif
            </label>
          </div>
        </div>
      ))}
    </div>
  )
}
