"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import PageTheme from "@/components/PageTheme"
import OpsHeader from "@/components/ops/OpsHeader"
import { copyPlainText } from "@/lib/clipboard"
import { organizationSlugError, slugifyOrganization } from "@/lib/woSlug"
import { WO_THEMES, WO_THEME_IDS, type WoThemeId } from "@/lib/woThemes"
import CommissionFields, { type CommissionRow } from "@/components/ops/CommissionFields"

type Employee = { id: string; name: string; role: string; phone_number?: string }
type Member = {
  id: string
  name?: string | null
  email: string
  role: string
  status: string
  last_login_at?: string | null
  created_at?: string
}
type Org = {
  id: string
  slug: string
  name: string
  city: string | null
  vertical?: string | null
  status: string
  plan_code: string
  billing_status: string
  max_active_projects: number
  is_active: boolean
  created_at: string
  project_count: number
  new_leads: number
  legal_name?: string | null
  tagline?: string | null
  description?: string | null
  service_area?: string | null
  whatsapp?: string | null
  phone?: string | null
  email?: string | null
  instagram?: string | null
  tiktok?: string | null
  website_url?: string | null
  logo_url?: string | null
  primary_color?: string | null
  accent_color?: string | null
  updated_at?: string | null
  organization_members?: Member[]
  organization_sites?: { theme_id: WoThemeId; status: string } | { theme_id: WoThemeId; status: string }[] | null
}
type TemplateOption = {
  id: string
  code: string
  name: string
  tier?: string | null
  package_eligibility?: string[] | null
  event_type?: string | null
}
type CommissionSetting = {
  code: string
  name: string
  percent: number
  max_amount: number
  is_active: boolean
  overridden: boolean
}
type OrgDetail = {
  organization: Org & {
    legal_name?: string | null
    tagline?: string | null
    description?: string | null
    service_area?: string | null
    whatsapp?: string | null
    phone?: string | null
    email?: string | null
    instagram?: string | null
    website_url?: string | null
    logo_url?: string | null
    primary_color?: string | null
    accent_color?: string | null
    updated_at?: string | null
  }
  site: { theme_id: WoThemeId; status: string; published_at: string | null } | null
  members: Member[]
  invites: { id: string; email: string; role: string; expires_at: string; accepted_at: string | null; created_at: string }[]
  projects: {
    id: string
    bride_name: string
    groom_name: string
    slug: string
    wo_stage: string | null
    wo_progress: number | null
    estimated_wedding_date: string
  }[]
  commissions: CommissionSetting[]
  templates: string[]
}
type CreateResult = {
  organization: { id: string; slug: string; name: string }
  invite: { email: string; token: string; path: string; expires_at: string }
  links: { site_path: string; portal_path: string; login_path: string }
  owner_name?: string
}
type SlugState = { status: "idle" | "checking" | "ok" | "error"; message: string; suggestion?: string | null }

const STEPS = ["Identitas", "Website", "Paket", "Komisi", "Owner"]
const PLANS = [
  { code: "starter", label: "Starter", projects: 5, hint: "5 proyek aktif" },
  { code: "growth", label: "Growth", projects: 25, hint: "25 proyek aktif" },
  { code: "enterprise", label: "Enterprise", projects: 100, hint: "100 proyek aktif" },
]
const VERTICALS = [
  { code: "wedding", label: "Wedding Organizer" },
  { code: "salon", label: "Salon / Beauty" },
  { code: "photography", label: "Photography Studio" },
  { code: "event", label: "Event Organizer" },
  { code: "other", label: "Lainnya" },
]
const BILLING_STATUSES = [
  { code: "trial", label: "Trial" },
  { code: "active", label: "Aktif" },
  { code: "past_due", label: "Menunggak" },
  { code: "cancelled", label: "Dibatalkan" },
]

const EMPTY_FORM = {
  name: "",
  slug: "",
  city: "",
  vertical: "wedding",
  service_area: "",
  whatsapp: "",
  email: "",
  instagram: "",
  tiktok: "",
  tagline: "",
  description: "",
  primary_color: "#8D4D39",
  accent_color: "#B89058",
  theme_id: "editorial" as WoThemeId,
  plan_code: "starter",
  max_active_projects: 5,
  owner_name: "",
  owner_email: "",
}

const EMPTY_EDIT = {
  name: "",
  slug: "",
  legal_name: "",
  tagline: "",
  description: "",
  city: "",
  vertical: "wedding",
  service_area: "",
  whatsapp: "",
  phone: "",
  email: "",
  instagram: "",
  tiktok: "",
  website_url: "",
  logo_url: "",
  primary_color: "#8D4D39",
  accent_color: "#B89058",
  theme_id: "editorial" as WoThemeId,
  plan_code: "starter",
  max_active_projects: 5,
  billing_status: "active",
  status: "active",
}

function statusBadge(status: string) {
  const map: Record<string, string> = {
    active: "border-emerald-300 bg-emerald-50 text-emerald-800",
    invited: "border-amber-300 bg-amber-50 text-amber-800",
    draft: "border-neutral-300 bg-neutral-50 text-neutral-700",
    suspended: "border-red-300 bg-red-50 text-red-700",
  }
  return map[status] || map.draft
}

function statusLabel(status: string) {
  const map: Record<string, string> = {
    active: "Aktif",
    invited: "Menunggu owner",
    draft: "Draft",
    suspended: "Suspended",
  }
  return map[status] || status
}

function siteTheme(org: Org): WoThemeId | null {
  const raw = org.organization_sites
  const row = Array.isArray(raw) ? raw[0] : raw
  return row?.theme_id || null
}

type SiteLike = { theme_id: WoThemeId; status: string; published_at?: string | null } | null

function siteRow(org: Org): SiteLike {
  const raw = org.organization_sites
  const row = Array.isArray(raw) ? raw[0] : raw
  return row ? { theme_id: row.theme_id, status: row.status } : null
}

function fmtDate(value?: string | null) {
  if (!value) return "-"
  return new Date(value).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
}

export default function OpsOrganizationsPage() {
  const router = useRouter()
  const [employee, setEmployee] = useState<Employee | null>(null)
  const [orgs, setOrgs] = useState<Org[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [search, setSearch] = useState("")
  const [wizardOpen, setWizardOpen] = useState(false)
  const [step, setStep] = useState(0)
  const [form, setForm] = useState({ ...EMPTY_FORM })
  const [slugTouched, setSlugTouched] = useState(false)
  const [saving, setSaving] = useState(false)
  const [result, setResult] = useState<CreateResult | null>(null)
  const [copied, setCopied] = useState("")

  const [detailId, setDetailId] = useState<string | null>(null)
  const [detail, setDetail] = useState<OrgDetail | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState("")
  const [commissionSaving, setCommissionSaving] = useState("")
  const [commissionNote, setCommissionNote] = useState("")

  const [editId, setEditId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState({ ...EMPTY_EDIT })
  const [createCommissions, setCreateCommissions] = useState<CommissionRow[]>([])
  const [editCommissions, setEditCommissions] = useState<CommissionRow[]>([])
  const [editCommissionLoading, setEditCommissionLoading] = useState(false)
  const [editTemplates, setEditTemplates] = useState<TemplateOption[]>([])
  const [editTemplateIds, setEditTemplateIds] = useState<string[]>([])
  const [editTemplateRestrict, setEditTemplateRestrict] = useState(false)
  const [editTemplateSearch, setEditTemplateSearch] = useState("")
  const [editTemplatesLoading, setEditTemplatesLoading] = useState(false)
  const [editSaving, setEditSaving] = useState(false)
  const [editError, setEditError] = useState("")
  const [editSlug, setEditSlug] = useState<SlugState>({ status: "idle", message: "" })
  const [slugState, setSlugState] = useState<SlugState>({ status: "idle", message: "" })
  const [busyOrg, setBusyOrg] = useState("")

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
    setError("")
    try {
      const res = await fetch("/api/ops/organizations", { cache: "no-store" })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Gagal memuat organizer")
      setOrgs(data.organizations || [])
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (employee) load()
  }, [employee])

  // Live subdomain check while creating a tenant.
  useEffect(() => {
    if (!wizardOpen) return
    const slug = form.slug.trim()
    if (!slug) {
      setSlugState({ status: "idle", message: "" })
      return
    }
    const timer = setTimeout(async () => {
      setSlugState({ status: "checking", message: "Memeriksa ketersediaan…" })
      try {
        const res = await fetch(`/api/ops/organizations/check-slug?slug=${encodeURIComponent(slug)}`, { cache: "no-store" })
        const data = await res.json()
        if (!res.ok) {
          setSlugState({ status: "error", message: data.error || "Gagal memeriksa alamat." })
          return
        }
        setSlugState(
          data.available
            ? { status: "ok", message: "Alamat tersedia." }
            : { status: "error", message: data.reason || "Alamat tidak tersedia.", suggestion: data.suggestion || null },
        )
      } catch {
        setSlugState({ status: "error", message: "Gagal memeriksa alamat." })
      }
    }, 400)
    return () => clearTimeout(timer)
  }, [form.slug, wizardOpen])

  // Live subdomain check while editing, excluding the tenant itself.
  useEffect(() => {
    if (!editId) return
    const slug = editForm.slug.trim()
    if (!slug) {
      setEditSlug({ status: "idle", message: "" })
      return
    }
    const timer = setTimeout(async () => {
      setEditSlug({ status: "checking", message: "Memeriksa ketersediaan…" })
      try {
        const res = await fetch(
          `/api/ops/organizations/check-slug?slug=${encodeURIComponent(slug)}&exclude=${encodeURIComponent(editId)}`,
          { cache: "no-store" },
        )
        const data = await res.json()
        if (!res.ok) {
          setEditSlug({ status: "error", message: data.error || "Gagal memeriksa alamat." })
          return
        }
        setEditSlug(
          data.available
            ? { status: "ok", message: "Alamat tersedia." }
            : { status: "error", message: data.reason || "Alamat tidak tersedia.", suggestion: data.suggestion || null },
        )
      } catch {
        setEditSlug({ status: "error", message: "Gagal memeriksa alamat." })
      }
    }, 400)
    return () => clearTimeout(timer)
  }, [editForm.slug, editId])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return orgs
    return orgs.filter(
      (o) => o.name.toLowerCase().includes(q) || o.slug.includes(q) || (o.city || "").toLowerCase().includes(q),
    )
  }, [orgs, search])

  const stats = useMemo(
    () => ({
      total: orgs.length,
      active: orgs.filter((o) => o.status === "active").length,
      projects: orgs.reduce((n, o) => n + (o.project_count || 0), 0),
      leads: orgs.reduce((n, o) => n + (o.new_leads || 0), 0),
    }),
    [orgs],
  )

  function update(field: keyof typeof EMPTY_FORM, value: string | number) {
    setForm((f) => {
      const next = { ...f, [field]: value }
      if (field === "name" && !slugTouched) next.slug = slugifyOrganization(String(value))
      if (field === "plan_code") {
        const plan = PLANS.find((p) => p.code === value)
        if (plan) next.max_active_projects = plan.projects
      }
      return next
    })
  }

  function openWizard() {
    setForm({ ...EMPTY_FORM })
    setSlugTouched(false)
    setSlugState({ status: "idle", message: "" })
    setStep(0)
    setError("")
    setCreateCommissions([])
    setWizardOpen(true)
    fetch("/api/ops/commissions", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => setCreateCommissions(data?.settings || []))
      .catch(() => null)
  }

  function validateStep(current: number): string | null {
    if (current === 0) {
      if (!form.name.trim()) return "Nama organizer wajib diisi."
      const slugError = organizationSlugError(form.slug)
      if (slugError) return slugError
      if (slugState.status === "checking") return "Tunggu pemeriksaan alamat selesai."
      if (slugState.status === "error") return slugState.message
      if (!form.whatsapp.trim()) return "Nomor WhatsApp organizer wajib diisi."
    }
    if (current === 1 && !form.tagline.trim()) return "Tagline website wajib diisi."
    if (current === 4) {
      if (!form.owner_name.trim()) return "Nama owner wajib diisi."
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.owner_email.trim())) return "Email owner tidak valid."
    }
    return null
  }

  function nextStep() {
    const err = validateStep(step)
    if (err) {
      setError(err)
      return
    }
    setError("")
    setStep((s) => Math.min(STEPS.length - 1, s + 1))
  }

  async function saveCommissionRows(orgId: string, rows: CommissionRow[]): Promise<string[]> {
    const failed: string[] = []
    for (const row of rows) {
      const res = await fetch("/api/ops/commissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...row, organization_id: orgId }),
      })
      if (!res.ok) failed.push(row.name)
    }
    return failed
  }

  function updateCreateCommission(code: string, patch: Partial<CommissionRow>) {
    setCreateCommissions((rows) => rows.map((row) => (row.code === code ? { ...row, ...patch } : row)))
  }

  function updateEditCommission(code: string, patch: Partial<CommissionRow>) {
    setEditCommissions((rows) => rows.map((row) => (row.code === code ? { ...row, ...patch } : row)))
  }

  async function submit() {
    for (let i = 0; i < STEPS.length; i++) {
      const err = validateStep(i)
      if (err) {
        setStep(i)
        setError(err)
        return
      }
    }
    setSaving(true)
    setError("")
    try {
      const res = await fetch("/api/ops/organizations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          owner_name: form.owner_name.trim(),
          owner_email: form.owner_email.trim().toLowerCase(),
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Gagal membuat organizer")
      const failedCommissions = await saveCommissionRows(String(data.organization.id), createCommissions)
      setResult({ ...data, owner_name: form.owner_name.trim() })
      setWizardOpen(false)
      await load()
      if (failedCommissions.length > 0) {
        alert(`Organizer dibuat, tetapi komisi gagal disimpan untuk: ${failedCommissions.join(", ")}. Buka Edit organizer untuk mengulang.`)
      }
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  function updateCommissionRow(code: string, patch: Partial<CommissionSetting>) {
    setDetail((current) =>
      current
        ? { ...current, commissions: current.commissions.map((row) => (row.code === code ? { ...row, ...patch } : row)) }
        : current,
    )
  }

  async function saveCommission(row: CommissionSetting, reset = false) {
    if (!detail) return
    setCommissionSaving(row.code)
    setCommissionNote("")
    try {
      const res = await fetch("/api/ops/commissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          reset
            ? { code: row.code, organization_id: detail.organization.id, reset: true }
            : { ...row, organization_id: detail.organization.id },
        ),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan komisi")
      setCommissionNote(
        reset
          ? `Override ${row.name} dihapus; kembali ke komisi default.`
          : `Komisi ${row.name} disimpan khusus untuk ${detail.organization.name}.`,
      )
      await openDetail(detail.organization.id)
    } catch (e) {
      setCommissionNote((e as Error).message)
    } finally {
      setCommissionSaving("")
    }
  }

  async function openDetail(id: string) {
    setDetailId(id)
    setDetail(null)
    setDetailError("")
    setDetailLoading(true)
    setCommissionNote("")
    try {
      const res = await fetch(`/api/ops/organizations/${id}`, { cache: "no-store" })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Gagal memuat detail organizer")
      setDetail(data)
    } catch (e) {
      setDetailError((e as Error).message)
    } finally {
      setDetailLoading(false)
    }
  }

  function openEdit(org: Org, site: SiteLike) {
    setEditTemplates([])
    setEditTemplateIds([])
    setEditTemplateRestrict(false)
    setEditTemplateSearch("")
    setEditTemplatesLoading(true)
    fetch(`/api/ops/organizations/${encodeURIComponent(org.id)}/templates`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        setEditTemplates(data?.templates || [])
        const selected = Array.isArray(data?.selected) ? data.selected.map(String) : []
        setEditTemplateIds(selected)
        setEditTemplateRestrict(selected.length > 0)
      })
      .catch(() => setEditTemplates([]))
      .finally(() => setEditTemplatesLoading(false))
    setEditCommissions([])
    setEditCommissionLoading(true)
    fetch(`/api/ops/commissions?organization_id=${encodeURIComponent(org.id)}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => setEditCommissions(data?.settings || []))
      .catch(() => setEditCommissions([]))
      .finally(() => setEditCommissionLoading(false))
    setEditId(org.id)
    setEditError("")
    setEditSlug({ status: "idle", message: "" })
    setEditForm({
      name: org.name || "",
      slug: org.slug || "",
      legal_name: org.legal_name || "",
      tagline: org.tagline || "",
      description: org.description || "",
      city: org.city || "",
      vertical: org.vertical || "wedding",
      service_area: org.service_area || "",
      whatsapp: org.whatsapp || "",
      phone: org.phone || "",
      email: org.email || "",
      instagram: org.instagram || "",
      tiktok: org.tiktok || "",
      website_url: org.website_url || "",
      logo_url: org.logo_url || "",
      primary_color: org.primary_color || "#8D4D39",
      accent_color: org.accent_color || "#B89058",
      theme_id: site?.theme_id || siteTheme(org) || "editorial",
      plan_code: org.plan_code || "starter",
      max_active_projects: org.max_active_projects || 5,
      billing_status: org.billing_status || "active",
      status: org.status || "active",
    })
  }

  async function saveEdit() {
    if (!editId) return
    if (!editForm.name.trim()) {
      setEditError("Nama organizer wajib diisi.")
      return
    }
    const slugError = organizationSlugError(editForm.slug)
    if (slugError) {
      setEditError(slugError)
      return
    }
    if (editSlug.status === "error") {
      setEditError(editSlug.message)
      return
    }
    if (editTemplateRestrict && editTemplateIds.length === 0) {
      setEditError("Pilih minimal satu template, atau matikan pembatasan template.")
      return
    }
    setEditSaving(true)
    setEditError("")
    try {
      const res = await fetch(`/api/ops/organizations/${editId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan perubahan")
      const templateRes = await fetch(`/api/ops/organizations/${editId}/templates`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ template_ids: editTemplateRestrict ? editTemplateIds : [] }),
      })
      if (!templateRes.ok) {
        const templateData = await templateRes.json().catch(() => ({}))
        setEditError(templateData.error || "Gagal menyimpan pilihan template.")
        await load()
        return
      }
      const failedCommissions = await saveCommissionRows(editId, editCommissions)
      if (failedCommissions.length > 0) {
        setEditError(`Perubahan organizer tersimpan, tetapi komisi gagal disimpan untuk: ${failedCommissions.join(", ")}. Coba simpan lagi.`)
        await load()
        return
      }
      setEditId(null)
      await load()
      if (detailId === editId) await openDetail(editId)
    } catch (e) {
      setEditError((e as Error).message)
    } finally {
      setEditSaving(false)
    }
  }

  async function toggleStatus(org: { id: string; name: string; status: string }) {
    const next = org.status === "suspended" ? "active" : "suspended"
    if (next === "suspended" && !confirm(`Suspend ${org.name}? Website dan login organizer akan langsung mati.`)) return
    setBusyOrg(org.id)
    const res = await fetch(`/api/ops/organizations/${org.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    })
    setBusyOrg("")
    if (!res.ok) {
      const data = await res.json()
      alert(data.error || "Gagal mengubah status")
      return
    }
    await load()
    if (detailId === org.id) await openDetail(org.id)
  }

  async function resendInvite(org: { id: string; slug: string; name: string } & Partial<OrgDetail>) {
    const members = (org as OrgDetail).members || (org as Org).organization_members || []
    const owner = members.find((m) => m.role === "owner" && m.status !== "active")
    if (!owner) {
      alert("Owner sudah aktif. Gunakan reset password dari menu anggota.")
      return
    }
    setBusyOrg(org.id)
    const res = await fetch(`/api/ops/organizations/${org.id}/invite`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ member_id: owner.id }),
    })
    const data = await res.json()
    setBusyOrg("")
    if (!res.ok) {
      alert(data.error || "Gagal membuat link")
      return
    }
    setResult({
      organization: { id: org.id, slug: org.slug, name: org.name },
      invite: data.invite,
      links: { site_path: `/o/${org.slug}`, portal_path: `/portal/${org.slug}`, login_path: "/organizer/login" },
    })
  }

  async function openWoPortal(org: { id: string; name: string }) {
    setBusyOrg(org.id)
    try {
      const res = await fetch(`/api/ops/organizations/${org.id}/impersonate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      })
      const data = await res.json()
      if (!res.ok) {
        alert(data.error || "Gagal membuka portal WO")
        return
      }
      window.open("/organizer/app", "_blank", "noopener")
    } catch {
      alert("Gagal membuka portal WO")
    } finally {
      setBusyOrg("")
    }
  }

  function absolute(path: string) {
    if (typeof window === "undefined") return path
    return `${window.location.origin}${path}`
  }

  async function copy(label: string, value: string) {
    const ok = await copyPlainText(value)
    setCopied(ok ? label : "")
    setTimeout(() => setCopied(""), 1800)
  }

  const inviteUrl = result ? absolute(result.invite.path) : ""
  const siteUrl = result ? absolute(result.links.site_path) : ""
  const portalUrl = result ? absolute(result.links.portal_path) : ""
  const waMessage = result
    ? `Halo ${result.owner_name || "Owner"},\n\nAkun ${result.organization.name} di Aksaraa Organizer sudah dibuat.\n\nAktifkan akun owner (berlaku 7 hari):\n${inviteUrl}\n\nWebsite organizer:\n${siteUrl}\n\nPortal klien:\n${portalUrl}\n\nSetelah aktivasi, login di ${absolute("/organizer/login")}`
    : ""
  const canImpersonate = employee?.role === "admin"

  return (
    <>
      <PageTheme mode="light" />
      {employee && <OpsHeader employee={employee} activeKey="organizations" />}

      <main className="pt-28 pb-20 px-4 md:px-8 max-w-6xl mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="font-label-md text-[11px] uppercase tracking-[0.2em] text-secondary mb-2">Aksaraa Organizer</p>
            <h1 className="font-headline-md text-3xl md:text-4xl">Organizer</h1>
            <p className="text-sm text-on-surface-variant mt-2 max-w-2xl">
              Kelola tenant wedding organizer, salon, dan photography: website, portal klien, akses portal WO, paket, dan status.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {canImpersonate && (
              <Link
                href="/ops/commissions"
                className="inline-flex items-center gap-2 border border-outline-variant px-4 py-3 font-label-md text-[11px] uppercase tracking-widest hover:bg-surface-container"
              >
                <span className="material-symbols-outlined text-[18px]">tune</span>
                Komisi default
              </Link>
            )}
            <button
              onClick={openWizard}
              className="inline-flex items-center gap-2 bg-primary text-on-primary px-5 py-3 font-label-md text-xs uppercase tracking-widest hover:opacity-90"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              Tambah Organizer
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          {[
            { label: "Total organizer", value: stats.total },
            { label: "Aktif", value: stats.active },
            { label: "Proyek aktif", value: stats.projects },
            { label: "Lead baru", value: stats.leads },
          ].map((s) => (
            <div key={s.label} className="border border-outline-variant bg-surface-container-lowest p-4">
              <p className="font-label-md text-[10px] uppercase tracking-[0.16em] text-on-surface-variant">{s.label}</p>
              <p className="font-headline-md text-3xl mt-2">{s.value}</p>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-3 mb-4">
          <div className="flex items-center gap-2 border border-outline-variant bg-surface-container-lowest px-3 py-2 flex-1 max-w-sm">
            <span className="material-symbols-outlined text-[18px] text-on-surface-variant">search</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, alamat, kota…"
              className="bg-transparent border-0 p-0 text-sm focus:ring-0 w-full"
            />
          </div>
          <button onClick={load} className="text-xs font-label-md uppercase tracking-widest border border-outline-variant px-3 py-2 hover:bg-surface-container">
            Muat ulang
          </button>
        </div>

        {error && !wizardOpen && <p className="text-sm text-red-700 mb-4">{error}</p>}

        {loading ? (
          <p className="text-sm text-on-surface-variant">Memuat organizer…</p>
        ) : filtered.length === 0 ? (
          <div className="border border-dashed border-outline-variant p-10 text-center">
            <p className="font-headline-sm text-xl mb-2">Belum ada organizer</p>
            <p className="text-sm text-on-surface-variant mb-4">Tambahkan organizer pertama untuk membuat website dan akun owner.</p>
            <button onClick={openWizard} className="bg-primary text-on-primary px-4 py-2 text-xs font-label-md uppercase tracking-widest">
              Tambah Organizer
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((org) => {
              const owner = (org.organization_members || []).find((m) => m.role === "owner")
              const themeId = siteTheme(org)
              return (
                <div
                  key={org.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => openDetail(org.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault()
                      openDetail(org.id)
                    }
                  }}
                  className="border border-outline-variant bg-surface-container-lowest p-4 md:p-5 cursor-pointer hover:border-secondary/60 hover:bg-surface-container-low/40 transition-colors focus:outline-none focus:ring-2 focus:ring-secondary/30"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-headline-sm text-xl truncate">{org.name}</h2>
                        <span className={`border px-2 py-0.5 text-[10px] font-label-md uppercase tracking-widest ${statusBadge(org.status)}`}>
                          {statusLabel(org.status)}
                        </span>
                        <span className="border border-outline-variant px-2 py-0.5 text-[10px] font-label-md uppercase tracking-widest text-on-surface-variant">
                          {org.plan_code}
                        </span>
                        {themeId && (
                          <span className="border border-outline-variant px-2 py-0.5 text-[10px] font-label-md uppercase tracking-widest text-on-surface-variant">
                            {WO_THEMES[themeId].name}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-on-surface-variant mt-1">
                        /o/{org.slug} · {org.vertical || "wedding"} · {org.city || "Kota belum diisi"} · {org.project_count} proyek · {org.new_leads} lead baru
                      </p>
                      <p className="text-[11px] text-on-surface-variant mt-1">
                        Owner: {owner ? `${owner.email} (${statusLabel(owner.status)})` : "belum diundang"}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2" onClick={(e) => e.stopPropagation()}>
                      <a
                        href={`/o/${org.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 border border-outline-variant px-3 py-2 text-[11px] font-label-md uppercase tracking-widest hover:bg-surface-container"
                      >
                        <span className="material-symbols-outlined text-[15px]">public</span> Website
                      </a>
                      <a
                        href={`/portal/${org.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 border border-outline-variant px-3 py-2 text-[11px] font-label-md uppercase tracking-widest hover:bg-surface-container"
                      >
                        <span className="material-symbols-outlined text-[15px]">link</span> Portal klien
                      </a>
                      {canImpersonate && (
                        <button
                          onClick={() => openWoPortal(org)}
                          disabled={busyOrg === org.id}
                          className="inline-flex items-center gap-1 border border-outline-variant px-3 py-2 text-[11px] font-label-md uppercase tracking-widest hover:bg-surface-container disabled:opacity-50"
                        >
                          <span className="material-symbols-outlined text-[15px]">dashboard</span>
                          {busyOrg === org.id ? "Membuka…" : "Portal WO"}
                        </button>
                      )}
                      <button
                        onClick={() => openEdit(org, siteRow(org))}
                        className="inline-flex items-center gap-1 border border-outline-variant px-3 py-2 text-[11px] font-label-md uppercase tracking-widest hover:bg-surface-container"
                      >
                        <span className="material-symbols-outlined text-[15px]">edit</span> Edit
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>

      {/* Detail drawer */}
      {detailId && (
        <div className="fixed inset-0 z-[65] bg-black/40 flex justify-end" onClick={() => setDetailId(null)}>
          <div
            className="w-full sm:max-w-xl h-full bg-background overflow-y-auto border-l border-outline-variant"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-background border-b border-outline-variant px-5 py-4 flex items-start justify-between gap-4 z-10">
              <div className="min-w-0">
                <p className="font-label-md text-[10px] uppercase tracking-[0.18em] text-on-surface-variant">Detail organizer</p>
                <h2 className="font-headline-sm text-xl truncate">{detail?.organization.name || "Memuat…"}</h2>
                {detail && (
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <span className={`border px-2 py-0.5 text-[10px] font-label-md uppercase tracking-widest ${statusBadge(detail.organization.status)}`}>
                      {statusLabel(detail.organization.status)}
                    </span>
                    <span className="border border-outline-variant px-2 py-0.5 text-[10px] font-label-md uppercase tracking-widest text-on-surface-variant">
                      {detail.organization.plan_code}
                    </span>
                    <span className="text-[11px] text-on-surface-variant">/o/{detail.organization.slug}</span>
                  </div>
                )}
              </div>
              <button
                onClick={() => setDetailId(null)}
                className="w-9 h-9 flex items-center justify-center border border-outline-variant shrink-0"
                aria-label="Tutup"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-5 space-y-5">
              {detailLoading && <p className="text-sm text-on-surface-variant">Memuat detail…</p>}
              {detailError && <p className="text-sm text-red-700">{detailError}</p>}

              {detail && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href={`/o/${detail.organization.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-1 border border-outline-variant px-3 py-2 text-[11px] font-label-md uppercase tracking-widest hover:bg-surface-container"
                    >
                      <span className="material-symbols-outlined text-[15px]">public</span> Website
                    </a>
                    <a
                      href={`/portal/${detail.organization.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-1 border border-outline-variant px-3 py-2 text-[11px] font-label-md uppercase tracking-widest hover:bg-surface-container"
                    >
                      <span className="material-symbols-outlined text-[15px]">link</span> Portal klien
                    </a>
                    {canImpersonate && (
                      <button
                        onClick={() => openWoPortal(detail.organization)}
                        disabled={busyOrg === detail.organization.id}
                        className="inline-flex items-center justify-center gap-1 border border-outline-variant px-3 py-2 text-[11px] font-label-md uppercase tracking-widest hover:bg-surface-container disabled:opacity-50"
                      >
                        <span className="material-symbols-outlined text-[15px]">dashboard</span>
                        {busyOrg === detail.organization.id ? "Membuka…" : "Portal WO"}
                      </button>
                    )}
                    <button
                      onClick={() => copy("detail", absolute(`/o/${detail.organization.slug}`))}
                      className="inline-flex items-center justify-center gap-1 border border-outline-variant px-3 py-2 text-[11px] font-label-md uppercase tracking-widest hover:bg-surface-container"
                    >
                      <span className="material-symbols-outlined text-[15px]">content_copy</span>
                      {copied === "detail" ? "Tersalin" : "Copy link"}
                    </button>
                  </div>

                  {canImpersonate && (
                    <p className="text-[11px] text-on-surface-variant -mt-2">
                      Portal WO membuka back office sebagai owner aktif. Sesi berlaku 2 jam dan tercatat di log ops.
                    </p>
                  )}

                  <section className="border border-outline-variant p-4 space-y-2">
                    <p className="font-label-md text-[10px] uppercase tracking-widest text-on-surface-variant">Identitas</p>
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-sm">
                      <Line label="Jenis usaha" value={VERTICALS.find((v) => v.code === (detail.organization.vertical || "wedding"))?.label || "-"} />
                      <Line label="Kota" value={detail.organization.city || "-"} />
                      <Line label="Area layanan" value={detail.organization.service_area || "-"} />
                      <Line label="WhatsApp" value={detail.organization.whatsapp || "-"} />
                      <Line label="Email" value={detail.organization.email || "-"} />
                      <Line label="Instagram" value={detail.organization.instagram || "-"} />
                      <Line label="TikTok" value={detail.organization.tiktok || "-"} />
                      <Line label="Tema website" value={detail.site ? WO_THEMES[detail.site.theme_id].name : "-"} />
                      <Line label="Template undangan" value={detail.templates.length > 0 ? `${detail.templates.length} dipilih` : "Semua aktif"} />
                      <Line label="Website status" value={detail.site?.status || "draft"} />
                      <Line label="Kuota proyek" value={`${detail.projects.length} / ${detail.organization.max_active_projects}`} />
                      <Line label="Tagihan" value={BILLING_STATUSES.find((b) => b.code === detail.organization.billing_status)?.label || detail.organization.billing_status} />
                      <Line label="Dibuat" value={fmtDate(detail.organization.created_at)} />
                      <Line label="Diperbarui" value={fmtDate(detail.organization.updated_at)} />
                    </dl>
                  </section>

                  <section className="border border-outline-variant p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <p className="font-label-md text-[10px] uppercase tracking-widest text-on-surface-variant">Komisi</p>
                      <span className="text-[10px] text-on-surface-variant">Khusus organizer</span>
                    </div>
                    <p className="text-[11px] text-on-surface-variant">
                      Persentase di bawah hanya berlaku untuk {detail.organization.name}. Baris berlabel Default mengikuti komisi global.
                    </p>
                    {!canImpersonate && (
                      <p className="mt-2 text-[11px] text-on-surface-variant">Hanya admin yang dapat mengubah komisi.</p>
                    )}
                    {commissionNote && (
                      <p className="mt-2 border border-outline-variant bg-surface-container-low px-3 py-2 text-[11px]">{commissionNote}</p>
                    )}
                    <div className="mt-3 space-y-2">
                      {detail.commissions.map((row) => (
                        <div key={row.code} className="border border-outline-variant/70 px-3 py-2">
                          <div className="flex flex-wrap items-end gap-2">
                            <div className="min-w-[140px] flex-1">
                              <p className="text-sm font-semibold">{row.name}</p>
                              <p className="text-[10px] uppercase tracking-widest text-on-surface-variant">
                                {row.code} · {row.overridden ? <span className="text-amber-700">Khusus</span> : "Default"}
                              </p>
                            </div>
                            <label className="block w-20">
                              <span className="text-[9px] font-label-md uppercase tracking-widest text-on-surface-variant">Persen</span>
                              <input
                                type="number"
                                min={0}
                                max={100}
                                value={row.percent}
                                disabled={!canImpersonate}
                                onChange={(e) => updateCommissionRow(row.code, { percent: Number(e.target.value) })}
                                className="mt-1 w-full border border-outline-variant bg-white px-2 py-1.5 text-sm disabled:opacity-60"
                              />
                            </label>
                            <label className="block w-28">
                              <span className="text-[9px] font-label-md uppercase tracking-widest text-on-surface-variant">Maks (Rp)</span>
                              <input
                                type="number"
                                min={0}
                                value={row.max_amount}
                                disabled={!canImpersonate}
                                onChange={(e) => updateCommissionRow(row.code, { max_amount: Number(e.target.value) })}
                                className="mt-1 w-full border border-outline-variant bg-white px-2 py-1.5 text-sm disabled:opacity-60"
                              />
                            </label>
                            <label className="flex items-center gap-1.5 pb-2 text-[11px]">
                              <input
                                type="checkbox"
                                checked={row.is_active}
                                disabled={!canImpersonate}
                                onChange={(e) => updateCommissionRow(row.code, { is_active: e.target.checked })}
                              />
                              Aktif
                            </label>
                            {canImpersonate && (
                              <button
                                onClick={() => saveCommission(row)}
                                disabled={commissionSaving === row.code}
                                className="mb-0.5 bg-primary px-3 py-2 text-[10px] font-label-md uppercase tracking-widest text-on-primary disabled:opacity-50"
                              >
                                {commissionSaving === row.code ? "Menyimpan…" : "Simpan"}
                              </button>
                            )}
                            {canImpersonate && row.overridden && (
                              <button
                                onClick={() => saveCommission(row, true)}
                                disabled={commissionSaving === row.code}
                                className="mb-0.5 border border-outline-variant px-2.5 py-2 text-[10px] font-label-md uppercase tracking-widest disabled:opacity-50"
                              >
                                Default
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="border border-outline-variant p-4">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <p className="font-label-md text-[10px] uppercase tracking-widest text-on-surface-variant">Anggota</p>
                      <span className="text-[10px] text-on-surface-variant">{detail.members.length} orang</span>
                    </div>
                    <div className="space-y-2">
                      {detail.members.map((m) => (
                        <div key={m.id} className="flex items-start justify-between gap-3 border border-outline-variant/70 px-3 py-2">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold truncate">{m.name || m.email}</p>
                            <p className="text-[11px] text-on-surface-variant truncate">{m.email}</p>
                            <p className="text-[10px] text-on-surface-variant mt-0.5">
                              {m.role} · login terakhir {m.last_login_at ? fmtDate(m.last_login_at) : "belum pernah"}
                            </p>
                          </div>
                          <span className={`border px-2 py-0.5 text-[9px] font-label-md uppercase tracking-widest shrink-0 ${statusBadge(m.status)}`}>
                            {statusLabel(m.status)}
                          </span>
                        </div>
                      ))}
                      {detail.members.length === 0 && <p className="text-xs text-on-surface-variant">Belum ada anggota.</p>}
                    </div>
                  </section>

                  <section className="border border-outline-variant p-4">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <p className="font-label-md text-[10px] uppercase tracking-widest text-on-surface-variant">Proyek aktif</p>
                      <span className="text-[10px] text-on-surface-variant">{detail.projects.length} proyek</span>
                    </div>
                    <div className="space-y-2">
                      {detail.projects.slice(0, 8).map((p) => (
                        <div key={p.id} className="border border-outline-variant/70 px-3 py-2">
                          <p className="text-sm font-semibold truncate">{p.bride_name} & {p.groom_name}</p>
                          <p className="text-[10px] text-on-surface-variant mt-0.5">
                            {fmtDate(p.estimated_wedding_date)} · {p.wo_stage || "baru"} · {p.wo_progress ?? 0}%
                          </p>
                        </div>
                      ))}
                      {detail.projects.length === 0 && <p className="text-xs text-on-surface-variant">Belum ada proyek aktif.</p>}
                    </div>
                  </section>

                  <section className="border border-outline-variant p-4">
                    <p className="font-label-md text-[10px] uppercase tracking-widest text-on-surface-variant mb-2">Undangan owner</p>
                    <div className="space-y-2">
                      {detail.invites.slice(0, 3).map((inv) => (
                        <div key={inv.id} className="text-[11px] text-on-surface-variant border border-outline-variant/70 px-3 py-2">
                          <p className="text-sm text-on-surface">{inv.email}</p>
                          <p>
                            {inv.accepted_at ? `Diterima ${fmtDate(inv.accepted_at)}` : `Berlaku sampai ${fmtDate(inv.expires_at)}`}
                          </p>
                        </div>
                      ))}
                      {detail.invites.length === 0 && <p className="text-xs text-on-surface-variant">Belum ada undangan.</p>}
                    </div>
                  </section>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => openEdit(detail.organization, detail.site)}
                      className="inline-flex items-center justify-center gap-1 bg-primary text-on-primary px-3 py-2.5 text-[11px] font-label-md uppercase tracking-widest"
                    >
                      <span className="material-symbols-outlined text-[15px]">edit</span> Edit organizer
                    </button>
                    <button
                      onClick={() => toggleStatus(detail.organization)}
                      disabled={busyOrg === detail.organization.id}
                      className="inline-flex items-center justify-center gap-1 border border-outline-variant px-3 py-2.5 text-[11px] font-label-md uppercase tracking-widest hover:bg-surface-container disabled:opacity-50"
                    >
                      <span className="material-symbols-outlined text-[15px]">
                        {detail.organization.status === "suspended" ? "check_circle" : "block"}
                      </span>
                      {detail.organization.status === "suspended" ? "Aktifkan" : "Suspend"}
                    </button>
                    {detail.members.some((m) => m.role === "owner" && m.status !== "active") && (
                      <button
                        onClick={() => resendInvite({ id: detail.organization.id, slug: detail.organization.slug, name: detail.organization.name, ...detail })}
                        disabled={busyOrg === detail.organization.id}
                        className="inline-flex items-center justify-center gap-1 border border-outline-variant px-3 py-2.5 text-[11px] font-label-md uppercase tracking-widest hover:bg-surface-container disabled:opacity-50"
                      >
                        <span className="material-symbols-outlined text-[15px]">content_copy</span> Link owner
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Edit modal */}
      {editId && (
        <div className="fixed inset-0 z-[70] bg-black/50 flex items-start justify-center overflow-y-auto p-4 md:p-8">
          <div className="w-full max-w-3xl bg-background border border-outline-variant shadow-2xl">
            <div className="flex items-center justify-between border-b border-outline-variant px-5 py-4">
              <div>
                <p className="font-label-md text-[10px] uppercase tracking-[0.18em] text-on-surface-variant">Ubah tenant</p>
                <h2 className="font-headline-sm text-xl">Edit Organizer</h2>
              </div>
              <button
                onClick={() => setEditId(null)}
                className="w-9 h-9 flex items-center justify-center border border-outline-variant hover:bg-surface-container"
                aria-label="Tutup"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-5 space-y-6 max-h-[70vh] overflow-y-auto">
              {editError && <p className="text-sm text-red-700 bg-red-50 border border-red-200 px-3 py-2">{editError}</p>}

              <section className="space-y-3">
                <p className="font-label-md text-[10px] uppercase tracking-widest text-on-surface-variant">Identitas</p>
                <div className="grid gap-3 md:grid-cols-2">
                  <label className="block md:col-span-2">
                    <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">Nama organizer</span>
                    <input
                      value={editForm.name}
                      onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                      className="mt-1 w-full border border-outline-variant bg-white px-3 py-2 text-sm"
                    />
                  </label>
                  <label className="block md:col-span-2">
                    <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">Nama legal</span>
                    <input
                      value={editForm.legal_name}
                      onChange={(e) => setEditForm({ ...editForm, legal_name: e.target.value })}
                      placeholder="PT Ever After Indonesia"
                      className="mt-1 w-full border border-outline-variant bg-white px-3 py-2 text-sm"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">Jenis usaha</span>
                    <select
                      value={editForm.vertical}
                      onChange={(e) => setEditForm({ ...editForm, vertical: e.target.value })}
                      className="mt-1 w-full border border-outline-variant bg-white px-3 py-2 text-sm"
                    >
                      {VERTICALS.map((v) => (
                        <option key={v.code} value={v.code}>{v.label}</option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">Kota</span>
                    <input
                      value={editForm.city}
                      onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                      className="mt-1 w-full border border-outline-variant bg-white px-3 py-2 text-sm"
                    />
                  </label>
                  <label className="block md:col-span-2">
                    <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">Area layanan</span>
                    <input
                      value={editForm.service_area}
                      onChange={(e) => setEditForm({ ...editForm, service_area: e.target.value })}
                      placeholder="Jakarta, Bogor, Bali"
                      className="mt-1 w-full border border-outline-variant bg-white px-3 py-2 text-sm"
                    />
                  </label>
                </div>
              </section>

              <section className="space-y-3">
                <p className="font-label-md text-[10px] uppercase tracking-widest text-on-surface-variant">Alamat website</p>
                <div className="flex items-center border border-outline-variant bg-white">
                  <span className="px-2 text-xs text-on-surface-variant">/o/</span>
                  <input
                    value={editForm.slug}
                    onChange={(e) => setEditForm({ ...editForm, slug: e.target.value.toLowerCase() })}
                    className="w-full border-0 px-1 py-2 text-sm focus:ring-0"
                  />
                </div>
                <SlugNote state={editSlug} onUse={(value) => setEditForm({ ...editForm, slug: value })} />
                <p className="text-[11px] text-on-surface-variant">
                  Alamat ini dipakai untuk website `/o/{editForm.slug || "…"}` dan portal klien `/portal/{editForm.slug || "…"}`. Mengubahnya mematikan link lama.
                </p>
              </section>

              <section className="space-y-3">
                <p className="font-label-md text-[10px] uppercase tracking-widest text-on-surface-variant">Kontak & brand</p>
                <div className="grid gap-3 md:grid-cols-2">
                  <label className="block">
                    <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">WhatsApp</span>
                    <input value={editForm.whatsapp} onChange={(e) => setEditForm({ ...editForm, whatsapp: e.target.value })} className="mt-1 w-full border border-outline-variant bg-white px-3 py-2 text-sm" />
                  </label>
                  <label className="block">
                    <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">Telepon</span>
                    <input value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} className="mt-1 w-full border border-outline-variant bg-white px-3 py-2 text-sm" />
                  </label>
                  <label className="block">
                    <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">Email</span>
                    <input value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} className="mt-1 w-full border border-outline-variant bg-white px-3 py-2 text-sm" />
                  </label>
                  <label className="block">
                    <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">Instagram</span>
                    <input value={editForm.instagram} onChange={(e) => setEditForm({ ...editForm, instagram: e.target.value })} className="mt-1 w-full border border-outline-variant bg-white px-3 py-2 text-sm" placeholder="@username" />
                  </label>
                  <label className="block">
                    <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">TikTok</span>
                    <input value={editForm.tiktok} onChange={(e) => setEditForm({ ...editForm, tiktok: e.target.value })} className="mt-1 w-full border border-outline-variant bg-white px-3 py-2 text-sm" placeholder="@username" />
                  </label>
                  <label className="block md:col-span-2">
                    <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">Website lain</span>
                    <input value={editForm.website_url} onChange={(e) => setEditForm({ ...editForm, website_url: e.target.value })} className="mt-1 w-full border border-outline-variant bg-white px-3 py-2 text-sm" />
                  </label>
                  <label className="block md:col-span-2">
                    <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">Logo URL</span>
                    <input value={editForm.logo_url} onChange={(e) => setEditForm({ ...editForm, logo_url: e.target.value })} className="mt-1 w-full border border-outline-variant bg-white px-3 py-2 text-sm" />
                  </label>
                  <div className="flex gap-4 md:col-span-2">
                    <label className="block">
                      <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">Warna utama</span>
                      <input type="color" value={editForm.primary_color} onChange={(e) => setEditForm({ ...editForm, primary_color: e.target.value })} className="mt-1 h-10 w-20 border border-outline-variant bg-white p-1" />
                    </label>
                    <label className="block">
                      <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">Warna aksen</span>
                      <input type="color" value={editForm.accent_color} onChange={(e) => setEditForm({ ...editForm, accent_color: e.target.value })} className="mt-1 h-10 w-20 border border-outline-variant bg-white p-1" />
                    </label>
                  </div>
                  <label className="block md:col-span-2">
                    <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">Tagline</span>
                    <input value={editForm.tagline} onChange={(e) => setEditForm({ ...editForm, tagline: e.target.value })} className="mt-1 w-full border border-outline-variant bg-white px-3 py-2 text-sm" />
                  </label>
                  <label className="block md:col-span-2">
                    <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">Deskripsi</span>
                    <textarea value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} rows={3} className="mt-1 w-full border border-outline-variant bg-white px-3 py-2 text-sm" />
                  </label>
                </div>
              </section>

              <section className="space-y-3">
                <p className="font-label-md text-[10px] uppercase tracking-widest text-on-surface-variant">Website</p>
                <div className="grid gap-3 md:grid-cols-3">
                  {WO_THEME_IDS.map((id) => {
                    const theme = WO_THEMES[id]
                    const selected = editForm.theme_id === id
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setEditForm({ ...editForm, theme_id: id })}
                        className={`text-left border p-2 ${selected ? "border-secondary ring-2 ring-secondary/20" : "border-outline-variant hover:border-secondary/50"}`}
                      >
                        <div className="aspect-[4/3] overflow-hidden bg-surface-container">
                          <img src={theme.previewImage} alt="" className="w-full h-full object-cover" />
                        </div>
                        <p className="font-headline-sm text-base mt-2">{theme.name}</p>
                      </button>
                    )
                  })}
                </div>
              </section>

              <section className="space-y-3">
                <p className="font-label-md text-[10px] uppercase tracking-widest text-on-surface-variant">Plan & status</p>
                <div className="grid gap-3 md:grid-cols-2">
                  <label className="block">
                    <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">Plan</span>
                    <select
                      value={editForm.plan_code}
                      onChange={(e) => {
                        const plan = PLANS.find((p) => p.code === e.target.value)
                        setEditForm({ ...editForm, plan_code: e.target.value, max_active_projects: plan?.projects || editForm.max_active_projects })
                      }}
                      className="mt-1 w-full border border-outline-variant bg-white px-3 py-2 text-sm"
                    >
                      {PLANS.map((p) => (
                        <option key={p.code} value={p.code}>{p.label}</option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">Kuota proyek aktif</span>
                    <input
                      type="number"
                      min={1}
                      max={500}
                      value={editForm.max_active_projects}
                      onChange={(e) => setEditForm({ ...editForm, max_active_projects: Number(e.target.value) })}
                      className="mt-1 w-full border border-outline-variant bg-white px-3 py-2 text-sm"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">Status tagihan</span>
                    <select
                      value={editForm.billing_status}
                      onChange={(e) => setEditForm({ ...editForm, billing_status: e.target.value })}
                      className="mt-1 w-full border border-outline-variant bg-white px-3 py-2 text-sm"
                    >
                      {BILLING_STATUSES.map((b) => (
                        <option key={b.code} value={b.code}>{b.label}</option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">Status tenant</span>
                    <select
                      value={editForm.status === "suspended" ? "suspended" : "active"}
                      onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                      className="mt-1 w-full border border-outline-variant bg-white px-3 py-2 text-sm"
                    >
                      <option value="active">Aktif</option>
                      <option value="suspended">Suspended</option>
                    </select>
                  </label>
                </div>
              </section>

              <section className="space-y-3">
                <p className="font-label-md text-[10px] uppercase tracking-widest text-on-surface-variant">Komisi</p>
                <p className="text-[11px] text-on-surface-variant">
                  Berlaku khusus untuk organizer ini. Persentase boleh berbeda dari organizer lain.
                </p>
                <CommissionFields
                  rows={editCommissions}
                  onChange={updateEditCommission}
                  loading={editCommissionLoading}
                />
              </section>

              <section className="space-y-3">
                <p className="font-label-md text-[10px] uppercase tracking-widest text-on-surface-variant">Template undangan</p>
                <label className="flex items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={editTemplateRestrict}
                    onChange={(e) => setEditTemplateRestrict(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span>
                    Batasi template untuk organizer ini
                    <span className="block text-[11px] text-on-surface-variant">
                      Jika tidak dicentang, organizer melihat semua template aktif yang cocok dengan paket klien.
                    </span>
                  </span>
                </label>
                {editTemplateRestrict && (
                  <>
                    <input
                      value={editTemplateSearch}
                      onChange={(e) => setEditTemplateSearch(e.target.value)}
                      placeholder="Cari template…"
                      className="w-full border border-outline-variant bg-white px-3 py-2 text-sm"
                    />
                    {editTemplatesLoading ? (
                      <p className="text-sm text-on-surface-variant">Memuat template…</p>
                    ) : (
                      <div className="max-h-64 overflow-y-auto border border-outline-variant">
                        {editTemplates
                          .filter((tpl) => `${tpl.name} ${tpl.code}`.toLowerCase().includes(editTemplateSearch.toLowerCase()))
                          .map((tpl) => {
                            const checked = editTemplateIds.includes(tpl.id)
                            return (
                              <label key={tpl.id} className="flex items-center gap-3 border-b border-outline-variant/60 px-3 py-2 text-sm last:border-0">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={(e) =>
                                    setEditTemplateIds((ids) =>
                                      e.target.checked ? [...ids, tpl.id] : ids.filter((id) => id !== tpl.id),
                                    )
                                  }
                                />
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate font-semibold">{tpl.name}</span>
                                  <span className="block text-[10px] uppercase tracking-widest text-on-surface-variant">
                                    {tpl.code}{tpl.tier ? ` · ${tpl.tier}` : ""}
                                  </span>
                                </span>
                              </label>
                            )
                          })}
                        {editTemplates.length === 0 && <p className="px-3 py-2 text-sm text-on-surface-variant">Tidak ada template.</p>}
                      </div>
                    )}
                    <p className="text-[11px] text-on-surface-variant">{editTemplateIds.length} template dipilih.</p>
                  </>
                )}
              </section>
            </div>

            <div className="grid grid-cols-2 gap-2 border-t border-outline-variant px-5 py-4 sm:flex sm:items-center sm:justify-end">
              <button
                onClick={() => setEditId(null)}
                className="inline-flex items-center justify-center gap-1 border border-outline-variant px-4 py-2 text-xs font-label-md uppercase tracking-widest"
              >
                Batal
              </button>
              <button
                onClick={saveEdit}
                disabled={editSaving || editSlug.status === "checking"}
                className="inline-flex items-center justify-center gap-1 bg-primary text-on-primary px-5 py-2 text-xs font-label-md uppercase tracking-widest disabled:opacity-50"
              >
                {editSaving ? "Menyimpan…" : "Simpan perubahan"}
              </button>
            </div>
          </div>
        </div>
      )}

      {wizardOpen && (
        <div className="fixed inset-0 z-[60] bg-black/40 flex items-start justify-center overflow-y-auto p-4 md:p-8">
          <div className="w-full max-w-3xl bg-background border border-outline-variant shadow-2xl">
            <div className="flex items-center justify-between border-b border-outline-variant px-5 py-4">
              <div>
                <p className="font-label-md text-[10px] uppercase tracking-[0.18em] text-on-surface-variant">Tenant baru</p>
                <h2 className="font-headline-sm text-xl">Tambah Organizer</h2>
              </div>
              <button onClick={() => setWizardOpen(false)} className="w-9 h-9 flex items-center justify-center border border-outline-variant hover:bg-surface-container" aria-label="Tutup">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="flex gap-1 px-5 pt-4">
              {STEPS.map((s, i) => (
                <div key={s} className={`flex-1 border-t-2 pt-2 ${i <= step ? "border-secondary" : "border-outline-variant"}`}>
                  <p className={`text-[10px] font-label-md uppercase tracking-widest ${i <= step ? "text-secondary" : "text-on-surface-variant"}`}>
                    {i + 1}. {s}
                  </p>
                </div>
              ))}
            </div>

            <div className="p-5 space-y-4">
              {error && <p className="text-sm text-red-700 bg-red-50 border border-red-200 px-3 py-2">{error}</p>}

              {step === 0 && (
                <div className="grid gap-4 md:grid-cols-2">
                  <label className="block md:col-span-2">
                    <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">Nama organizer</span>
                    <input value={form.name} onChange={(e) => update("name", e.target.value)} className="mt-1 w-full border border-outline-variant bg-white px-3 py-2 text-sm" placeholder="Ever After Wedding Organizer" />
                  </label>
                  <label className="block md:col-span-2">
                    <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">Alamat website (subdomain)</span>
                    <div className="mt-1 flex items-center border border-outline-variant bg-white">
                      <span className="px-2 text-xs text-on-surface-variant">/o/</span>
                      <input
                        value={form.slug}
                        onChange={(e) => { setSlugTouched(true); update("slug", e.target.value.toLowerCase()) }}
                        className="w-full border-0 px-1 py-2 text-sm focus:ring-0"
                        placeholder="ever-after"
                      />
                    </div>
                    <SlugNote state={slugState} onUse={(value) => { setSlugTouched(true); update("slug", value) }} />
                    <p className="mt-1 text-[11px] text-on-surface-variant">
                      Dipakai untuk website `/o/{form.slug || "…"}` dan portal klien `/portal/{form.slug || "…"}`. Tidak boleh sama dengan organizer lain maupun subdomain undangan pasangan.
                    </p>
                  </label>
                  <label className="block">
                    <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">Kota</span>
                    <input value={form.city} onChange={(e) => update("city", e.target.value)} className="mt-1 w-full border border-outline-variant bg-white px-3 py-2 text-sm" placeholder="Jakarta" />
                  </label>
                  <label className="block">
                    <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">Jenis usaha</span>
                    <select value={form.vertical} onChange={(e) => update("vertical", e.target.value)} className="mt-1 w-full border border-outline-variant bg-white px-3 py-2 text-sm">
                      {VERTICALS.map((v) => (
                        <option key={v.code} value={v.code}>{v.label}</option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">WhatsApp</span>
                    <input value={form.whatsapp} onChange={(e) => update("whatsapp", e.target.value)} className="mt-1 w-full border border-outline-variant bg-white px-3 py-2 text-sm" placeholder="0812…" />
                  </label>
                  <label className="block">
                    <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">Email organizer</span>
                    <input value={form.email} onChange={(e) => update("email", e.target.value)} className="mt-1 w-full border border-outline-variant bg-white px-3 py-2 text-sm" placeholder="hello@everafter.id" />
                  </label>
                  <label className="block">
                    <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">Instagram</span>
                    <input value={form.instagram} onChange={(e) => update("instagram", e.target.value)} className="mt-1 w-full border border-outline-variant bg-white px-3 py-2 text-sm" placeholder="@everafter" />
                  </label>
                  <label className="block">
                    <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">TikTok</span>
                    <input value={form.tiktok} onChange={(e) => update("tiktok", e.target.value)} className="mt-1 w-full border border-outline-variant bg-white px-3 py-2 text-sm" placeholder="@everafter" />
                  </label>
                  <label className="block">
                    <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">Area layanan</span>
                    <input value={form.service_area} onChange={(e) => update("service_area", e.target.value)} className="mt-1 w-full border border-outline-variant bg-white px-3 py-2 text-sm" placeholder="Jakarta, Bogor, Bali" />
                  </label>
                  <div className="flex gap-4 md:col-span-2">
                    <label className="block">
                      <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">Warna utama</span>
                      <input type="color" value={form.primary_color} onChange={(e) => update("primary_color", e.target.value)} className="mt-1 h-10 w-20 border border-outline-variant bg-white p-1" />
                    </label>
                    <label className="block">
                      <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">Warna aksen</span>
                      <input type="color" value={form.accent_color} onChange={(e) => update("accent_color", e.target.value)} className="mt-1 h-10 w-20 border border-outline-variant bg-white p-1" />
                    </label>
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-4">
                  <label className="block">
                    <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">Tagline</span>
                    <input value={form.tagline} onChange={(e) => update("tagline", e.target.value)} className="mt-1 w-full border border-outline-variant bg-white px-3 py-2 text-sm" placeholder="Merancang hari yang tak terlupakan." />
                  </label>
                  <label className="block">
                    <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">Deskripsi singkat</span>
                    <textarea value={form.description} onChange={(e) => update("description", e.target.value)} rows={3} className="mt-1 w-full border border-outline-variant bg-white px-3 py-2 text-sm" placeholder="Tentang organizer, pendekatan kerja, dan pengalaman." />
                  </label>
                  <div>
                    <p className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant mb-2">Tema website</p>
                    <div className="grid gap-3 md:grid-cols-3">
                      {WO_THEME_IDS.map((id) => {
                        const theme = WO_THEMES[id]
                        const selected = form.theme_id === id
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => update("theme_id", id)}
                            className={`text-left border p-2 ${selected ? "border-secondary ring-2 ring-secondary/20" : "border-outline-variant hover:border-secondary/50"}`}
                          >
                            <div className="aspect-[4/3] overflow-hidden bg-surface-container">
                              <img src={theme.previewImage} alt="" className="w-full h-full object-cover" />
                            </div>
                            <p className="font-headline-sm text-base mt-2">{theme.name}</p>
                            <p className="text-[11px] text-on-surface-variant leading-snug mt-1">{theme.description}</p>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <p className="text-sm text-on-surface-variant">Pilih plan awal. Kuota bisa diubah kapan saja dari halaman ini.</p>
                  <div className="grid gap-3 md:grid-cols-3">
                    {PLANS.map((plan) => (
                      <button
                        key={plan.code}
                        type="button"
                        onClick={() => update("plan_code", plan.code)}
                        className={`text-left border p-4 ${form.plan_code === plan.code ? "border-secondary bg-secondary/5" : "border-outline-variant"}`}
                      >
                        <p className="font-label-md text-[10px] uppercase tracking-widest text-on-surface-variant">Plan</p>
                        <p className="font-headline-sm text-xl mt-1">{plan.label}</p>
                        <p className="text-sm text-on-surface-variant mt-1">{plan.hint}</p>
                      </button>
                    ))}
                  </div>
                  <label className="block max-w-xs">
                    <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">Kuota proyek aktif</span>
                    <input type="number" min={1} value={form.max_active_projects} onChange={(e) => update("max_active_projects", Number(e.target.value))} className="mt-1 w-full border border-outline-variant bg-white px-3 py-2 text-sm" />
                  </label>
                  <p className="text-xs text-on-surface-variant">Model harga saat ini: per proyek. Plan hanya membatasi jumlah proyek aktif.</p>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <p className="text-sm text-on-surface-variant">
                    Komisi ini berlaku khusus untuk organizer ini, jadi boleh berbeda dari organizer lain.
                  </p>
                  <CommissionFields rows={createCommissions} onChange={updateCreateCommission} />
                  <p className="text-xs text-on-surface-variant">
                    Nilai awal mengikuti komisi default. Ubah persen atau batas maksimum sebelum organizer dibuat.
                  </p>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <label className="block">
                      <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">Nama owner</span>
                      <input value={form.owner_name} onChange={(e) => update("owner_name", e.target.value)} className="mt-1 w-full border border-outline-variant bg-white px-3 py-2 text-sm" placeholder="Nama pemilik WO" />
                    </label>
                    <label className="block">
                      <span className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant">Email owner</span>
                      <input type="email" value={form.owner_email} onChange={(e) => update("owner_email", e.target.value)} className="mt-1 w-full border border-outline-variant bg-white px-3 py-2 text-sm" placeholder="owner@everafter.id" />
                    </label>
                  </div>
                  <div className="border border-outline-variant bg-surface-container-low p-4 text-sm space-y-1">
                    <p><span className="text-on-surface-variant">Organizer:</span> {form.name || "-"}</p>
                    <p><span className="text-on-surface-variant">Website:</span> /o/{form.slug || "-"}</p>
                    <p><span className="text-on-surface-variant">Portal klien:</span> /portal/{form.slug || "-"}</p>
                    <p><span className="text-on-surface-variant">Tema:</span> {WO_THEMES[form.theme_id].name}</p>
                    <p><span className="text-on-surface-variant">Plan:</span> {form.plan_code} · {form.max_active_projects} proyek</p>
                  </div>
                  <p className="text-xs text-on-surface-variant">
                    Owner akan menerima link aktivasi 7 hari untuk membuat password. Bagikan link tersebut via WhatsApp setelah organizer dibuat.
                  </p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 border-t border-outline-variant px-5 py-4 sm:flex sm:items-center sm:justify-between">
              <button onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} className="inline-flex items-center justify-center gap-1 border border-outline-variant px-4 py-2 text-xs font-label-md uppercase tracking-widest disabled:opacity-40">
                <span className="material-symbols-outlined text-[16px]">arrow_back</span> Kembali
              </button>
              {step < STEPS.length - 1 ? (
                <button onClick={nextStep} className="inline-flex items-center justify-center gap-1 bg-primary text-on-primary px-5 py-2 text-xs font-label-md uppercase tracking-widest">
                  Lanjut <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </button>
              ) : (
                <button onClick={submit} disabled={saving} className="inline-flex items-center justify-center gap-1 bg-primary text-on-primary px-5 py-2 text-xs font-label-md uppercase tracking-widest disabled:opacity-50">
                  {saving ? "Membuat…" : "Buat organizer"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {result && (
        <div className="fixed inset-0 z-[70] bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-background border border-outline-variant shadow-2xl">
            <div className="border-b border-outline-variant px-5 py-4 flex items-start justify-between gap-4">
              <div>
                <p className="font-label-md text-[10px] uppercase tracking-[0.18em] text-emerald-700">Organizer siap</p>
                <h2 className="font-headline-sm text-xl">{result.organization.name}</h2>
              </div>
              <button onClick={() => setResult(null)} className="w-9 h-9 flex items-center justify-center border border-outline-variant" aria-label="Tutup">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <p className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant mb-1">Link aktivasi owner</p>
                <div className="flex gap-2">
                  <input readOnly value={inviteUrl} className="flex-1 border border-outline-variant bg-white px-3 py-2 text-xs" />
                  <button onClick={() => copy("invite", inviteUrl)} className="border border-outline-variant px-3 py-2 text-xs font-label-md uppercase tracking-widest">
                    {copied === "invite" ? "Tersalin" : "Copy"}
                  </button>
                </div>
                <p className="text-[11px] text-on-surface-variant mt-1">Berlaku 7 hari · sekali pakai · untuk {result.invite.email}</p>
              </div>
              <div className="grid gap-2 text-sm">
                <div className="flex items-center justify-between border border-outline-variant px-3 py-2">
                  <span className="truncate">{siteUrl}</span>
                  <button onClick={() => copy("site", siteUrl)} className="text-[11px] font-label-md uppercase tracking-widest text-secondary">Copy</button>
                </div>
                <div className="flex items-center justify-between border border-outline-variant px-3 py-2">
                  <span className="truncate">{portalUrl}</span>
                  <button onClick={() => copy("portal", portalUrl)} className="text-[11px] font-label-md uppercase tracking-widest text-secondary">Copy</button>
                </div>
              </div>
              <div>
                <p className="text-[11px] font-label-md uppercase tracking-widest text-on-surface-variant mb-1">Pesan WhatsApp</p>
                <textarea readOnly value={waMessage} rows={8} className="w-full border border-outline-variant bg-white px-3 py-2 text-xs" />
                <button onClick={() => copy("wa", waMessage)} className="mt-2 w-full bg-secondary text-white px-4 py-2 text-xs font-label-md uppercase tracking-widest">
                  {copied === "wa" ? "Pesan tersalin" : "Copy pesan WhatsApp"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-[10px] font-label-md uppercase tracking-widest text-on-surface-variant">{label}</dt>
      <dd className="truncate">{value}</dd>
    </div>
  )
}

function SlugNote({ state, onUse }: { state: SlugState; onUse: (value: string) => void }) {
  if (state.status === "idle") return null
  if (state.status === "checking") {
    return <p className="mt-1 text-[11px] text-on-surface-variant">Memeriksa ketersediaan…</p>
  }
  if (state.status === "ok") {
    return <p className="mt-1 text-[11px] text-emerald-700">Alamat tersedia.</p>
  }
  return (
    <p className="mt-1 text-[11px] text-red-700">
      {state.message}
      {state.suggestion && (
        <button type="button" onClick={() => onUse(String(state.suggestion))} className="ml-1 underline font-semibold">
          Pakai {state.suggestion}
        </button>
      )}
    </p>
  )
}
