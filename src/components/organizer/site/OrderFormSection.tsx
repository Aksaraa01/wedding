"use client"

import {
  CUSTOM_FIELD_PREFIX,
  defaultOrderFormFields,
  slugifyFieldLabel,
  type OrderFormField,
} from "@/lib/orderFormConfig"
import type { SiteEditorContext } from "./types"

export default function OrderFormSection({ ctx }: { ctx: SiteEditorContext }) {
  const { content, mobileSection, patchContent, org } = ctx

  const setFields = (updater: (fields: OrderFormField[]) => OrderFormField[]) => {
    patchContent((c) => ({ ...c, orderForm: { fields: updater(c.orderForm?.fields || []) } }))
  }

  const update = (index: number, patch: Partial<OrderFormField>) => {
    setFields((fields) => fields.map((field, i) => (i === index ? { ...field, ...patch } : field)))
  }

  const add = () => {
    setFields((fields) => {
      const label = "Field baru"
      const key = slugifyFieldLabel(label, fields.map((field) => field.key))
      return [...fields, { key, label, type: "text", required: false, enabled: true }]
    })
  }

  const remove = (index: number) => {
    setFields((fields) => fields.filter((_, i) => i !== index))
  }

  const fields = content.orderForm?.fields || []

  return (
    <section className={`border border-brand-border bg-white p-5 space-y-3 ${mobileSection === "form" ? "block" : "hidden"}`}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-headline-sm text-xl">Form Order</h2>
          <p className="mt-0.5 text-[10px] text-brand-slate">
            Field yang diisi klien di lembar pesanan. Nama pemesan, nomor WhatsApp, dan tanggal acara selalu wajib.
          </p>
        </div>
        <button type="button" onClick={add} className="inline-flex shrink-0 items-center gap-1 border border-brand-border px-2.5 py-1.5 text-[10px] font-label-md uppercase tracking-widest hover:bg-brand-cream">
          <span className="material-symbols-outlined text-[14px]">add</span> Tambah
        </button>
      </div>

      {fields.length === 0 && (
        <p className="border border-dashed border-brand-border px-3 py-4 text-center text-[11px] text-brand-slate">
          Belum ada field. Klik “Tambah” untuk membuat field khusus.
        </p>
      )}

      <div className="space-y-2">
        {fields.map((field, index) => {
          const isCustom = field.key.startsWith(CUSTOM_FIELD_PREFIX)
          return (
            <div key={field.key} className="space-y-2 border border-brand-border p-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  value={field.label}
                  onChange={(e) => update(index, { label: e.target.value })}
                  className="min-w-0 flex-1 border border-brand-border px-2 py-1.5 text-xs"
                  placeholder="Label field"
                />
                <select
                  value={field.type}
                  onChange={(e) => update(index, { type: e.target.value as OrderFormField["type"] })}
                  disabled={!isCustom}
                  className="border border-brand-border bg-white px-2 py-1.5 text-xs disabled:opacity-60"
                >
                  <option value="text">Teks</option>
                  <option value="number">Angka</option>
                  <option value="textarea">Teks panjang</option>
                </select>
                {isCustom && (
                  <button type="button" onClick={() => remove(index)} className="flex h-8 w-8 items-center justify-center border border-brand-border text-red-700 hover:bg-red-50" aria-label="Hapus field">
                    <span className="material-symbols-outlined text-[16px]">delete</span>
                  </button>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-4 text-[10px] text-brand-slate">
                <label className="inline-flex items-center gap-1.5">
                  <input type="checkbox" checked={field.enabled} onChange={(e) => update(index, { enabled: e.target.checked })} className="h-3.5 w-3.5 accent-[#8d4d39]" />
                  Tampilkan
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input type="checkbox" checked={field.required} onChange={(e) => update(index, { required: e.target.checked })} className="h-3.5 w-3.5 accent-[#8d4d39]" />
                  Wajib diisi
                </label>
                <span className="ml-auto font-mono text-[9px] text-brand-slate/70">{field.key}</span>
              </div>
            </div>
          )
        })}
      </div>

      <button
        type="button"
        onClick={() => setFields(() => defaultOrderFormFields(org.vertical))}
        className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate underline"
      >
        Kembalikan field bawaan
      </button>
    </section>
  )
}
