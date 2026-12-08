"use client"

import { useRef, useState } from "react"
import { compressImage } from "@/lib/imageCompress"

type ImageFieldProps = {
  label: string
  value: string
  onChange: (url: string) => void
  hint?: string
  compact?: boolean
}

export default function ImageField({ label, value, onChange, hint, compact = false }: ImageFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState("")

  async function upload(file: File) {
    setUploading(true)
    setError("")
    try {
      const compressed = await compressImage(file, { maxBytes: 1.75 * 1024 * 1024, maxDimension: 2400 })
      const form = new FormData()
      form.append("file", compressed)
      const res = await fetch("/api/organizer/site/upload", { method: "POST", body: form })
      const data = await res.json()
      if (!res.ok || !data.url) throw new Error(data.error || "Gagal mengunggah gambar.")
      onChange(data.url)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ""
    }
  }

  return (
    <div>
      <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">{label}</span>
      <div className={`mt-1 flex gap-2 ${compact ? "items-center" : "items-start"}`}>
        <div className={`shrink-0 border border-brand-border bg-brand-cream overflow-hidden ${compact ? "w-12 h-12" : "w-20 h-20"}`}>
          {value ? (
            <img src={value} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-brand-slate">
              <span className="material-symbols-outlined text-[20px]">image</span>
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0 space-y-1.5">
          <input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://… atau upload gambar"
            className="w-full border border-brand-border bg-white px-2.5 py-2 text-xs focus:border-brand-terracotta focus:ring-0"
          />
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) upload(file)
              }}
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-1 border border-brand-border bg-white px-2.5 py-1.5 text-[10px] font-label-md uppercase tracking-widest hover:bg-brand-cream disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[14px]">{uploading ? "progress_activity" : "upload"}</span>
              {uploading ? "Mengunggah…" : "Upload"}
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChange("")}
                className="text-[10px] font-label-md uppercase tracking-widest text-red-700 hover:underline"
              >
                Hapus
              </button>
            )}
            {hint && <span className="text-[10px] text-brand-slate">{hint}</span>}
          </div>
          {error && <p className="text-[11px] text-red-700">{error}</p>}
        </div>
      </div>
    </div>
  )
}
