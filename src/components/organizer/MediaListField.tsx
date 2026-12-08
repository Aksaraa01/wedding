"use client"

import { useRef, useState } from "react"
import { compressImage } from "@/lib/imageCompress"
import type { WoAttachment } from "@/lib/attachments"

export default function MediaListField({
  value,
  onChange,
  endpoint = "/api/organizer/packages/upload",
  allowVideo = true,
  hint = "Foto/video paket. Maks 2MB gambar, 50MB video.",
}: {
  value: WoAttachment[]
  onChange: (items: WoAttachment[]) => void
  endpoint?: string
  allowVideo?: boolean
  hint?: string
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState("")

  async function upload(file: File) {
    setUploading(true)
    setError("")
    try {
      const isImage = file.type.startsWith("image/")
      const body = isImage ? await compressImage(file, { maxBytes: 1.75 * 1024 * 1024, maxDimension: 2400 }) : file
      const form = new FormData()
      form.append("file", body)
      const res = await fetch(endpoint, { method: "POST", body: form })
      const data = await res.json()
      if (!res.ok || !data.attachment) throw new Error(data.error || "Gagal mengunggah.")
      onChange([...value, data.attachment as WoAttachment])
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ""
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Media paket</span>
        <input
          ref={inputRef}
          type="file"
          accept={allowVideo ? "image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm,video/quicktime" : "image/jpeg,image/png,image/webp,image/avif"}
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
          {uploading ? "Mengunggah…" : "Upload media"}
        </button>
      </div>

      {value.length > 0 && (
        <div className="mt-2 grid grid-cols-3 gap-2">
          {value.map((item, index) => (
            <div key={item.url + index} className="relative border border-brand-border bg-brand-cream">
              {item.kind === "video" ? (
                <video src={item.url} className="w-full aspect-square object-cover" muted />
              ) : (
                <img src={item.url} alt="" className="w-full aspect-square object-cover" />
              )}
              <button
                type="button"
                onClick={() => onChange(value.filter((_, i) => i !== index))}
                className="absolute top-1 right-1 w-6 h-6 bg-brand-terracotta/90 text-white flex items-center justify-center"
                aria-label="Hapus media"
              >
                <span className="material-symbols-outlined text-[14px]">close</span>
              </button>
              <p className="px-1.5 py-1 text-[9px] text-brand-slate truncate">{item.kind}</p>
            </div>
          ))}
        </div>
      )}
      <p className="mt-1 text-[10px] text-brand-slate">{hint}</p>
      {error && <p className="text-[11px] text-red-700 mt-1">{error}</p>}
    </div>
  )
}
