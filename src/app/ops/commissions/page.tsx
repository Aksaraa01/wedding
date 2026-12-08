"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import PageTheme from "@/components/PageTheme"
import OpsHeader from "@/components/ops/OpsHeader"

type Employee = { id: string; name: string; role: string }
type Setting = { code: string; name: string; percent: number; max_amount: number; is_active: boolean; overridden?: boolean }
type Org = { id: string; name: string }

export default function OpsCommissionsPage() {
  const router = useRouter()
  const [employee, setEmployee] = useState<Employee | null>(null)
  const [settings, setSettings] = useState<Setting[]>([])
  const [orgs, setOrgs] = useState<Org[]>([])
  const [orgId, setOrgId] = useState("")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState("")
  const [note, setNote] = useState("")

  useEffect(() => {
    if (typeof window === "undefined") return
    const raw = sessionStorage.getItem("ops_employee")
    if (!raw) {
      router.replace("/ops/login")
      return
    }
    const emp = JSON.parse(raw) as Employee
    if (!["admin", "sales"].includes(emp.role)) {
      router.replace("/ops")
      return
    }
    setEmployee(emp)
  }, [router])

  async function load() {
    setLoading(true)
    const query = orgId ? `?organization_id=${encodeURIComponent(orgId)}` : ""
    const res = await fetch(`/api/ops/commissions${query}`, { cache: "no-store" })
    const data = await res.json()
    setSettings(data.settings || [])
    setLoading(false)
  }

  useEffect(() => {
    if (!employee) return
    fetch("/api/ops/organizations", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => setOrgs(data?.organizations || []))
      .catch(() => null)
  }, [employee])

  useEffect(() => {
    if (employee) load()
  }, [employee, orgId])

  function update(code: string, patch: Partial<Setting>) {
    setSettings((rows) => rows.map((row) => (row.code === code ? { ...row, ...patch } : row)))
  }

  async function save(row: Setting) {
    setSaving(row.code)
    setNote("")
    try {
      const res = await fetch("/api/ops/commissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...row, organization_id: orgId || undefined }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan")
      setNote(`Komisi ${row.name} disimpan.`)
    } catch (e) {
      setNote((e as Error).message)
    } finally {
      setSaving("")
    }
  }

  return (
    <>
      <PageTheme mode="light" />
      {employee && <OpsHeader employee={employee} activeKey="commissions" />}
      <main className="pt-28 pb-20 px-4 md:px-8 max-w-5xl mx-auto">
        <p className="font-label-md text-[11px] uppercase tracking-[0.2em] text-secondary mb-2">Aksaraa Organizer</p>
        <h1 className="font-headline-md text-3xl md:text-4xl">Komisi organizer</h1>
        <p className="mt-2 max-w-2xl text-sm text-on-surface-variant">
          Atur komisi default untuk semua organizer, atau pilih organizer untuk override khusus.
          Harga jual tetap mengikuti harga resmi.
        </p>
        <label className="mt-5 block max-w-sm">
          <span className="text-[10px] font-label-md uppercase tracking-widest text-on-surface-variant">Berlaku untuk</span>
          <select
            value={orgId}
            onChange={(e) => setOrgId(e.target.value)}
            className="mt-1 w-full border border-outline-variant bg-white px-3 py-2 text-sm"
          >
            <option value="">Default semua organizer</option>
            {orgs.map((org) => (
              <option key={org.id} value={org.id}>{org.name}</option>
            ))}
          </select>
        </label>
        {note && <p className="mt-4 border border-outline-variant bg-surface-container-low px-3 py-2 text-sm">{note}</p>}

        {loading ? (
          <p className="mt-8 text-sm text-on-surface-variant">Memuat komisi…</p>
        ) : (
          <div className="mt-8 space-y-2">
            {settings.map((row) => (
              <div key={row.code} className="border border-outline-variant bg-surface-container-lowest p-4">
                <div className="flex flex-wrap items-end gap-3">
                  <div className="min-w-[160px] flex-1">
                    <p className="text-[10px] font-label-md uppercase tracking-widest text-on-surface-variant">Produk</p>
                    <p className="font-headline-sm text-lg">{row.name}</p>
                    <p className="text-[11px] text-on-surface-variant">
                      {row.code}
                      {row.overridden && (
                        <span className="ml-2 border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[9px] uppercase tracking-widest text-amber-800">
                          Override organizer
                        </span>
                      )}
                    </p>
                  </div>
                  <label className="block w-24">
                    <span className="text-[10px] font-label-md uppercase tracking-widest text-on-surface-variant">Persen</span>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={row.percent}
                      onChange={(e) => update(row.code, { percent: Number(e.target.value) })}
                      className="mt-1 w-full border border-outline-variant bg-white px-2 py-1.5 text-sm"
                    />
                  </label>
                  <label className="block w-36">
                    <span className="text-[10px] font-label-md uppercase tracking-widest text-on-surface-variant">Maks (Rp)</span>
                    <input
                      type="number"
                      min={0}
                      value={row.max_amount}
                      onChange={(e) => update(row.code, { max_amount: Number(e.target.value) })}
                      className="mt-1 w-full border border-outline-variant bg-white px-2 py-1.5 text-sm"
                    />
                  </label>
                  <label className="flex items-center gap-2 pb-2 text-xs">
                    <input
                      type="checkbox"
                      checked={row.is_active}
                      onChange={(e) => update(row.code, { is_active: e.target.checked })}
                    />
                    Aktif
                  </label>
                  <button
                    onClick={() => save(row)}
                    disabled={saving === row.code}
                    className="mb-0.5 bg-primary px-4 py-2 text-[10px] font-label-md uppercase tracking-widest text-on-primary disabled:opacity-50"
                  >
                    {saving === row.code ? "Menyimpan…" : "Simpan"}
                  </button>
                  {orgId && row.overridden && (
                    <button
                      onClick={async () => {
                        setSaving(row.code)
                        await fetch("/api/ops/commissions", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ code: row.code, organization_id: orgId, reset: true }),
                        })
                        setSaving("")
                        setNote(`Override ${row.name} dihapus; kembali ke default.`)
                        await load()
                      }}
                      disabled={saving === row.code}
                      className="mb-0.5 border border-outline-variant px-3 py-2 text-[10px] font-label-md uppercase tracking-widest disabled:opacity-50"
                    >
                      Pakai default
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  )
}
