"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { getOrganizerHostSlugClient } from "@/lib/woHosts"

export default function PortalLoginForm({ slug, orgName, accent }: { slug: string; orgName: string; accent: string }) {
  const router = useRouter()
  const [phone, setPhone] = useState("")
  const [pin, setPin] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, pin, org_slug: slug }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Nomor atau PIN tidak sesuai.")
        return
      }
      // A fresh account can exist before it has any project; land on the
      // portal root instead of a link built from a missing profile id.
      const onOrgHost = Boolean(getOrganizerHostSlugClient())
      const profileId = data.wedding_profile_id ? String(data.wedding_profile_id) : ""
      router.push(
        profileId
          ? onOrgHost
            ? `/portal/${profileId}`
            : `/portal/${slug}/${profileId}`
          : `/portal/${slug}`,
      )
    } catch {
      setError("Terjadi kesalahan. Silakan coba lagi.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <label className="block">
        <span className="text-[10px] font-label-md uppercase tracking-[0.16em] text-[#6b6259]">Nomor WhatsApp</span>
        <input value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1 w-full border border-black/15 bg-white px-3 py-3 text-sm focus:outline-none" placeholder="0812…" required />
      </label>
      <label className="block">
        <span className="text-[10px] font-label-md uppercase tracking-[0.16em] text-[#6b6259]">PIN 6 digit</span>
        <input value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" className="mt-1 w-full border border-black/15 bg-white px-3 py-3 text-center font-mono text-xl tracking-[0.5em] focus:outline-none" placeholder="••••••" required />
      </label>
      {error && <p className="border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <button type="submit" disabled={loading} className="w-full py-3 text-[11px] font-label-md uppercase tracking-[0.16em] text-white disabled:opacity-50" style={{ backgroundColor: accent }}>
        {loading ? "Memeriksa…" : `Masuk ke portal ${orgName}`}
      </button>
    </form>
  )
}
