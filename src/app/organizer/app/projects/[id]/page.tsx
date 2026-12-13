"use client"

import { use, useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { copyPlainText } from "@/lib/clipboard"
import TransitionLink from "@/components/TransitionLink"
import { compressImage } from "@/lib/imageCompress"
import { formatIdDate } from "@/lib/formatDate"
import { waLink } from "@/lib/contact"
import { organizerPortalAbsolute } from "@/lib/organizerUrl"
import { coupleLabel } from "@/lib/projectName"
import { DEFAULT_WO_STAGES, woStageLabel, woStageProgress, type WoStage } from "@/lib/woStages"
import { normalizeAttachments, type WoAttachment } from "@/lib/attachments"
import { PACKAGE_LABELS } from "@/lib/packages"

type PackageRow = { id: string; name: string; price: number; inclusions: string[]; entitlement_package_code: string | null }
type Project = {
  id: string
  bride_name: string
  groom_name: string
  slug: string
  estimated_wedding_date: string
  estimated_guest_count: number
  whatsapp_number: string
  package_type: string
  payment_status: string
  dp_amount?: number | null
  payment_method?: string | null
  payment_note?: string | null
  paid_at?: string | null
  total_project_cost: number
  is_published: boolean
  organization_id: string
  wo_package_id: string | null
  galeri_addon?: boolean | null
  galeri_photos_per_guest?: number | null
  galeri_guest_count?: number | null
  wo_stage: string
  wo_progress: number
  wo_project_price: number | null
  created_at: string
  wo_packages: PackageRow | PackageRow[] | null
}
type Update = { id: string; stage_code: string | null; title: string; body: string | null; progress: number | null; visibility: string; attachments?: unknown; created_at: string }
type ProjectPackageRow = {
  id: string
  package_name: string
  price: number | string
  qty: number | null
  is_primary: boolean | null
  product_code: string | null
  wo_packages: { entitlement_package_code: string | null } | { entitlement_package_code: string | null }[] | null
}
type PackageReviewRow = {
  id: string
  kind: string
  status: string
  current_package_type: string | null
  requested_package_type: string | null
  note: string | null
  created_at: string
  reviewed_at: string | null
}
type ProjectProduct = { id: string; package_code: string; status: string; activated_at: string; order_id: string | null }
type ProjectOrder = {
  id: string
  package_code: string
  price: number
  commission_amount: number
  net_amount: number
  status: string
  note: string | null
  paid_at: string | null
  created_at: string
}
type CatalogueOption = { code: string; name: string; price: number; commission: number; net: number; price_is_from: boolean }
type CatalogueGroupOption = { key: string; label: string; items: CatalogueOption[] }
type Task = {
  id: string
  title: string
  notes: string | null
  due_date: string | null
  status: string
  client_visible: boolean
  client_can_complete: boolean
  requires_attachment: boolean
  attachment_prompt: string | null
  client_completed_at: string | null
  client_note: string | null
  client_attachments: unknown
  completed_by: string | null
  sort_order: number
}

function pkgOf(p: Project | null) {
  if (!p) return null
  return Array.isArray(p.wo_packages) ? p.wo_packages[0] : p.wo_packages
}
function rupiah(n: number | null | undefined) {
  return `Rp${Math.round(Number(n) || 0).toLocaleString("id-ID")}`
}
function when(iso: string) {
  return new Date(iso).toLocaleString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })
}

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [project, setProject] = useState<Project | null>(null)
  const [inviteUpsellOpen, setInviteUpsellOpen] = useState(false)
  const [updates, setUpdates] = useState<Update[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [clientOrderId, setClientOrderId] = useState<string | null>(null)
  const [packages, setPackages] = useState<PackageRow[]>([])
  const [stages, setStages] = useState<WoStage[]>(DEFAULT_WO_STAGES)
  const [clientPin, setClientPin] = useState<string | null>(null)
  const [claim, setClaim] = useState<{ claimed: boolean; claimed_at: string | null; expires_at: string | null } | null>(null)
  const [products, setProducts] = useState<ProjectProduct[]>([])
  const [orders, setOrders] = useState<ProjectOrder[]>([])
  const [pendingReview, setPendingReview] = useState<
    { id: string; kind: string; current_package_type: string | null; requested_package_type: string | null }[]
  >([])
  const [catalogueGroups, setCatalogueGroups] = useState<CatalogueGroupOption[]>([])
  const [projectPackages, setProjectPackages] = useState<ProjectPackageRow[]>([])
  const [reviews, setReviews] = useState<PackageReviewRow[]>([])
  const [packagesTotal, setPackagesTotal] = useState(0)
  const [rowSwap, setRowSwap] = useState<Record<string, string>>({})
  const [rowBusy, setRowBusy] = useState("")
  const [pickerFor, setPickerFor] = useState("")
  const [productCode, setProductCode] = useState("")
  const [productBusy, setProductBusy] = useState(false)
  const [claimLink, setClaimLink] = useState("")
  const [claimBusy, setClaimBusy] = useState(false)
  const [attachments, setAttachments] = useState<WoAttachment[]>([])
  const [uploading, setUploading] = useState(false)
  const attachmentInputRef = useRef<HTMLInputElement>(null)
  const [orgSlug, setOrgSlug] = useState("")
  const [orgName, setOrgName] = useState("")
  const [orgLogo, setOrgLogo] = useState<string | null>(null)
  const [orgAccent, setOrgAccent] = useState("#8D4D39")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)
  const [mobileTab, setMobileTab] = useState<"timeline" | "tasks" | "package" | "access">("timeline")
  const [updateOpen, setUpdateOpen] = useState(false)

  const [stage, setStage] = useState("new")
  const [progress, setProgress] = useState(0)
  const [updTitle, setUpdTitle] = useState("")
  const [updBody, setUpdBody] = useState("")
  const [updVisibility, setUpdVisibility] = useState("client")
  const [taskTitle, setTaskTitle] = useState("")
  const [taskDue, setTaskDue] = useState("")
  const [taskVisible, setTaskVisible] = useState(true)
  const [taskClientCanComplete, setTaskClientCanComplete] = useState(true)
  const [taskRequiresAttachment, setTaskRequiresAttachment] = useState(false)
  const [taskPrompt, setTaskPrompt] = useState("")

  const hasStandaloneActive = products.some(
    (p) =>
      p.status === "active" &&
      (["essential", "signature", "prestige", "elite"].includes(p.package_code) || p.package_code.startsWith("dgb_")),
  )

  const productGroups = catalogueGroups
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) => ["essential", "signature", "prestige", "elite"].includes(item.code) || item.code.startsWith("dgb_"),
      ),
    }))
    .filter((group) => group.items.length > 0)

  async function createProductOrder(e: React.FormEvent) {
    e.preventDefault()
    if (!productCode) return
    setProductBusy(true)
    try {
      const res = await fetch(`/api/organizer/projects/${id}/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: productCode }),
      })
      const data = await res.json()
      if (!res.ok) {
        alert(data.error || "Gagal membuat order")
        return
      }
      setProductCode("")
      await load()
    } finally {
      setProductBusy(false)
    }
  }

  async function changeProduct() {
    if (!productCode) return
    setProductBusy(true)
    try {
      const res = await fetch(`/api/organizer/projects/${id}/products/change`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: productCode }),
      })
      const data = await res.json()
      if (!res.ok) {
        alert(data.error || "Gagal mengganti produk")
        return
      }
      setProductCode("")
      await load()
      if (data.review) alert("Perubahan produk diajukan ke Aksaraa untuk ditinjau.")
    } finally {
      setProductBusy(false)
    }
  }

  async function updateOrder(orderId: string, action: "pay" | "cancel") {
    setProductBusy(true)
    try {
      const res = await fetch(`/api/organizer/projects/${id}/products/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      })
      const data = await res.json()
      if (!res.ok) {
        alert(data.error || "Gagal memperbarui order")
        return
      }
      await load()
    } finally {
      setProductBusy(false)
    }
  }

  async function createClaimLink() {
    setClaimBusy(true)
    try {
      const res = await fetch(`/api/organizer/projects/${id}/claim`, { method: "POST" })
      const data = await res.json()
      if (!res.ok) {
        alert(data.error || "Gagal membuat tautan klaim")
        return
      }
      setClaimLink(`${window.location.origin}${data.claim.path}`)
      await load()
    } finally {
      setClaimBusy(false)
    }
  }

  async function load() {
    const [pRes, pkgRes, meRes, prodRes, catRes] = await Promise.all([
      fetch(`/api/organizer/projects/${id}`, { cache: "no-store" }),
      fetch("/api/organizer/packages", { cache: "no-store" }),
      fetch("/api/organizer/me", { cache: "no-store" }),
      fetch(`/api/organizer/projects/${id}/products`, { cache: "no-store" }),
      fetch("/api/organizer/catalogue", { cache: "no-store" }),
    ])
    const pData = await pRes.json()
    const pkgData = await pkgRes.json()
    const meData = await meRes.json()
    if (!pRes.ok) {
      setError(pData.error || "Proyek tidak ditemukan")
      setLoading(false)
      return
    }
    setProject(pData.project)
    setPendingReview(pData.pending_review || [])
    setProjectPackages(pData.project_packages || [])
    setReviews(pData.reviews || [])
    setPackagesTotal(Number(pData.packages_total) || 0)
    setUpdates(pData.updates || [])
    setTasks(pData.tasks || [])
    setClientOrderId(pData.client_order_id || null)
    setPackages((pkgData.packages || []).filter((p: PackageRow) => p.id))
    if (prodRes.ok) {
      const prodData = await prodRes.json()
      setProducts(prodData.products || [])
      setOrders(prodData.orders || [])
    }
    if (catRes.ok) {
      const catData = await catRes.json()
      setCatalogueGroups(
        (catData.groups || []).map((group: { key: string; label: string; items: CatalogueOption[] }) => ({
          key: group.key,
          label: group.label,
          items: group.items.map((item) => ({
            code: item.code,
            name: item.name,
            price: item.price,
            commission: item.commission,
            net: item.net,
            price_is_from: item.price_is_from,
          })),
        })),
      )
    }
    const loadedStages: WoStage[] = pData.stages?.length ? pData.stages : DEFAULT_WO_STAGES
    setStages(loadedStages)
    setClientPin(pData.client_pin || null)
    setClaim(pData.claim || null)
    setOrgSlug(meData.organization?.slug || "")
    setOrgName(meData.organization?.name || "")
    setOrgLogo(meData.organization?.logo_url || null)
    setOrgAccent(meData.organization?.primary_color || "#8D4D39")
    const loadedStage = loadedStages.some((s) => s.code === pData.project.wo_stage) ? pData.project.wo_stage : loadedStages[0].code
    setStage(loadedStage)
    setProgress(pData.project.wo_progress ?? woStageProgress(loadedStage, loadedStages))
    setLoading(false)
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  async function patch(body: Record<string, unknown>) {
    setSaving(true)
    setError("")
    try {
      const res = await fetch(`/api/organizer/projects/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan")
      await load()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  async function uploadAttachment(file: File) {
    setUploading(true)
    setError("")
    try {
      const isImage = file.type.startsWith("image/")
      const body = isImage ? await compressImage(file, { maxBytes: 1.75 * 1024 * 1024, maxDimension: 2400 }) : file
      const form = new FormData()
      form.append("file", body)
      const res = await fetch(`/api/organizer/projects/${id}/attachments`, { method: "POST", body: form })
      const data = await res.json()
      if (!res.ok || !data.attachment) throw new Error(data.error || "Gagal mengunggah lampiran")
      setAttachments((prev) => [...prev, data.attachment as WoAttachment])
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setUploading(false)
      if (attachmentInputRef.current) attachmentInputRef.current.value = ""
    }
  }

  async function postUpdate(e: React.FormEvent) {
    e.preventDefault()
    if (!updTitle.trim()) return
    setSaving(true)
    setError("")
    try {
      const res = await fetch(`/api/organizer/projects/${id}/updates`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: updTitle, body: updBody, stage_code: stage, progress, visibility: updVisibility, attachments }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan update")
      setUpdTitle("")
      setUpdBody("")
      setAttachments([])
      setUpdateOpen(false)
      await load()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  async function addTask(e: React.FormEvent) {
    e.preventDefault()
    if (!taskTitle.trim()) return
    setSaving(true)
    try {
      const res = await fetch(`/api/organizer/projects/${id}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: taskTitle,
          due_date: taskDue || null,
          client_visible: taskVisible,
          client_can_complete: taskClientCanComplete,
          requires_attachment: taskRequiresAttachment,
          attachment_prompt: taskPrompt,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Gagal membuat task")
      setTaskTitle("")
      setTaskDue("")
      setTaskPrompt("")
      await load()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  async function createOrderForProduct(code: string) {
    setProductBusy(true)
    setError("")
    const res = await fetch(`/api/organizer/projects/${id}/products`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) setError(data.error || "Gagal membuat order.")
    setProductBusy(false)
    await load()
  }

  async function swapPackageRow(packageRowId: string) {
    const nextId = rowSwap[packageRowId]
    if (!nextId) return
    setRowBusy(packageRowId)
    setError("")
    const res = await fetch(`/api/organizer/projects/${id}/packages/${packageRowId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ wo_package_id: nextId }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) setError(data.error || "Gagal mengganti paket.")
    else if (data.review_required) setError("Paket diganti. Perubahan produk diajukan ke Aksaraa untuk ditinjau.")
    setRowBusy("")
    setRowSwap((prev) => ({ ...prev, [packageRowId]: "" }))
    setPickerFor("")
    await load()
  }

  async function toggleTask(task: Task) {
    const next = task.status === "done" ? "todo" : "done"
    await fetch(`/api/organizer/projects/${id}/tasks`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ task_id: task.id, status: next }),
    })
    await load()
  }

  const origin = typeof window !== "undefined" ? window.location.origin : ""
  const portalUrl = orgSlug ? organizerPortalAbsolute(orgSlug, id) : ""
  const invitationUrl = project ? `${origin}/w/${project.slug}` : ""
  const currentPackage = pkgOf(project)
  const packageTotal = packagesTotal > 0 ? packagesTotal : Number(project?.wo_project_price) || 0
  const packageCount = projectPackages.length
  const invitationActive = Boolean(project?.package_type)
  const doneTasks = useMemo(() => tasks.filter((t) => t.status === "done").length, [tasks])

  if (loading) return <p className="text-sm text-brand-slate">Memuat proyek…</p>
  if (!project) return <div className="border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error || "Proyek tidak ditemukan."}</div>

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href="/organizer/app/projects" className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate hover:text-brand-charcoal">← Semua proyek</Link>
          <h1 className="font-headline-md text-3xl mt-2">{coupleLabel(project.bride_name, project.groom_name)}</h1>
          <p className="mt-1 text-sm text-brand-slate">{formatIdDate(project.estimated_wedding_date)} · {project.estimated_guest_count} tamu · {project.whatsapp_number}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {invitationActive ? (
            <TransitionLink
              href={`/dashboard/${project.id}?from=organizer&project=${project.id}`}
              label="Membuka dashboard undangan"
              accent={orgAccent}
              name={orgName}
              logo={orgLogo}
              className="bg-brand-charcoal text-brand-cream px-3 py-2 text-[10px] font-label-md uppercase tracking-widest"
            >
              Dashboard undangan
            </TransitionLink>
          ) : (
            <button
              onClick={() => setInviteUpsellOpen(true)}
              className="bg-brand-terracotta px-3 py-2 text-[10px] font-label-md uppercase tracking-widest text-white"
            >
              Aktifkan undangan
            </button>
          )}
          {portalUrl && (
            <button onClick={() => copyPlainText(portalUrl)} className="border border-brand-border px-3 py-2 text-[10px] font-label-md uppercase tracking-widest hover:bg-white">
              Copy link portal
            </button>
          )}
          {invitationActive && (
            <a href={invitationUrl} target="_blank" rel="noreferrer" className="border border-brand-border px-3 py-2 text-[10px] font-label-md uppercase tracking-widest hover:bg-white">
              Preview undangan
            </a>
          )}
        </div>
      </div>

      {error && <p className="text-sm text-red-700 bg-red-50 border border-red-200 px-3 py-2">{error}</p>}

      <div className="space-y-3">
        <div className="border border-brand-border bg-white p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">Tahap</p>
              <p className="font-headline-sm text-lg mt-1">{woStageLabel(project.wo_stage, stages)}</p>
            </div>
            <button
              onClick={() => setUpdateOpen(true)}
              className="inline-flex shrink-0 items-center gap-1 border border-brand-border px-2 py-1 text-[8px] font-label-md uppercase tracking-widest text-brand-terracotta transition-colors hover:border-brand-terracotta"
            >
              <span className="material-symbols-outlined text-[13px]">edit</span>
              Update
            </button>
          </div>
          <div className="mt-2 h-1.5 bg-brand-goldMuted/30"><div className="h-full bg-brand-terracotta" style={{ width: `${project.wo_progress}%` }} /></div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="border border-brand-border bg-white p-4">
            <p className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">Paket</p>
            <p className="font-headline-sm text-lg mt-1">
              {packageCount > 1 ? `${packageCount} paket` : currentPackage?.name || "Belum dipilih"}
            </p>
            <p className="text-[11px] text-brand-slate mt-1">{rupiah(packageTotal)}</p>
          </div>
          <div className="border border-brand-border bg-white p-4">
            <p className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">Task</p>
            <p className="font-headline-sm text-lg mt-1">{doneTasks}/{tasks.length} selesai</p>
            <p className="text-[11px] text-brand-slate mt-1">{project.is_published ? "Undangan aktif" : "Undangan belum aktif"}</p>
          </div>
        </div>

        <a
          href={clientOrderId ? `/organizer/app/orders/${clientOrderId}` : "/organizer/app/orders"}
          className="flex items-center justify-between border border-brand-border bg-white px-4 py-3 text-[11px] text-brand-slate hover:border-brand-charcoal"
        >
          <span>
            Pembayaran klien ke organizer dikelola di <span className="font-semibold text-brand-charcoal">Pesanan</span>
          </span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
        </a>
      </div>

      <div className="lg:hidden sticky top-16 z-20 -mx-4 px-4 py-2 bg-brand-cream/95 backdrop-blur border-y border-brand-border">
        <div className="flex gap-1 overflow-x-auto no-scrollbar">
          {([
            ["timeline", "Timeline"],
            ["tasks", "Task"],
            ["package", "Paket"],
            ["access", "Akses"],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setMobileTab(key)}
              className={`shrink-0 px-3 py-1.5 text-[10px] font-label-md uppercase tracking-widest border ${mobileTab === key ? "bg-brand-terracotta text-white border-brand-terracotta" : "border-brand-border bg-white"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          {updateOpen && <div className="fixed inset-0 z-[60] bg-black/40 lg:hidden" onClick={() => setUpdateOpen(false)} aria-hidden />}
          <section className={`border border-brand-border bg-white ${updateOpen ? "fixed inset-x-0 bottom-0 z-[70] max-h-[88vh] overflow-y-auto rounded-t-2xl shadow-2xl block" : "hidden"} lg:static lg:block lg:max-h-none lg:overflow-visible lg:rounded-2xl lg:shadow-none`}>
            <div className="px-4 py-3 border-b border-brand-border flex items-start justify-between gap-3">
              <div>
                <h2 className="font-headline-sm text-lg">Update status</h2>
                <p className="text-[11px] text-brand-slate mt-0.5">Klien melihat update dengan visibilitas “client”.</p>
              </div>
              <button onClick={() => setUpdateOpen(false)} className="lg:hidden w-9 h-9 border border-brand-border flex items-center justify-center shrink-0" aria-label="Tutup">
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <form onSubmit={postUpdate} className="p-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Tahap</span>
                  <select value={stage} onChange={(e) => { setStage(e.target.value); setProgress(woStageProgress(e.target.value, stages)) }} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm">
                    {stages.map((s) => <option key={s.code} value={s.code}>{s.label}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Progress {progress}%</span>
                  <input type="range" min={0} max={100} step={5} value={progress} onChange={(e) => setProgress(Number(e.target.value))} className="mt-3 w-full" />
                </label>
              </div>
              <label className="block">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Judul update</span>
                <input value={updTitle} onChange={(e) => setUpdTitle(e.target.value)} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm" placeholder="Contoh: Moodboard disetujui" />
              </label>
              <label className="block">
                <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">Catatan untuk klien</span>
                <textarea value={updBody} onChange={(e) => setUpdBody(e.target.value)} rows={3} className="mt-1 w-full border border-brand-border bg-white px-3 py-2 text-sm" placeholder="Detail progres, next step, atau hal yang perlu diputuskan klien." />
              </label>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={attachmentInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm,video/quicktime,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) uploadAttachment(file)
                    }}
                  />
                  <button type="button" onClick={() => attachmentInputRef.current?.click()} disabled={uploading} className="inline-flex items-center gap-1 border border-brand-border bg-white px-2.5 py-1.5 text-[10px] font-label-md uppercase tracking-widest disabled:opacity-50">
                    <span className="material-symbols-outlined text-[14px]">{uploading ? "progress_activity" : "upload_file"}</span>
                    {uploading ? "Mengunggah…" : "Lampiran"}
                  </button>
                  <span className="text-[10px] text-brand-slate">Gambar, video, atau dokumen (MoM PDF/DOCX)</span>
                </div>
                {attachments.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {attachments.map((a, i) => (
                      <div key={a.url} className="flex items-center justify-between gap-2 border border-brand-border bg-brand-cream px-2 py-1.5 text-[11px]">
                        <span className="truncate">{a.kind === "document" ? "📄" : a.kind === "video" ? "🎬" : "🖼"} {a.name}</span>
                        <button type="button" onClick={() => setAttachments((prev) => prev.filter((_, idx) => idx !== i))} className="text-red-700" aria-label="Hapus lampiran">
                          <span className="material-symbols-outlined text-[14px]">close</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <select value={updVisibility} onChange={(e) => setUpdVisibility(e.target.value)} className="border border-brand-border bg-white px-2 py-1.5 text-xs">
                  <option value="client">Terlihat klien</option>
                  <option value="internal">Internal saja</option>
                </select>
                <button type="submit" disabled={saving || !updTitle.trim()} className="w-full sm:w-auto bg-brand-charcoal text-brand-cream px-4 py-2 text-[10px] font-label-md uppercase tracking-widest disabled:opacity-50">
                  {saving ? "Menyimpan…" : "Simpan update"}
                </button>
              </div>
            </form>
          </section>

          <section className={`border border-brand-border bg-white ${mobileTab === "timeline" ? "block" : "hidden"} lg:block`}>
            <div className="px-4 py-3 border-b border-brand-border">
              <h2 className="font-headline-sm text-lg">Timeline</h2>
            </div>
            <div className="p-4 space-y-4">
              {updates.length === 0 && <p className="text-sm text-brand-slate">Belum ada update.</p>}
              {updates.map((u) => (
                <div key={u.id} className="border-l-2 border-brand-terracotta/40 pl-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold">{u.title}</p>
                    <span className={`text-[9px] font-label-md uppercase tracking-widest border px-1.5 py-0.5 ${u.visibility === "internal" ? "border-amber-300 bg-amber-50 text-amber-800" : "border-emerald-300 bg-emerald-50 text-emerald-800"}`}>
                      {u.visibility === "internal" ? "Internal" : "Klien"}
                    </span>
                  </div>
                  {u.body && <p className="text-[12px] text-brand-slate mt-1 whitespace-pre-line">{u.body}</p>}
                  <p className="text-[10px] text-brand-slate mt-1">{when(u.created_at)}{u.stage_code ? ` · ${woStageLabel(u.stage_code, stages)}` : ""}{u.progress != null ? ` · ${u.progress}%` : ""}</p>
                  {normalizeAttachments(u.attachments).length > 0 && (
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      {normalizeAttachments(u.attachments).map((a) => (
                        <div key={a.url} className="border border-brand-border bg-brand-cream p-2">
                          {a.kind === "image" && <img src={a.url} alt={a.name} className="w-full max-h-56 object-contain" />}
                          {a.kind === "video" && <video src={a.url} controls className="w-full max-h-56" />}
                          {a.kind === "document" && (
                            <a href={a.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-[11px] underline">
                              <span className="material-symbols-outlined text-[15px]">description</span> {a.name}
                            </a>
                          )}
                          {a.kind !== "document" && <p className="mt-1 text-[9px] text-brand-slate truncate">{a.name}</p>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className={`border border-brand-border bg-white ${mobileTab === "package" ? "block" : "hidden"} lg:block`}>
            <div className="px-4 py-3 border-b border-brand-border">
              <h2 className="font-headline-sm text-lg">Paket klien</h2>
            </div>
            <div className="p-4 space-y-3">
              {packageCount === 0 && (
                <p className="text-[12px] text-brand-slate">Belum ada paket tercatat untuk proyek ini.</p>
              )}

              {projectPackages.map((row) => {
                const qty = Number(row.qty) || 1
                const rowPkg = Array.isArray(row.wo_packages) ? row.wo_packages[0] : row.wo_packages
                const product = row.product_code || rowPkg?.entitlement_package_code || null
                const rowOrder = product
                  ? orders.find((order) => order.package_code === product && order.status !== "cancelled")
                  : null
                const related = reviews.filter(
                  (review) =>
                    review.kind === "package" &&
                    (review.requested_package_type === product || review.current_package_type === product),
                )
                const pendingRow = related.find((review) => review.status === "pending") || null
                const rejectedRow = related.find((review) => review.status === "rejected") || null
                const badge = rowOrder
                  ? rowOrder.status === "paid"
                    ? "Lunas"
                    : rowOrder.status === "pending_payment"
                      ? "Menunggu bayar"
                      : rowOrder.status
                  : "Belum ada order"
                const badgeClass =
                  rowOrder?.status === "paid"
                    ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                    : rowOrder?.status === "pending_payment"
                      ? "border-amber-300 bg-amber-50 text-amber-800"
                      : "border-brand-border bg-brand-cream text-brand-slate"
                return (
                  <div key={row.id} className="space-y-2.5 rounded-2xl border border-brand-border bg-white p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[15px] font-semibold leading-tight">
                          {row.package_name}
                          {qty > 1 ? ` × ${qty}` : ""}
                        </p>
                        <p className="mt-0.5 text-[13px] text-brand-slate">
                          {rupiah((Number(row.price) || 0) * qty)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPickerFor(pickerFor === row.id ? "" : row.id)}
                        className="h-8 shrink-0 rounded-full border border-brand-border px-3 text-[9px] font-label-md uppercase tracking-widest"
                      >
                        Ganti
                      </button>
                    </div>

                    {product ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[9px] font-label-md uppercase tracking-[0.14em] text-brand-slate">
                          Aksaraa {PACKAGE_LABELS[product] || product}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[9px] font-label-md uppercase tracking-widest ${badgeClass}`}
                        >
                          {badge}
                        </span>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <p className="text-[9px] font-label-md uppercase tracking-[0.14em] text-brand-slate">
                          Tanpa produk Aksaraa
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            document.getElementById("produk-aksaraa")?.scrollIntoView({ behavior: "smooth", block: "center" })
                          }
                          className="rounded-lg border border-brand-terracotta/40 px-3 py-1.5 text-[9px] font-label-md uppercase tracking-widest text-brand-terracotta"
                        >
                          + Tambah produk Aksaraa
                        </button>
                        <p className="text-[11px] text-brand-slate">Paket ini tidak termasuk produk undangan.</p>
                      </div>
                    )}

                    {pendingRow && (
                      <p className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-[11px] leading-5 text-amber-900">
                        {`Perubahan paket Aksaraa (${PACKAGE_LABELS[pendingRow.current_package_type || ""] || pendingRow.current_package_type || "tanpa produk"} → ${PACKAGE_LABELS[pendingRow.requested_package_type || ""] || pendingRow.requested_package_type || "tanpa produk"}) menunggu tinjauan ops`}
                      </p>
                    )}

                    {rejectedRow && (
                      <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[11px] leading-5 text-red-700">
                        Perubahan paket Aksaraa ditolak{rejectedRow.note ? `: ${rejectedRow.note}` : "."}
                      </p>
                    )}

                    {product && !rowOrder && (
                      <button
                        type="button"
                        onClick={() => createOrderForProduct(product)}
                        disabled={productBusy}
                        className="rounded-lg border border-brand-border px-3 py-2 text-[9px] font-label-md uppercase tracking-widest disabled:opacity-50"
                      >
                        {productBusy ? "Memproses…" : "Buat order"}
                      </button>
                    )}

                    {pickerFor === row.id && (
                      <div className="flex gap-1.5 rounded-lg border border-brand-border bg-brand-cream/60 p-2">
                        <select
                          value={rowSwap[row.id] ?? ""}
                          onChange={(e) => setRowSwap((prev) => ({ ...prev, [row.id]: e.target.value }))}
                          className="h-9 min-w-0 flex-1 border border-brand-border bg-white px-2 text-[11px]"
                        >
                          <option value="">Pilih paket…</option>
                          {packages.map((option) => (
                            <option key={option.id} value={option.id}>
                              {option.name} · {rupiah(option.price)}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => swapPackageRow(row.id)}
                          disabled={rowBusy !== "" || !rowSwap[row.id]}
                          className="h-9 shrink-0 bg-brand-charcoal px-3 text-[8px] font-label-md uppercase tracking-widest text-brand-cream disabled:opacity-40"
                        >
                          {rowBusy === row.id ? "Menyimpan…" : "Simpan"}
                        </button>
                      </div>
                    )}

                    {product && (
                      <div className="grid grid-cols-2 gap-2">
                        <a
                          href={`${origin}/w/${project.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-lg border border-brand-border py-2 text-center text-[9px] font-label-md uppercase tracking-widest"
                        >
                          Preview undangan
                        </a>
                        <Link
                          href={`/dashboard/${project.id}?from=organizer&project=${project.id}`}
                          className="rounded-lg bg-brand-charcoal py-2 text-center text-[9px] font-label-md uppercase tracking-widest text-brand-cream"
                        >
                          Dashboard
                        </Link>
                      </div>
                    )}
                  </div>
                )
              })}

              <div className="flex items-center justify-between border-t border-brand-border pt-2 text-[12px]">
                <span className="text-brand-slate">{packageCount} paket</span>
                <span className="font-semibold">{rupiah(packageTotal)}</span>
              </div>

              <p className="text-[10px] text-brand-slate">Harga ini adalah harga organizer ke klien. Biaya Aksaraa dihitung terpisah.</p>

              {pendingReview.length > 0 && (
                <div className="border border-amber-300 bg-amber-50 px-3 py-2.5 text-[11px] text-amber-900">
                  <p className="font-semibold">Sedang ditinjau Aksaraa</p>
                  {pendingReview.map((review) => (
                    <p key={review.id} className="mt-0.5 leading-5">
                      {review.kind === "gallery"
                        ? "Perubahan kuota galeri tamu menunggu persetujuan Aksaraa."
                        : `Perubahan produk: ${PACKAGE_LABELS[review.current_package_type || ""] || "Tanpa produk"} → ${PACKAGE_LABELS[review.requested_package_type || ""] || "Tanpa produk"}.`}
                    </p>
                  ))}
                  <p className="mt-1 text-[10px]">Hubungi Aksaraa untuk mempercepat proses.</p>
                </div>
              )}

              <a href="/organizer/app/catalogue" className="inline-flex items-center gap-1 text-[10px] font-label-md uppercase tracking-widest text-brand-terracotta underline">
                Buka katalog Aksaraa
                <span className="material-symbols-outlined text-[14px]">open_in_new</span>
              </a>

              <div id="produk-aksaraa" className="border-t border-brand-border pt-3 space-y-2">
                {(() => {
                  const activeProducts = products.filter((p) => p.status === "active")
                  const includedCode = currentPackage?.entitlement_package_code || null
                  const includedOrder = includedCode
                    ? orders.find((o) => o.package_code === includedCode && (o.status === "pending_payment" || o.status === "paid"))
                    : null
                  return (
                    <>
                      <div className="flex items-center justify-between">
                        <p className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">Produk Aksaraa</p>
                        <span className="text-[10px] text-brand-slate">
                          {activeProducts.length > 0 ? `${activeProducts.length} aktif` : includedCode ? "Termasuk paket" : "0 aktif"}
                        </span>
                      </div>

                      {activeProducts.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {activeProducts.map((p) => (
                            <span key={p.id} className="border border-brand-border bg-brand-cream px-2 py-0.5 text-[10px] font-label-md uppercase tracking-widest">
                              {PACKAGE_LABELS[p.package_code] || p.package_code}
                            </span>
                          ))}
                        </div>
                      ) : includedCode ? (
                        <p className="text-[11px] text-brand-slate">
                          Termasuk: <span className="font-semibold text-brand-charcoal">{PACKAGE_LABELS[includedCode] || includedCode}</span>
                          {includedOrder
                            ? ` · ${includedOrder.status === "paid" ? "Lunas" : "Menunggu pembayaran"}`
                            : " · belum ada order"}
                        </p>
                      ) : (
                        <p className="text-[11px] text-brand-slate">Belum ada produk Aksaraa yang aktif di proyek ini.</p>
                      )}

                      {activeProducts.length === 0 && includedCode && !includedOrder && (
                        <p className="text-[10px] text-amber-700">Order untuk produk ini belum tercatat. Simpan ulang paket klien untuk membuatnya.</p>
                      )}
                    </>
                  )
                })()}

                {orders.length > 0 && (
                  <div className="space-y-1.5">
                    {orders.slice(0, 8).map((order) => (
                      <div key={order.id} className="border border-brand-border px-2.5 py-2">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-[12px] font-semibold">{PACKAGE_LABELS[order.package_code] || order.package_code}</p>
                          <span
                            className={`shrink-0 border px-1.5 py-0.5 text-[9px] font-label-md uppercase tracking-widest ${
                              order.status === "paid"
                                ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                                : order.status === "cancelled"
                                  ? "border-neutral-300 bg-neutral-50 text-neutral-600"
                                  : "border-amber-300 bg-amber-50 text-amber-800"
                            }`}
                          >
                            {order.status === "paid" ? "Lunas" : order.status === "cancelled" ? "Dibatalkan" : "Menunggu bayar"}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[10px] text-brand-slate">
                          {rupiah(order.price)} · komisi {rupiah(order.commission_amount)} · setor {rupiah(order.net_amount)}
                        </p>
                        {order.status === "pending_payment" && (
                          <div className="mt-1.5">
                            <button
                              type="button"
                              onClick={() => updateOrder(order.id, "cancel")}
                              disabled={productBusy}
                              className="w-full border border-brand-border px-2 py-1.5 text-[9px] font-label-md uppercase tracking-widest disabled:opacity-50"
                            >
                              Batalkan order
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {hasStandaloneActive ? (
                  <div className="space-y-1.5">
                    <select
                      value={productCode}
                      onChange={(e) => setProductCode(e.target.value)}
                      className="w-full border border-brand-border bg-white px-2 py-2 text-xs"
                    >
                      <option value="">Ganti produk Aksaraa…</option>
                      {productGroups.map((group) => (
                        <optgroup key={group.key} label={group.label}>
                          {group.items.map((item) => (
                            <option key={item.code} value={item.code}>
                              {item.name} · {rupiah(item.price)}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={changeProduct}
                      disabled={!productCode || productBusy}
                      className="w-full border border-brand-border px-3 py-2 text-[9px] font-label-md uppercase tracking-widest hover:bg-brand-cream disabled:opacity-50"
                    >
                      {productBusy ? "Memproses…" : "Ganti produk"}
                    </button>
                    <p className="text-[10px] text-brand-slate">
                      Harga paket organizer tidak berubah. Produk yang sudah lunas akan diajukan ke Aksaraa untuk ditinjau.
                    </p>
                  </div>
                ) : (
                <form onSubmit={createProductOrder} className="space-y-1.5">
                  <select
                    value={productCode}
                    onChange={(e) => setProductCode(e.target.value)}
                    className="w-full border border-brand-border bg-white px-2 py-2 text-xs"
                  >
                    <option value="">Tambah produk Aksaraa…</option>
                    {productGroups.map((group) => (
                      <optgroup key={group.key} label={group.label}>
                        {group.items.map((item) => (
                          <option key={item.code} value={item.code}>
                            {item.name} · {item.price_is_from ? "mulai " : ""}{rupiah(item.price)}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                  {productCode && (() => {
                    const item = catalogueGroups.flatMap((g) => g.items).find((i) => i.code === productCode)
                    if (!item) return null
                    return (
                      <p className="text-[10px] text-brand-slate">
                        Komisi {rupiah(item.commission)} · setor ke Aksaraa {rupiah(item.net)}
                      </p>
                    )
                  })()}
                  <button
                    type="submit"
                    disabled={!productCode || productBusy}
                    className="w-full border border-brand-border px-3 py-2 text-[9px] font-label-md uppercase tracking-widest hover:bg-brand-cream disabled:opacity-50"
                  >
                    {productBusy ? "Memproses…" : "Buat order"}
                  </button>
                </form>
                )}
                <p className="text-[10px] text-brand-slate">
                  Produk aktif segera. Pembayaran ke Aksaraa dikonfirmasi oleh tim Aksaraa; organizer tidak dapat menandai lunas.
                </p>
              </div>
            </div>
          </section>

          <section className={`border border-brand-border bg-white ${mobileTab === "package" ? "block" : "hidden"} lg:block`}>
            <div className="px-4 py-3 border-b border-brand-border">
              <h2 className="font-headline-sm text-lg">Galeri tamu</h2>
            </div>
            <div className="p-4 space-y-3">
              {(() => {
                const paid = orders.some((o) => o.status === "paid")
                return (
                  <>
                    <label className="flex items-center justify-between gap-2 text-sm">
                      <span>Aktifkan galeri tamu</span>
                      <input
                        type="checkbox"
                        checked={project.galeri_addon === true}
                        onChange={(e) => patch({ galeri_addon: e.target.checked })}
                      />
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <label className="block">
                        <span className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">Foto per tamu</span>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          defaultValue={project.galeri_photos_per_guest ?? 0}
                          disabled={project.galeri_addon !== true}
                          onBlur={(e) => patch({ galeri_photos_per_guest: Number(e.target.value) })}
                          className="mt-1 w-full border border-brand-border bg-white px-2 py-2 text-sm disabled:opacity-50"
                        />
                      </label>
                      <label className="block">
                        <span className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">Jumlah tamu</span>
                        <input
                          type="number"
                          min={0}
                          max={10000}
                          defaultValue={project.galeri_guest_count ?? 0}
                          disabled={project.galeri_addon !== true}
                          onBlur={(e) => patch({ galeri_guest_count: Number(e.target.value) })}
                          className="mt-1 w-full border border-brand-border bg-white px-2 py-2 text-sm disabled:opacity-50"
                        />
                      </label>
                    </div>
                    <p className="text-[10px] text-brand-slate">
                      {paid
                        ? "Perubahan kuota galeri setelah lunas akan diajukan ke Aksaraa untuk ditinjau."
                        : "Kuota galeri menentukan jumlah foto yang bisa diunggah tamu."}
                    </p>
                  </>
                )
              })()}
            </div>
          </section>

          <section className={`border border-brand-border bg-white ${mobileTab === "tasks" ? "block" : "hidden"} lg:block`}>
            <div className="px-4 py-3 border-b border-brand-border flex items-center justify-between">
              <h2 className="font-headline-sm text-lg">Task</h2>
              <span className="text-[10px] font-label-md uppercase tracking-widest text-brand-slate">{doneTasks}/{tasks.length}</span>
            </div>
            <div className="p-4 space-y-2">
              {tasks.map((t) => (
                <div key={t.id} className="flex items-start gap-2 border border-brand-border px-2.5 py-2">
                  <button onClick={() => toggleTask(t)} className={`mt-0.5 w-4 h-4 border flex items-center justify-center shrink-0 ${t.status === "done" ? "bg-brand-terracotta border-brand-terracotta text-white" : "border-brand-border"}`} aria-label="Ubah status task">
                    {t.status === "done" && <span className="material-symbols-outlined text-[12px]">check</span>}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className={`text-[12px] ${t.status === "done" ? "line-through text-brand-slate" : ""}`}>{t.title}</p>
                    <p className="text-[10px] text-brand-slate">{t.due_date ? formatIdDate(t.due_date) : "Tanpa due date"}{t.client_visible ? " · terlihat klien" : ""}{t.client_can_complete ? " · klien bisa checklist" : ""}{t.requires_attachment ? " · wajib lampiran" : ""}{t.completed_by === "client" ? " · selesai oleh klien" : ""}</p>
                    {t.client_note && <p className="text-[10px] text-brand-slate mt-0.5">Catatan klien: {t.client_note}</p>}
                    {normalizeAttachments(t.client_attachments).length > 0 && (
                      <div className="mt-1 flex flex-wrap gap-2">
                        {normalizeAttachments(t.client_attachments).map((a) => (
                          <a key={a.url} href={a.url} target="_blank" rel="noreferrer" className="text-[10px] underline">
                            {a.kind === "image" ? "🖼" : a.kind === "video" ? "🎬" : "📄"} {a.name}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {tasks.length === 0 && <p className="text-sm text-brand-slate">Belum ada task.</p>}
              <form onSubmit={addTask} className="pt-2 space-y-2 border-t border-brand-border">
                <input value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} className="w-full border border-brand-border bg-white px-2 py-1.5 text-xs" placeholder="Task baru…" />
                <div className="flex flex-wrap items-center gap-3 text-[10px] text-brand-slate">
                  <input type="date" value={taskDue} onChange={(e) => setTaskDue(e.target.value)} className="border border-brand-border bg-white px-2 py-1.5 text-xs" />
                  <label className="flex items-center gap-1">
                    <input type="checkbox" checked={taskVisible} onChange={(e) => setTaskVisible(e.target.checked)} className="rounded border-brand-border" /> Klien
                  </label>
                  <label className="flex items-center gap-1">
                    <input type="checkbox" checked={taskClientCanComplete} onChange={(e) => setTaskClientCanComplete(e.target.checked)} className="rounded border-brand-border" /> Klien bisa checklist
                  </label>
                  <label className="flex items-center gap-1">
                    <input type="checkbox" checked={taskRequiresAttachment} onChange={(e) => setTaskRequiresAttachment(e.target.checked)} className="rounded border-brand-border" /> Wajib lampiran
                  </label>
                </div>
                {taskVisible && taskRequiresAttachment && (
                  <input value={taskPrompt} onChange={(e) => setTaskPrompt(e.target.value)} className="w-full border border-brand-border bg-white px-2 py-1.5 text-xs" placeholder="Mis. Upload daftar tamu (Excel/PDF)" />
                )}
                <div className="flex justify-end">
                  <button type="submit" disabled={!taskTitle.trim()} className="bg-brand-charcoal text-brand-cream px-2.5 py-1.5 text-[10px] font-label-md uppercase disabled:opacity-50">Add</button>
                </div>
              </form>
            </div>
          </section>

          <section className={`border border-brand-border bg-white p-4 text-[12px] text-brand-slate space-y-2 ${mobileTab === "access" ? "block" : "hidden"} lg:block`}>
            <h2 className="font-headline-sm text-lg text-brand-charcoal">Akses klien</h2>
            <p>Klien login di portal dengan nomor WhatsApp <strong className="text-brand-charcoal">{project.whatsapp_number}</strong>.</p>

            {claim?.claimed ? (
              <div className="flex items-center gap-2">
                <span>PIN proyek:</span>
                <strong className="font-mono text-base tracking-[0.25em] text-brand-charcoal">{clientPin || "-"}</strong>
                {clientPin && (
                  <button onClick={() => copyPlainText(clientPin)} className="border border-brand-border px-2 py-1 text-[10px] font-label-md uppercase">Copy</button>
                )}
              </div>
            ) : (
              <div className="border border-dashed border-brand-border p-3">
                <p className="font-semibold text-brand-charcoal">Belum diklaim klien</p>
                <p className="mt-1 text-[11px]">
                  Klien membuat PIN sendiri lewat tautan klaim. Tidak ada akses akun lama yang dibuka untuk organizer.
                </p>
                {claimLink ? (
                  <>
                    <div className="mt-2 flex gap-2">
                      <input readOnly value={claimLink} className="flex-1 border border-brand-border px-2 py-1 text-[11px]" />
                      <button onClick={() => copyPlainText(claimLink)} className="border border-brand-border px-2 text-[10px] font-label-md uppercase">Copy</button>
                    </div>
                    <a
                      href={`https://wa.me/${String(project.whatsapp_number || "").replace(/\D/g, "").replace(/^0/, "62")}?text=${encodeURIComponent(
                        `Halo ${project.bride_name || "Kak"}, tautan untuk mengaktifkan dashboard undangan Anda: ${claimLink} . Silakan buat PIN 6 digit di halaman tersebut.`,
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-[10px] font-label-md uppercase tracking-widest text-brand-terracotta underline"
                    >
                      <span className="material-symbols-outlined text-[14px]">chat</span> Kirim via WhatsApp
                    </a>
                  </>
                ) : (
                  <button
                    onClick={createClaimLink}
                    disabled={claimBusy}
                    className="mt-2 w-full border border-brand-border px-3 py-2 text-[10px] font-label-md uppercase tracking-widest hover:bg-brand-cream disabled:opacity-50"
                  >
                    {claimBusy ? "Membuat…" : "Buat tautan klaim"}
                  </button>
                )}
              </div>
            )}

            {portalUrl && (
              <div className="flex gap-2">
                <input readOnly value={portalUrl} className="flex-1 border border-brand-border px-2 py-1 text-[11px]" />
                <button onClick={() => copyPlainText(portalUrl)} className="border border-brand-border px-2 text-[10px] font-label-md uppercase">Copy</button>
              </div>
            )}
            <p>Link undangan: <span className="break-all">{invitationUrl}</span></p>

            <div className="border-t border-brand-border pt-2">
              <p className="text-[9px] font-label-md uppercase tracking-widest text-brand-slate">Pembayaran klien</p>
              <a
                href={clientOrderId ? `/organizer/app/orders/${clientOrderId}` : "/organizer/app/orders"}
                className="mt-1 inline-flex items-center gap-1 text-[11px] text-brand-terracotta underline"
              >
                Dikelola di Pesanan
                <span className="material-symbols-outlined text-[13px]">chevron_right</span>
              </a>
            </div>
          </section>
        </div>
      </div>
      {inviteUpsellOpen && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/45 md:items-center md:p-6" onClick={() => setInviteUpsellOpen(false)} role="presentation">
          <div
            className="w-full max-w-md overflow-hidden rounded-t-[28px] bg-white shadow-2xl md:rounded-3xl"
            role="dialog"
            aria-modal="true"
            aria-label="Aktifkan undangan digital"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="bg-gradient-to-br from-[#C05A48] via-[#A94737] to-[#6E2A22] p-5 text-white">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/40 md:hidden" aria-hidden />
              <p className="text-[9px] font-label-md uppercase tracking-[0.18em] text-white/70">Undangan digital</p>
              <h2 className="mt-1 font-headline-sm text-xl">Aktifkan undangan untuk klien ini</h2>
              <p className="mt-1 text-[12px] leading-5 text-white/75">
                Proyek ini belum punya paket undangan, jadi dashboard dan tautan undangan belum aktif.
              </p>
            </div>
            <div className="space-y-3 p-5">
              {[
                "Pilih desain undangan dari katalog Aksaraa.",
                "Aktifkan paket undangan, lalu dashboard klien terbuka otomatis.",
                "Tautan undangan siap dibagikan ke tamu dengan brand organizer Anda.",
              ].map((line) => (
                <p key={line} className="flex gap-2 text-[12.5px] leading-5 text-brand-charcoal">
                  <span className="mt-[6px] h-1.5 w-1.5 shrink-0 rounded-full bg-brand-terracotta" aria-hidden />
                  {line}
                </p>
              ))}
              <div className="space-y-2 pt-1">
                <a
                  href="https://aksaraa.com/templates"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center rounded-full bg-brand-terracotta px-4 py-3 text-[10px] font-label-md uppercase tracking-[0.14em] text-white"
                >
                  Lihat daftar template
                </a>
                <a
                  href={waLink(`Halo Aksaraa, saya ingin menambahkan undangan digital untuk proyek ${coupleLabel(project.bride_name, project.groom_name)} (${project.slug}).`)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 rounded-full border border-brand-border px-4 py-3 text-[10px] font-label-md uppercase tracking-[0.14em]"
                >
                  <span className="material-symbols-outlined text-[15px]">support_agent</span>
                  Hubungi admin
                </a>
                <button
                  onClick={() => setInviteUpsellOpen(false)}
                  className="w-full py-2 text-[10px] font-label-md uppercase tracking-[0.14em] text-brand-slate"
                >
                  Nanti saja
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
