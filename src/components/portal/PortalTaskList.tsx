"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { compressImage } from "@/lib/imageCompress"
import { normalizeAttachments, type WoAttachment } from "@/lib/attachments"

type Task = {
  id: string
  title: string
  due_date: string | null
  status: string
  client_can_complete: boolean
  requires_attachment: boolean
  attachment_prompt: string | null
  client_note: string | null
  client_attachments: unknown
  completed_by: string | null
  client_completed_at: string | null
}

function when(iso: string) {
  return new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
}

export default function PortalTaskList({ profileId, tasks, accent }: { profileId: string; tasks: Task[]; accent: string }) {
  const router = useRouter()
  const [openId, setOpenId] = useState("")
  const [note, setNote] = useState("")
  const [files, setFiles] = useState<WoAttachment[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)

  async function toggle(task: Task) {
    setError("")
    if (task.status === "done") {
      const res = await fetch(`/api/portal/projects/${profileId}/tasks`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task_id: task.id, status: "todo" }),
      })
      const data = await res.json()
      if (!res.ok) setError(data.error || "Gagal memperbarui task.")
      else router.refresh()
      return
    }
    const existing = normalizeAttachments(task.client_attachments)
    if (task.requires_attachment && existing.length === 0) {
      setOpenId(task.id)
      setNote(task.client_note || "")
      setFiles([])
      return
    }
    const res = await fetch(`/api/portal/projects/${profileId}/tasks`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ task_id: task.id, status: "done" }),
    })
    const data = await res.json()
    if (!res.ok) setError(data.error || "Gagal memperbarui task.")
    else router.refresh()
  }

  async function upload(file: File) {
    const isImage = file.type.startsWith("image/")
    const body = isImage ? await compressImage(file, { maxBytes: 1.75 * 1024 * 1024, maxDimension: 2400 }) : file
    const form = new FormData()
    form.append("file", body)
    const res = await fetch(`/api/portal/projects/${profileId}/attachments`, { method: "POST", body: form })
    const data = await res.json()
    if (!res.ok || !data.attachment) throw new Error(data.error || "Gagal mengunggah lampiran.")
    setFiles((prev) => [...prev, data.attachment as WoAttachment])
  }

  async function complete(task: Task) {
    setBusy(true)
    setError("")
    try {
      const res = await fetch(`/api/portal/projects/${profileId}/tasks`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task_id: task.id, status: "done", note, attachments: files }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Gagal menyelesaikan task.")
      setOpenId("")
      setNote("")
      setFiles([])
      router.refresh()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-2">
      {tasks.length === 0 && <p className="text-sm text-[#6b6259]">Belum ada task dari organizer.</p>}
      {tasks.map((task) => {
        const attachments = normalizeAttachments(task.client_attachments)
        const done = task.status === "done"
        return (
          <div key={task.id} className="border border-black/10 bg-white">
            <div className="flex items-start gap-3 px-3 py-2.5">
              <button
                type="button"
                onClick={() => toggle(task)}
                disabled={!task.client_can_complete}
                className="mt-0.5 w-5 h-5 rounded-full border flex items-center justify-center shrink-0 disabled:opacity-50"
                style={done ? { backgroundColor: accent, borderColor: accent } : { borderColor: "rgba(0,0,0,0.2)" }}
                aria-label={done ? "Tandai belum selesai" : "Tandai selesai"}
              >
                {done && <span className="material-symbols-outlined text-[12px] text-white">check</span>}
              </button>
              <div className="min-w-0 flex-1">
                <p className={`text-[13px] ${done ? "line-through text-[#9a9188]" : ""}`}>{task.title}</p>
                <p className="text-[10px] text-[#9a9188]">
                  {task.due_date ? `Tenggat ${when(task.due_date)} · ` : ""}
                  {task.client_can_complete ? (done ? "Selesai oleh klien" : "Bisa Anda checklist") : "Dikelola organizer"}
                  {task.requires_attachment ? " · wajib lampiran" : ""}
                </p>
                {task.client_note && <p className="mt-1 text-[11px] text-[#6b6259]">Catatan: {task.client_note}</p>}
                {attachments.length > 0 && (
                  <div className="mt-1 flex flex-wrap gap-2">
                    {attachments.map((a) => (
                      <a key={a.url} href={a.url} target="_blank" rel="noreferrer" className="text-[10px] underline">
                        {a.kind === "image" ? "🖼" : a.kind === "video" ? "🎬" : "📄"} {a.name}
                      </a>
                    ))}
                  </div>
                )}
                {openId === task.id && (
                  <div className="mt-2 border border-black/10 bg-[#FBF8F3] p-3 space-y-2">
                    <p className="text-[11px] text-[#6b6259]">{task.attachment_prompt || "Lampiran wajib diunggah sebelum task ini diselesaikan."}</p>
                    <input
                      ref={inputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm,video/quicktime,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0]
                        if (!file) return
                        setBusy(true)
                        try { await upload(file) } catch (err) { setError((err as Error).message) } finally { setBusy(false); if (inputRef.current) inputRef.current.value = "" }
                      }}
                    />
                    <button type="button" onClick={() => inputRef.current?.click()} disabled={busy} className="w-full border border-black/20 bg-white px-2.5 py-2 text-[10px] font-label-md uppercase tracking-widest disabled:opacity-50">
                      {busy ? "Mengunggah…" : "Upload lampiran"}
                    </button>
                    {files.length > 0 && <p className="text-[10px] text-[#6b6259]">{files.length} lampiran siap</p>}
                    <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder="Catatan (opsional)" className="w-full border border-black/15 bg-white px-2 py-1.5 text-[12px]" />
                    <div className="grid grid-cols-2 gap-2">
                      <button type="button" onClick={() => complete(task)} disabled={busy} className="px-3 py-2 text-[10px] font-label-md uppercase tracking-widest text-white disabled:opacity-50" style={{ backgroundColor: accent }}>Selesaikan</button>
                      <button type="button" onClick={() => setOpenId("")} className="border border-black/20 px-3 py-2 text-[10px] font-label-md uppercase tracking-widest">Batal</button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )
      })}
      {error && <p className="text-[12px] text-red-700">{error}</p>}
    </div>
  )
}
