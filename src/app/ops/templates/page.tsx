"use client"

import { eventFamily } from "@/lib/eventType"
import { useState, useEffect, useCallback, useRef, useMemo } from "react"
import { useRouter } from "next/navigation"
import PageTheme from "@/components/PageTheme"
import OpsHeader from "@/components/ops/OpsHeader"
import { FIELD_LABELS, WIDGET_SETTINGS } from "@/lib/fieldLabels"
import { OBJECT_ARRAY_FIELDS, SIMPLE_ARRAY_FIELDS, SUBFIELD_LABELS } from "@/lib/manifest"
import { PACKAGE_LABELS, PACKAGE_CATEGORY, PACKAGE_CODES } from "@/lib/packages"
import { normalizeTemplateTier, tierBadgeClass } from "@/lib/templateTier"
import { POPULAR_RANK_MAX } from "@/lib/templatePopularRank"
import ElementSelect from "@/components/ops/ElementSelect"
import { hasTemplate } from "@/components/templates"
import { compressImage } from "@/lib/imageCompress"

type Template = {
  event_type?: string | null
  id: string
  code: string
  name: string
  description: string | null
  preview_image_url: string | null
  demo_url: string | null
  is_active: boolean
  show_for_organizers: boolean
  sort_order: number
  package_eligibility: string[]
  category: string | null
  tier: string | null
  // Tanpa-photo group (separate dimension, never a badge): photo fields are
  // hidden in editor + ops and excluded from completeness.
  no_photo?: boolean | null
  popular_rank?: number | null
  source_type: string | null
  wp_master_slug: string | null
  wp_manifest: Record<string, any> | null
}

type ElementNode = {
  id: string
  elType: string
  widgetType: string | null
  settings: Record<string, any>
  settings_keys?: string[]
  _preview?: string
  children: ElementNode[]
}

type Employee = { id: string; name: string; role: string; phone_number: string }

// Aksara fields grouped by the editor's accordion sections (same order).
const MAPPING_GROUPS: { key: string; label: string; fields: string[] }[] = [
  { key: "sampul", label: "Sampul", fields: ["guest_name", "cover_photos", "couple_initials", "opening_title", "opening_description"] },
  { key: "profile", label: "Profile Mempelai", fields: ["display_name", "display_name_section", "groom_name", "bride_name", "groom_full_name", "bride_full_name", "groom_photo_url", "bride_photo_url", "groom_parents", "bride_parents", "groom_instagram", "bride_instagram"] },
  { key: "inviting", label: "Turut Mengundang", fields: ["inviting_families", "inviting_families_section"] },
  { key: "acara", label: "Acara", fields: ["date_upper", "countdown", "sessions", "sessions_section", "calendar_link"] },
  { key: "kutipan", label: "Kutipan", fields: ["quote_text", "quote_source"] },
  { key: "video", label: "Video", fields: ["video_url", "video_section"] },
  { key: "story", label: "Story", fields: ["stories", "stories_container", "story_section"] },
  { key: "galeri", label: "Galeri", fields: ["gallery_photos"] },
  { key: "gift", label: "Gift", fields: ["gift_accounts", "gift_address", "gift_address_name", "gift_section"] },
]

// Tanpa-photo templates: these mappings are disabled (kept visible but
// uneditable) so ops can see the template carries no photos.
const PHOTO_SIMPLE_FIELDS = ["cover_photos", "groom_photo_url", "bride_photo_url", "gallery_photos"]
function isPhotoMapping(field: string, subField?: string): boolean {
  if (PHOTO_SIMPLE_FIELDS.includes(field)) return true
  return (field === "stories" || field === "stories_container") && subField === "image_url"
}
// Mapped photo fields, for the flagging guardrail (naming them beats silent
// contradiction: invitation shows photos, editor can't edit them).
function photoMappingsIn(manifest: Record<string, any>): string[] {
  const found: string[] = []
  for (const f of PHOTO_SIMPLE_FIELDS) {
    const rows = manifest?.[f]
    if (Array.isArray(rows) && rows.some((r: any) => r?.elementId)) found.push(f)
  }
  for (const f of ["stories", "stories_container"]) {
    const slots = manifest?.[f]
    if (Array.isArray(slots) && slots.some((s: any) => s?.image_url?.elementId)) found.push(`${f}.image_url`)
  }
  return found
}

function useOpsSession() {
  const router = useRouter()
  const [employee, setEmployee] = useState<Employee | null>(null)
  useEffect(() => {
    if (typeof window === "undefined") return
    const raw = sessionStorage.getItem("ops_employee")
    if (!raw) {
      router.replace("/ops/login")
      return
    }
    const emp = JSON.parse(raw)
    setEmployee(emp)
    if (!["admin", "creative"].includes(emp.role)) {
      router.replace("/ops")
      return
    }
  }, [router])
  return employee
}

function opsHeaders(employee: Employee): Record<string, string> {
  return {
    "Content-Type": "application/json",
    "x-ops-phone": employee.phone_number,
    "x-ops-role": employee.role,
  }
}

export default function OpsTemplatesPage() {
  const router = useRouter()
  const employee = useOpsSession()

  const [templates, setTemplates] = useState<Template[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  // form state
  const [editing, setEditing] = useState<Template | null>(null)
  const [isNew, setIsNew] = useState(false)
  const [showForm, setShowForm] = useState(false)

  const [form, setForm] = useState({
    code: "",
    name: "",
    description: "",
    preview_image_url: "",
    demo_url: "",
    is_active: true,
    show_for_organizers: true,
    sort_order: 0,
    package_eligibility: [] as string[],
    category: "",
    tier: "" as string,
    source_type: "wp" as "wp" | "inhouse",
    wp_master_slug: "",
    no_photo: false,
    event_type: "wedding" as "wedding" | "kids",
  })

  const [uploading, setUploading] = useState(false)
  const previewFileRef = useRef<HTMLInputElement>(null)
  const [wpCheck, setWpCheck] = useState<{ checking: boolean; ok?: boolean; title?: string; msg?: string }>({ checking: false })
  const [searchQuery, setSearchQuery] = useState("")
  // Template family: Ceriavite designs must never be picked for a wedding profile.
  const [eventFilter, setEventFilter] = useState<"all" | "wedding" | "kids">("all")

  // "Atur Top 10 Populer": a dedicated lineup panel (drag to reorder), not a
  // field inside the edit modal. Slots are positional — index 0 is rank 1.
  const [showTop10, setShowTop10] = useState(false)
  const [topDraft, setTopDraft] = useState<(string | null)[]>([])
  const [topSaving, setTopSaving] = useState(false)
  const [topError, setTopError] = useState("")
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [suggested, setSuggested] = useState<{ template_id: string; name: string; score: number }[]>([])
  const [topLoading, setTopLoading] = useState(false)

  // mapping state — simple fields: {field: [{elementId, settings}]},
  // object-array fields (sessions/gift/stories): {field: [{subfield: {elementId, settings}}]}
  const [showMapping, setShowMapping] = useState(false)
  const [elements, setElements] = useState<ElementNode[]>([])
  const [popups, setPopups] = useState<{ popup_title: string; popup_id: number; elements: ElementNode[] }[]>([])
  const [manifest, setManifest] = useState<Record<string, any>>({})
  const [wpLoading, setWpLoading] = useState(false)
  const [wpError, setWpError] = useState("")
  const [expanded, setExpanded] = useState<Set<string>>(new Set())
  const [addingField, setAddingField] = useState<string | null>(null)

  const fetchTemplates = useCallback(async () => {
    if (!employee) return
    setLoading(true)
    const res = await fetch("/api/ops/templates", { headers: opsHeaders(employee) })
    const data = await res.json()
    if (res.ok) setTemplates(data.templates)
    else setError(data.error || "Gagal memuat template")
    setLoading(false)
  }, [employee])

  const distinctCategories = useMemo(() => [...new Set(templates.map((t) => (t.category || "").trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, "id")), [templates])
  const filteredTemplates = useMemo(() => {
    const byFamily =
      eventFilter === "all"
        ? templates
        : templates.filter((t) => eventFamily((t as any).event_type) === eventFilter)
    if (!searchQuery.trim()) return byFamily
    const q = searchQuery.trim().toLowerCase()
    return byFamily.filter((t) => t.name.toLowerCase().includes(q) || t.code.toLowerCase().includes(q) || (t.category || "").toLowerCase().includes(q))
  }, [templates, searchQuery, eventFilter])

  useEffect(() => {
    if (employee) fetchTemplates()
  }, [employee, fetchTemplates])

  // Auto-load WP elements when mapping modal opens
  useEffect(() => {
    if (showMapping && editing?.wp_master_slug && elements.length === 0 && popups.length === 0) {
      loadWpElements()
    }
  }, [showMapping])

  const togglePackage = (code: string) => {
    setForm((f) => {
      const cur = Array.isArray(f.package_eligibility) ? f.package_eligibility : []
      if (cur.includes(code)) return { ...f, package_eligibility: cur.filter(c => c !== code) }
      return { ...f, package_eligibility: [...cur, code] }
    })
  }

  const normalizeManifest = (raw: any): Record<string, any> => {
    // wp_manifest is jsonb (object), but be defensive: if it was ever written as a
    // double-encoded JSON string, parse it so the mapping UI never blanks.
    if (typeof raw === "string") {
      try { raw = JSON.parse(raw) } catch { return {} }
    }
    if (!raw || typeof raw !== "object") return {}
    const out: Record<string, any> = {}
    const objectArray = Object.keys(OBJECT_ARRAY_FIELDS)
    // Migrate legacy "couple_illustration_url" (single cover) into "cover_photos" (array).
    if (Array.isArray(raw.couple_illustration_url)) {
      const merged = [...(Array.isArray(raw.cover_photos) ? raw.cover_photos : []), ...raw.couple_illustration_url]
      raw = { ...raw, cover_photos: merged }
    }
    for (const [key, val] of Object.entries(raw)) {
      if (key === "couple_illustration_url") continue
      if (objectArray.includes(key)) {
        // object-array field: array of slot objects — keep as-is
        if (Array.isArray(val)) out[key] = val
        continue
      }
      if (Array.isArray(val)) {
        const rows = (val as any[]).filter((v: any) => v && v.elementId).map((v: any) => ({
          elementId: v.elementId as string,
          settings: Array.isArray(v.settings) ? v.settings : [],
        }))
        if (rows.length > 0) out[key] = rows
      } else if (val && typeof val === "object" && "elementId" in val) {
        const v = val as any
        out[key] = [{ elementId: v.elementId as string, settings: Array.isArray(v.settings) ? v.settings : [] }]
      }
    }
    return out
  }

  const startNew = () => {
    setEditing(null)
    setIsNew(true)
    setShowForm(true)
    setShowMapping(false)
    setManifest({})
    setElements([])
    setPopups([])
    setForm({ code: "", name: "", description: "", preview_image_url: "", demo_url: "", is_active: true, show_for_organizers: true, sort_order: templates.length, package_eligibility: [...PACKAGE_CODES], category: "", tier: "", source_type: "wp", wp_master_slug: "", no_photo: false, event_type: "wedding" })
  }

  const startEdit = (t: Template, openMapping = false) => {
    setEditing(t)
    setIsNew(false)
    setShowForm(!openMapping)
    setShowMapping(openMapping)
    setManifest(normalizeManifest(t.wp_manifest))
    setElements([])
    setPopups([])
    setForm({
      code: t.code,
      name: t.name,
      description: t.description || "",
      preview_image_url: t.preview_image_url || "",
      demo_url: t.demo_url || "",
      is_active: t.is_active,
      show_for_organizers: t.show_for_organizers !== false,
      sort_order: t.sort_order,
      package_eligibility: t.package_eligibility && t.package_eligibility.length > 0 ? t.package_eligibility : [...PACKAGE_CODES],
      category: t.category || "",
      tier: (t as any).tier || "",
      source_type: t.source_type === "inhouse" ? "inhouse" : "wp",
      wp_master_slug: t.wp_master_slug || "",
      no_photo: (t as any).no_photo === true,
      event_type: eventFamily((t as any).event_type),
    })
  }

  // Opens the lineup: what ops already saved keeps its slot, and every empty
  // slot is filled from the real-usage ranking instead of an alphabetical list.
  const openTop10 = () => {
    const ranked = templates
      .filter((t) => typeof t.popular_rank === "number")
      .sort((a, b) => (a.popular_rank as number) - (b.popular_rank as number))
    const saved = ranked.map((t) => t.id)
    setTopDraft(fillFromSuggestions(saved, []))
    setTopError("")
    setShowTop10(true)
    void loadTopSuggestions()
  }

  const fillFromSuggestions = (ids: (string | null)[], suggestionIds: string[]) => {
    const slots: (string | null)[] = Array.from({ length: POPULAR_RANK_MAX }, (_, i) => ids[i] ?? null)
    const used = new Set(slots.filter(Boolean) as string[])
    let cursor = 0
    for (let i = 0; i < slots.length; i += 1) {
      if (slots[i]) continue
      while (cursor < suggestionIds.length && used.has(suggestionIds[cursor])) cursor += 1
      if (cursor >= suggestionIds.length) break
      slots[i] = suggestionIds[cursor]
      used.add(suggestionIds[cursor])
      cursor += 1
    }
    return slots
  }

  const loadTopSuggestions = async () => {
    if (!employee) return
    setTopLoading(true)
    try {
      const res = await fetch("/api/ops/templates/popular-rank", { headers: opsHeaders(employee) })
      const data = await res.json()
      if (!res.ok) return
      const list = (data.suggested || []) as { template_id: string; name: string; score: number }[]
      setSuggested(list)
      const suggestionIds = list.map((row) => row.template_id)
      setTopDraft((draft) => fillFromSuggestions(draft, suggestionIds))
    } finally {
      setTopLoading(false)
    }
  }

  // "Muat dari data": rebuild the whole lineup from the usage query.
  const refreshTopFromData = () => {
    if (!confirm("Ganti seluruh urutan slot dengan hasil data pemakaian? Perubahan yang belum disimpan akan hilang.")) return
    const suggestionIds = suggested.map((row) => row.template_id)
    setTopDraft(fillFromSuggestions(Array(POPULAR_RANK_MAX).fill(null), suggestionIds))
  }

  const setTopSlot = (index: number, templateId: string | null) => {
    setTopDraft((draft) => {
      const next = [...draft]
      if (templateId) {
        // A template lives in one slot only: clear any older slot holding it.
        const previous = next.indexOf(templateId)
        if (previous !== -1) next[previous] = null
      }
      next[index] = templateId
      return next
    })
  }

  const moveTopSlot = (from: number, to: number) => {
    if (from === to) return
    setTopDraft((draft) => {
      const next = [...draft]
      const [moved] = next.splice(from, 1)
      next.splice(to, 0, moved)
      return next
    })
  }

  const saveTop10 = async () => {
    if (!employee || topSaving) return
    setTopSaving(true)
    setTopError("")
    try {
      const res = await fetch("/api/ops/templates/popular-rank", {
        method: "POST",
        headers: opsHeaders(employee),
        body: JSON.stringify({ ordered: topDraft }),
      })
      const data = await res.json()
      if (!res.ok) {
        setTopError(data.error || "Gagal menyimpan Top 10")
        return
      }
      await fetchTemplates()
      setShowTop10(false)
    } catch {
      setTopError("Gagal menyimpan Top 10")
    } finally {
      setTopSaving(false)
    }
  }

  const handlePreviewUpload = async (file: File) => {
    if (!file) return
    setUploading(true)
    setError("")
    try {
      const compressed = await compressImage(file)
      const fd = new FormData()
      fd.append("file", compressed)
      const res = await fetch("/api/template-media/upload", { method: "POST", body: fd })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Gagal mengunggah gambar")
        return
      }
      setForm((f) => ({ ...f, preview_image_url: data.url }))
    } catch {
      setError("Gagal mengunggah gambar")
    } finally {
      setUploading(false)
    }
  }

  const handleCheckWpSlug = async () => {
    if (!employee) return
    if (!form.wp_master_slug.trim()) {
      setWpCheck({ checking: false, ok: false, msg: "Isi WP Master Slug terlebih dahulu." })
      return
    }
    setWpCheck({ checking: true })
    try {
      const res = await fetch(`/api/ops/templates/check-wp-slug?slug=${encodeURIComponent(form.wp_master_slug.trim())}`, { headers: opsHeaders(employee) })
      const raw = await res.text()
      let data: any = {}
      try {
        data = raw ? JSON.parse(raw) : {}
      } catch {
        data = {}
      }
      setWpCheck({ checking: false, ok: false, ...data, ...(data.msg ? {} : { msg: `Gagal memeriksa WordPress (HTTP ${res.status}).` }) })
    } catch {
      setWpCheck({ checking: false, ok: false, msg: "Gagal menghubungi server. Coba lagi." })
    }
  }

  const handleSave = async () => {
    setError("")
    if (!employee) return
    if (!form.name.trim()) {
      setError("Nama template wajib diisi")
      return
    }
    const isInhouse = form.source_type === "inhouse"
    // Guardrail: flagging Tanpa Photo while photo mappings exist would strand
    // a contradictory state (invitation shows photos, editor can't edit them,
    // sync blanks them). Require unmapping first.
    if (form.no_photo === true) {
      const mapped = photoMappingsIn(manifest)
      if (mapped.length > 0 && !confirm(`Template masih memetakan field foto: ${mapped.join(", ")}.\n\nAktifkan Tanpa Photo? Hapus mapping foto tersebut dulu agar tidak kontradiksi, atau batal.`)) {
        return
      }
    }
    const body = {
      ...form,
      source_type: isInhouse ? "inhouse" : "wp",
      description: form.description || null,
      preview_image_url: form.preview_image_url || null,
      demo_url: form.demo_url || null,
      category: form.category || null,
      wp_master_slug: isInhouse ? null : (form.wp_master_slug.trim() || null),
      wp_manifest: isInhouse ? null : undefined,
    }
    const url = isNew ? "/api/ops/templates" : `/api/ops/templates/${editing!.id}`
    const res = await fetch(url, {
      method: isNew ? "POST" : "PUT",
      headers: opsHeaders(employee),
      body: JSON.stringify(body),
    })
    const data = await res.json()
    if (!res.ok) {
      setError(data.error || "Gagal menyimpan template")
      return
    }
    // Refresh editing so the mapping view (and its Tanpa-Photo disable)
    // always reads the saved flag, not a stale row.
    setEditing(data.template)
    setShowForm(false)
    fetchTemplates()
  }

  const toggleOrganizer = async (t: Template) => {
    const next = t.show_for_organizers === false
    setTemplates((prev) => prev.map((row) => (row.id === t.id ? { ...row, show_for_organizers: next } : row)))
    const res = await fetch(`/api/ops/templates/${t.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ show_for_organizers: next }),
    })
    if (!res.ok) {
      setTemplates((prev) => prev.map((row) => (row.id === t.id ? { ...row, show_for_organizers: !next } : row)))
      alert("Gagal menyimpan status organizer.")
    }
  }

  const handleDelete = async (t: Template, hard = false) => {
    if (!confirm(`${hard ? "Hapus permanen" : "Nonaktifkan"} template "${t.name}"?${hard ? " Data dihapus dari database dan tidak bisa dikembalikan." : ""}`)) return
    if (hard && !confirm(`Yakin hapus permanen "${t.name}" dari database?`)) return
    if (!employee) return
    const res = await fetch(`/api/ops/templates/${t.id}${hard ? "?hard=true" : ""}`, { method: "DELETE", headers: opsHeaders(employee) })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      setError(data.error || "Gagal menghapus template")
      return
    }
    fetchTemplates()
  }

  const [duplicatingId, setDuplicatingId] = useState<string | null>(null)

  // Duplicate a template as an inactive tanpa-foto variant with the full
  // mapping copied, then jump straight into its edit form for review.
  const handleDuplicate = async (t: Template) => {
    if (!employee || duplicatingId) return
    setDuplicatingId(t.id)
    setError("")
    try {
      const res = await fetch(`/api/ops/templates/${t.id}/duplicate`, {
        method: "POST",
        headers: opsHeaders(employee),
        body: JSON.stringify({}),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Gagal menduplikasi template")
        return
      }
      await fetchTemplates()
      startEdit(data.template as Template, false)
    } catch {
      setError("Gagal menduplikasi template")
    } finally {
      setDuplicatingId(null)
    }
  }

  const loadWpElements = async () => {
    if (!employee || !editing?.id) return
    setWpLoading(true)
    setWpError("")
    try {
      const res = await fetch(`/api/ops/templates/${editing.id}/wp-data`, { headers: opsHeaders(employee) })
      // A proxy answers 502/504 with an HTML page, so never assume JSON.
      const raw = await res.text()
      let data: any = {}
      try {
        data = raw ? JSON.parse(raw) : {}
      } catch {
        data = {}
      }
      if (!res.ok) {
        setWpError(data.error || `Gagal memuat elemen (HTTP ${res.status}). Coba lagi sebentar.`)
        return
      }
      const allEls = [...(data.elements || [])]
      for (const p of data.popups || []) allEls.push(...(p.elements || []))
      setElements(data.elements || [])
      setPopups(data.popups || [])
      // Auto-expand all containers
      const expandAll = new Set<string>()
      const markExpand = (elms: ElementNode[]) => {
        for (const el of elms) {
          if (el.children?.length) { expandAll.add(el.id); markExpand(el.children) }
        }
      }
      markExpand(allEls)
      setExpanded(expandAll)
      setShowMapping(true)
    } catch {
      setWpError("Gagal menghubungi server. Periksa koneksi lalu coba lagi.")
    } finally {
      setWpLoading(false)
    }
  }

  const saveManifest = async () => {
    if (!employee || !editing?.id) return
    setError("")
    // Auto-sort simple-array fields (cover_photos, gallery_photos, inviting_families)
    // by the element's position in the template (top-to-bottom), so manual order
    // mistakes can't produce shifted images.
    const sorted = { ...manifest }
    for (const field of SIMPLE_ARRAY_FIELDS) {
      const rows = sorted[field]
      if (Array.isArray(rows)) {
        sorted[field] = [...rows].sort((a: any, b: any) => {
          const ia = mappable.findIndex(el => el.id === a?.elementId)
          const ib = mappable.findIndex(el => el.id === b?.elementId)
          return (ia === -1 ? 9999 : ia) - (ib === -1 ? 9999 : ib)
        })
      }
    }
    // Safety net: URL sub-fields mapped to a button must target the button's link
    // (link.url), never its label (text). Otherwise the couple's maps link would
    // overwrite the "Buka Lokasi" / "Google Maps" button title.
    for (const field of Object.keys(OBJECT_ARRAY_FIELDS)) {
      const slots = sorted[field]
      if (!Array.isArray(slots)) continue
      for (const slot of slots) {
        if (!slot || typeof slot !== "object") continue
        for (const subField of Object.keys(slot)) {
          const sm = slot[subField]
          if (!sm || typeof sm !== "object" || !sm.elementId) continue
          if (subField !== "maps_url") continue
          const el = mappable.find(x => x.id === sm.elementId)
          if (el && el.widgetType === "button" && (sm.settings || []).join(".") !== "link.url") {
            sm.settings = ["link", "url"]
          }
        }
      }
    }
    // Safety net: any field mapped to a slideshow element must target
    // background_slideshow_gallery (not background_image.url) — otherwise the couple's
    // photo would patch the leftover background_image and the slideshow stays static.
    const objectArray = Object.keys(OBJECT_ARRAY_FIELDS)
    for (const [field, val] of Object.entries(sorted)) {
      if (objectArray.includes(field)) continue
      const mappings = Array.isArray(val) ? val : []
      for (const m of mappings) {
        if (!m || !m.elementId) continue
        const el = mappable.find(x => x.id === m.elementId)
        if (el && el.widgetType === "container-slideshow" && (m.settings || []).join(".") !== "background_slideshow_gallery") {
          m.settings = ["background_slideshow_gallery"]
        }
      }
    }
    // Safety net: gallery widgets store images under a widget-specific key
    // (gallery / carousel / wp_gallery / slides). Normalize the displayed settings
    // path so it doesn't show a stale "title" — the mu-plugin keys off widgetType.
    const GALLERY_SETTINGS_KEY: Record<string, string> = {
      "image-carousel": "carousel",
      "image-gallery": "wp_gallery",
      "media-carousel": "slides",
      gallery: "gallery",
    }
    for (const m of (Array.isArray(sorted["gallery_photos"]) ? sorted["gallery_photos"] : [])) {
      if (!m || !m.elementId) continue
      const el = mappable.find(x => x.id === m.elementId)
      const key = el ? GALLERY_SETTINGS_KEY[el.widgetType] : undefined
      if (key && (m.settings || []).join(".") !== key) m.settings = [key]
    }
    const res = await fetch(`/api/ops/templates/${editing.id}`, {
      method: "PUT",
      headers: opsHeaders(employee),
      body: JSON.stringify({ wp_manifest: sorted }),
    })
    const data = await res.json()
    if (!res.ok) {
      setError(data.error || "Gagal menyimpan mapping")
      return
    }
    setEditing(data.template)
    setManifest(normalizeManifest(data.template.wp_manifest))
    fetchTemplates()
  }

  const isSectionField = (field: string) =>
    field === "gift_section" || field === "video_section" || field === "inviting_families_section" || field === "story_section" || field === "sessions_section" || field === "display_name_section"

  const defaultSettingsPath = (widgetType: string | null, field?: string, subField?: string): string => {
    if (!widgetType) return "title"
    if (widgetType === "container-bg") return "background_image.url"
    if (widgetType === "container-bg-overlay") return "background_overlay_image.url"
    if (widgetType === "container-slideshow") return "background_slideshow_gallery"
    if (widgetType === "media-carousel") return ""
    // Plain story card container (F2d clone type): structural only, no value
    // to patch — like section containers, visibility is marker-driven.
    if (widgetType === "container" && subField === "container") return ""
    // Whole-section container has no content field to patch; hide/show is driven
    // by a _css_classes marker in the mu-plugin.
    if (widgetType === "container" && field && isSectionField(field)) return ""
    // URL/link fields on a button map to the button's link URL, not its label.
    if (widgetType === "button" && field && (field.includes("url") || field.includes("link") || field === "maps_url")) {
      return "link.url"
    }
    return WIDGET_SETTINGS[widgetType] || "title"
  }

  const addMapping = (field: string, elementId: string, widgetType: string) => {
    if (!elementId || !widgetType) return
    setManifest((m) => ({
      ...m,
      [field]: [...(m[field] || []), { elementId, settings: defaultSettingsPath(widgetType, field).split(".").filter(Boolean) }],
    }))
  }

  const removeMapping = (field: string, idx: number) => {
    setManifest((m) => {
      const rows = m[field] || []
      if (rows.length <= 1) {
        const n = { ...m }
        delete n[field]
        return n
      }
      return { ...m, [field]: rows.filter((_: any, i: number) => i !== idx) }
    })
  }

  const updateSettingsPath = (field: string, idx: number, pathStr: string) => {
    setManifest((m) => ({
      ...m,
      [field]: (m[field] || []).map((row: any, i: number) => i === idx ? { ...row, settings: pathStr.split(".") } : row),
    }))
  }

  const isObjectArrayField = (field: string) => Object.prototype.hasOwnProperty.call(OBJECT_ARRAY_FIELDS, field)

  const addSlot = (field: string) => {
    setManifest((m) => ({ ...m, [field]: [...(m[field] || []), {}] }))
  }

  const removeSlot = (field: string, slotIdx: number) => {
    setManifest((m) => {
      const slots = m[field] || []
      if (slots.length <= 1) { const n = { ...m }; delete n[field]; return n }
      return { ...m, [field]: slots.filter((_: any, i: number) => i !== slotIdx) }
    })
  }

  const setSubMapping = (field: string, slotIdx: number, subField: string, elementId: string, widgetType: string) => {
    if (!elementId || !widgetType) return
    if (widgetType === "nested-accordion-item" && elementId.includes("_item_")) {
      const sep = elementId.lastIndexOf("_item_")
      const baseId = elementId.slice(0, sep)
      const idx = elementId.slice(sep + 6)
      setManifest((m) => {
        const slots = [...(m[field] || [])]
        slots[slotIdx] = {
          ...(slots[slotIdx] || {}),
          [subField]: { elementId: baseId, settings: ["items", idx, "item_title"] },
        }
        return { ...m, [field]: slots }
      })
      return
    }
    if (widgetType === "nested-accordion" && field === "stories" && subField === "title") {
      setManifest((m) => {
        const slots = [...(m[field] || [])]
        slots[slotIdx] = {
          ...(slots[slotIdx] || {}),
          [subField]: { elementId, settings: ["items", String(slotIdx), "item_title"] },
        }
        return { ...m, [field]: slots }
      })
      return
    }
    setManifest((m) => {
      const slots = [...(m[field] || [])]
      slots[slotIdx] = {
        ...(slots[slotIdx] || {}),
        [subField]: { elementId, settings: defaultSettingsPath(widgetType, field, subField).split(".").filter(Boolean) },
      }
      return { ...m, [field]: slots }
    })
  }

  const removeSubMapping = (field: string, slotIdx: number, subField: string) => {
    setManifest((m) => {
      const slots = [...(m[field] || [])]
      const slot = { ...(slots[slotIdx] || {}) }
      delete slot[subField]
      slots[slotIdx] = slot
      return { ...m, [field]: slots }
    })
  }

  const updateSubSettingsPath = (field: string, slotIdx: number, subField: string, pathStr: string) => {
    setManifest((m) => {
      const slots = [...(m[field] || [])]
      const slot = { ...(slots[slotIdx] || {}) }
      if (slot[subField]) slot[subField] = { ...slot[subField], settings: pathStr.split(".") }
      slots[slotIdx] = slot
      return { ...m, [field]: slots }
    })
  }

  // Get set of all currently-mapped element IDs (for dedup)
  const mappedElementIds = useCallback(() => {
    const ids = new Set<string>()
    const objectArray = Object.keys(OBJECT_ARRAY_FIELDS)
    for (const [field, val] of Object.entries(manifest)) {
      if (objectArray.includes(field)) {
        // val = array of slots, each slot = {subfield: {elementId, settings}}
        for (const slot of val || []) {
          for (const sub of Object.values(slot || {})) {
            const sm = sub as any
            if (sm && typeof sm === "object" && sm.elementId) ids.add(sm.elementId)
          }
        }
      } else {
        for (const r of val || []) {
          if (r && r.elementId) ids.add(r.elementId)
        }
      }
    }
    return ids
  }, [manifest])

  // Build flat list of mappable elements (widgets + containers with background images).
  // Exclude structural/no-content widgets: spacer, divider, and empty containers.
  const EXCLUDED_WIDGETS = new Set(["spacer", "divider", "icon", "icon-box"])
  const mappableElements = useCallback(() => {
    const result: { id: string; widgetType: string; source: string; settingsKeys: string[]; _preview?: string }[] = []
    const collect = (elms: ElementNode[], source: string) => {
      for (const el of elms) {
        const keys = el.settings_keys || []
        const preview = el._preview || ""
        const hasBackground = preview.startsWith("bg: ")
        const hasOverlay = preview.startsWith("bg-overlay: ")
        const hasSlideshow = preview.startsWith("slideshow")
        const isWidget = !!el.widgetType
        const excluded = isWidget && EXCLUDED_WIDGETS.has(el.widgetType!)
        // Order matters: bg/slideshow/overlay containers must be classified BEFORE
        // plain containers, otherwise a cover/photo container (which is also a
        // section/container) would fall through to `container` and default to `title`.
        if (isWidget && !excluded) {
          result.push({
            id: el.id,
            widgetType: el.widgetType || "",
            source,
            settingsKeys: keys,
            _preview: el._preview,
          })
        } else if (!isWidget && hasBackground) {
          result.push({
            id: el.id,
            widgetType: "container-bg",
            source,
            settingsKeys: keys,
            _preview: el._preview,
          })
        } else if (!isWidget && hasOverlay) {
          // Container whose image is a background OVERLAY (Elementor ::before).
          result.push({
            id: el.id,
            widgetType: "container-bg-overlay",
            source,
            settingsKeys: keys,
            _preview: el._preview,
          })
        } else if (!isWidget && hasSlideshow) {
          result.push({
            id: el.id,
            widgetType: "container-slideshow",
            source,
            settingsKeys: keys,
            _preview: el._preview,
          })
        } else if (!isWidget && (el.elType === "section" || el.elType === "container")) {
          // Plain sections/containers (no bg) — only selectable for whole-section
          // targets (e.g. gift_section). ElementSelect gates their visibility via
          // `allowContainers`; here we just make them resolvable for defaultSettings.
          result.push({
            id: el.id,
            widgetType: "container",
            source,
            settingsKeys: keys,
            _preview: el._preview,
          })
        }
        if (el.children?.length) collect(el.children, source)
      }
    }
    collect(elements, "Post")
    for (const p of popups) collect(p.elements, `Popup: ${p.popup_title}`)
    return result
  }, [elements, popups])

  const mappable = mappableElements()
  const usedIds = mappedElementIds()
  // Mapping disable follows the SAVED flag (refreshed on every template save),
  // so the mapping view can never disagree with what's stored.
  const mappingNoPhoto = editing?.no_photo === true

  const toggleExpand = (id: string) => {
    setExpanded((s) => {
      const n = new Set(s)
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })
  }

  const renderElement = (node: ElementNode, depth: number) => {
    const isExpanded = expanded.has(node.id)
    const hasWidget = !!node.widgetType
    const isMapped = usedIds.has(node.id)
    const keyPath = `${node.id}.${node.widgetType || node.elType}`
    return (
      <div key={keyPath} style={{ marginLeft: depth * 18 }}>
        <div className={`flex items-center gap-2 py-1 border-b border-outline-variant/30 ${isMapped ? "bg-green-50" : ""}`}>
          <button onClick={() => toggleExpand(node.id)} className="text-on-surface-variant text-xs w-4">
            {node.children?.length ? (isExpanded ? "▾" : "▸") : "·"}
          </button>
          <span className={`font-mono text-[11px] ${hasWidget ? "text-primary font-semibold" : "text-on-surface-variant/50"}`}>{node.id}</span>
          <span className="text-[11px] text-on-surface-variant uppercase tracking-wider">{node.elType}</span>
          {node.widgetType && <span className="text-[11px] text-secondary font-semibold">{node.widgetType}</span>}
          {node._preview && (
            <span className="text-[11px] text-on-surface truncate max-w-[300px]" title={node._preview}>» {node._preview}</span>
          )}
          {isMapped && <span className="text-[9px] text-green-600 ml-auto">✓</span>}
        </div>
        {isExpanded && (
          <div className="pl-4">
            <div className="text-[11px] text-on-surface-variant mt-1">
              {node.settings_keys?.slice(0, 8).join(", ") || "no settings"}
            </div>
            {node.children?.length > 0 && node.children.map((c) => renderElement(c, depth + 1))}
          </div>
        )}
      </div>
    )
  }

  if (!employee) return null

  return (
    <>
      <PageTheme mode="light" />
      <div className="min-h-screen bg-background text-on-surface font-body-md">
        <OpsHeader employee={employee} activeKey="template" />

        <main className="pt-20 px-6 md:px-12 pb-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 pt-8">
            <div>
              <h2 className="font-headline-md text-[26px] text-primary font-bold">Manajemen Template</h2>
              <p className="text-sm text-on-surface-variant mt-1">Kelola template undangan, eligibilitas paket, dan mapping elemen WordPress.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={openTop10}
                className="inline-flex items-center justify-center gap-2 border border-primary text-primary px-6 py-3 font-label-md text-xs uppercase tracking-widest hover:bg-primary hover:text-white transition-all"
              >
                <span className="material-symbols-outlined text-[18px]">leaderboard</span>
                Atur Top 10 Populer
              </button>
              <button
                onClick={startNew}
                className="inline-flex items-center justify-center gap-2 bg-primary text-white px-6 py-3 font-label-md text-xs uppercase tracking-widest hover:bg-secondary transition-all"
              >
                <span className="material-symbols-outlined text-[18px]">add</span>
                Tambah Template
              </button>
            </div>
          </div>

          <div className="mb-6 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 max-w-md">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">search</span>
              <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Cari template (nama/kode/kategori)…" className="w-full pl-10 pr-4 py-2.5 rounded-full border border-outline-variant bg-white text-sm placeholder:text-on-surface-variant/60 focus:outline-none focus:border-[#B34E3F] focus:ring-1 focus:ring-[#B34E3F]" />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {([["all", "Semua"], ["wedding", "Wedding"], ["kids", "Ceriavite"]] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setEventFilter(id)}
                  className={`px-3 py-1.5 rounded-full border text-[10px] font-bold uppercase tracking-wider transition-colors ${
                    eventFilter === id
                      ? "bg-[#B34E3F] border-[#B34E3F] text-white"
                      : "bg-white border-[#E2D9CF] text-[#2C2A29] hover:border-[#B34E3F]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            {distinctCategories.length > 0 && (
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                {distinctCategories.map((cat) => (
                  <span key={cat} className="shrink-0 px-3 py-1.5 rounded-full bg-white border border-[#E2D9CF] text-[#2C2A29] text-[10px] font-bold uppercase tracking-wider">{cat}</span>
                ))}
              </div>
            )}
          </div>

          {error && (
            <div className="mb-6 px-4 py-3 bg-error/10 border border-error text-error font-body-md text-sm">{error}</div>
          )}

          {loading ? (
            <div className="py-12 text-center text-on-surface-variant">Memuat template...</div>
          ) : filteredTemplates.length === 0 ? (
            <div className="py-12 text-center text-on-surface-variant">
              {templates.length === 0 ? 'Belum ada template. Klik "Tambah Template" untuk memulai.' : `Tidak ada template untuk "${searchQuery}"`}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {filteredTemplates.map((t) => (
                <div key={t.id} className={`bg-white border p-3 flex flex-col gap-2 ${t.is_active ? "border-outline-variant" : "border-outline-variant/40 opacity-60"}`}>
                  {t.preview_image_url && (
                    <div className="aspect-[3/4] overflow-hidden bg-surface-container-low border border-outline-variant/30 rounded-sm">
                      <img src={t.preview_image_url} alt={t.name} className="w-full h-full object-contain bg-surface-container-lowest p-2" />
                    </div>
                  )}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-headline-md text-[13px] text-primary font-bold leading-tight">{t.name}</h3>
                      <p className="font-mono text-[10px] text-on-surface-variant">{t.code}</p>
                    </div>
                    <span className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 shrink-0 ${t.is_active ? "bg-emerald-100 text-emerald-700" : "bg-surface-dim text-on-surface-variant"}`}>
                      {t.is_active ? "Aktif" : "Nonaktif"}
                    </span>
                    {t.category && (
                      <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 bg-brand-goldMuted/40 text-brand-charcoal shrink-0">{t.category}</span>
                    )}
                    {normalizeTemplateTier((t as any).tier) && (
                      <span className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full shrink-0 ${tierBadgeClass((t as any).tier)}`}>{(t as any).tier}</span>
                    )}
                    {typeof t.popular_rank === "number" && (
                      <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 bg-amber-100 text-amber-800 shrink-0">#{t.popular_rank} Populer</span>
                    )}
                    {eventFamily((t as any).event_type) === "kids" && (
                      <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 bg-[#f7f0e2] text-[#8a6d2f] border border-[#c9a45c]/50 shrink-0">Ceriavite</span>
                    )}
                    {t.source_type === "inhouse" && (
                      <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 bg-cyan-50 text-cyan-700 border border-cyan-200 shrink-0">In-House</span>
                    )}
                  </div>
                  {t.description && <p className="text-[11px] text-on-surface-variant line-clamp-2">{t.description}</p>}
                  <div className="flex flex-wrap gap-1">
                    {t.package_eligibility?.map((p) => (
                      <span key={p} className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 bg-surface-container-low border border-outline-variant">{p}</span>
                    ))}
                  </div>
                  {t.wp_master_slug && (
                    <p className="text-[10px] text-secondary font-mono truncate">WP: /{t.wp_master_slug}/</p>
                  )}
                  <label
                    className="flex items-center gap-1.5 text-[10px] font-label-md uppercase tracking-wider text-on-surface-variant"
                    title={t.source_type === "inhouse" ? "Tampilkan template ini di daftar template project organizer" : "Template WordPress hanya untuk klien langsung, bukan organizer"}
                  >
                    <input
                      type="checkbox"
                      checked={t.source_type === "inhouse" && t.show_for_organizers !== false}
                      disabled={t.source_type !== "inhouse"}
                      onChange={() => toggleOrganizer(t)}
                    />
                    Tampil di organizer
                    {t.source_type !== "inhouse" && <span className="normal-case tracking-normal">· in-house saja</span>}
                  </label>
                  <div className="flex flex-wrap gap-2 mt-auto pt-2 border-t border-outline-variant/30">
                    {t.demo_url && (
                      <a href={t.demo_url} target="_blank" rel="noopener noreferrer" className="text-[10px] font-label-md uppercase tracking-wider text-on-surface-variant hover:text-primary">
                        Preview
                      </a>
                    )}
                    <button onClick={() => startEdit(t, false)} className="text-[10px] font-label-md uppercase tracking-wider text-primary hover:underline">Edit</button>
                    <button
                      onClick={() => handleDuplicate(t)}
                      disabled={duplicatingId === t.id}
                      className="text-[10px] font-label-md uppercase tracking-wider text-secondary hover:underline disabled:opacity-50"
                    >
                      {duplicatingId === t.id ? "Menduplikasi..." : "Duplikat"}
                    </button>
                    {t.source_type !== "inhouse" && (
                      <button onClick={() => startEdit(t, true)} className="text-[10px] font-label-md uppercase tracking-wider text-secondary hover:underline">Mapping</button>
                    )}
                    <button onClick={() => handleDelete(t)} className="text-[10px] font-label-md uppercase tracking-wider text-error hover:underline ml-auto">Nonaktifkan</button>
                    <button onClick={() => handleDelete(t, true)} className="text-[10px] font-label-md uppercase tracking-wider text-error/70 hover:underline">Hapus</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {showTop10 && (
            <div className="fixed inset-0 z-[60] bg-black/50 flex items-start justify-center overflow-y-auto py-6 px-3 sm:py-10">
              <div className="bg-surface w-full max-w-2xl p-5 sm:p-8 my-6 sm:my-10 shadow-xl border border-outline-variant">
                <div className="flex items-start justify-between gap-4 mb-1">
                  <div>
                    <h3 className="font-headline-md text-[20px] text-primary font-bold">Atur Top 10 Populer</h3>
                    <p className="text-xs text-on-surface-variant mt-1">
                      Geser kartu untuk mengubah urutan. Slot #1 tampil paling kiri di galeri publik dan di pemilih template dashboard.
                    </p>
                  </div>
                  <button onClick={() => setShowTop10(false)} className="text-on-surface-variant hover:text-primary shrink-0">
                    <span className="material-symbols-outlined">close</span>
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-y border-outline-variant/60 py-2.5">
                  <p className="text-[11px] text-on-surface-variant">
                    Slot kosong diisi otomatis dari data pemakaian: dipilih sekarang ×3, pilih template (WP), dan feedback.
                  </p>
                  <button
                    type="button"
                    onClick={refreshTopFromData}
                    disabled={topLoading || suggested.length === 0}
                    className="inline-flex items-center gap-1.5 border border-outline-variant px-3 py-1.5 font-label-md text-[10px] uppercase tracking-widest text-secondary hover:border-primary hover:text-primary transition-colors disabled:opacity-40"
                  >
                    <span className="material-symbols-outlined text-[15px]">refresh</span>
                    {topLoading ? "Memuat..." : "Muat dari data"}
                  </button>
                </div>

                <ul className="mt-4 space-y-2">
                  {topDraft.map((templateId, index) => {
                    const tpl = templates.find((t) => t.id === templateId)
                    const options = templates.filter((t) => t.id === templateId || !topDraft.includes(t.id))
                    return (
                      <li
                        key={index}
                        draggable
                        onDragStart={() => setDragIndex(index)}
                        onDragEnd={() => setDragIndex(null)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault()
                          if (dragIndex !== null) moveTopSlot(dragIndex, index)
                          setDragIndex(null)
                        }}
                        className={`flex items-center gap-2 sm:gap-3 border bg-white px-2 py-2 sm:px-3 transition-colors ${
                          dragIndex === index ? "border-primary opacity-60" : "border-outline-variant"
                        } ${tpl ? "cursor-grab active:cursor-grabbing" : ""}`}
                      >
                        <span className="material-symbols-outlined text-on-surface-variant/60 text-[18px] shrink-0 select-none">drag_indicator</span>
                        <span className="w-8 shrink-0 text-center font-bold text-[13px] text-primary">#{index + 1}</span>

                        {tpl ? (
                          <>
                            <div className="h-10 w-7 shrink-0 overflow-hidden rounded-sm border border-outline-variant/40 bg-surface-dim">
                              {tpl.preview_image_url && (
                                <img src={tpl.preview_image_url} alt="" className="h-full w-full object-cover object-top" />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[13px] font-semibold text-primary">{tpl.name}</p>
                              <p className="truncate font-mono text-[10px] text-on-surface-variant">
                                {tpl.code}
                                {!tpl.is_active && " · nonaktif"}
                              </p>
                            </div>
                            {(() => {
                              const score = suggested.find((row) => row.template_id === tpl.id)?.score
                              if (!score) return null
                              return (
                                <span
                                  title="Skor pemakaian: dipilih sekarang ×3, pilih template (WP), feedback"
                                  className="shrink-0 rounded-full bg-surface-dim px-2 py-0.5 text-[10px] font-semibold text-on-surface-variant"
                                >
                                  skor {score}
                                </span>
                              )
                            })()}
                            <button
                              type="button"
                              onClick={() => setTopSlot(index, null)}
                              title="Kosongkan slot"
                              className="flex h-6 w-6 shrink-0 items-center justify-center text-on-surface-variant hover:text-error"
                            >
                              <span className="material-symbols-outlined text-[18px]">close</span>
                            </button>
                          </>
                        ) : (
                          <select
                            value=""
                            onChange={(e) => setTopSlot(index, e.target.value || null)}
                            className="input-editorial min-w-0 flex-1 font-label-md text-[13px]"
                          >
                            <option value="">— Pilih template —</option>
                            {options.map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.name}
                              </option>
                            ))}
                          </select>
                        )}

                        <div className="flex shrink-0 flex-col">
                          <button
                            type="button"
                            onClick={() => moveTopSlot(index, Math.max(0, index - 1))}
                            disabled={index === 0}
                            title="Naikkan"
                            aria-label={`Naikkan ${tpl?.name || `slot ${index + 1}`}`}
                            className="flex h-6 w-7 items-center justify-center text-on-surface-variant hover:text-primary disabled:opacity-25"
                          >
                            <span className="material-symbols-outlined text-[16px] leading-none">keyboard_arrow_up</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => moveTopSlot(index, Math.min(topDraft.length - 1, index + 1))}
                            disabled={index === topDraft.length - 1}
                            title="Turunkan"
                            aria-label={`Turunkan ${tpl?.name || `slot ${index + 1}`}`}
                            className="flex h-6 w-7 items-center justify-center text-on-surface-variant hover:text-primary disabled:opacity-25"
                          >
                            <span className="material-symbols-outlined text-[16px] leading-none">keyboard_arrow_down</span>
                          </button>
                        </div>
                      </li>
                    )
                  })}
                </ul>

                {topError && (
                  <div className="mt-4 px-3 py-2 bg-error/10 border border-error text-error text-sm">{topError}</div>
                )}

                <div className="sticky bottom-0 -mx-5 mt-5 flex flex-wrap gap-3 border-t border-outline-variant bg-surface px-5 pt-3 pb-1 sm:-mx-8 sm:px-8">
                  <button
                    onClick={saveTop10}
                    disabled={topSaving}
                    className="bg-primary text-white px-8 py-3 font-label-md text-xs uppercase tracking-widest hover:bg-secondary transition-all disabled:opacity-50"
                  >
                    {topSaving ? "Menyimpan..." : "Simpan Top 10"}
                  </button>
                  <button
                    onClick={() => setShowTop10(false)}
                    className="border border-outline-variant text-on-surface-variant px-8 py-3 font-label-md text-xs uppercase tracking-widest hover:border-primary hover:text-primary transition-all"
                  >
                    Batal
                  </button>
                </div>
              </div>
            </div>
          )}

          {showForm && (
            <div className="fixed inset-0 z-40 bg-black/50 flex items-start justify-center overflow-y-auto py-10">
              <div className="bg-surface w-full max-w-2xl p-8 my-10 shadow-xl border border-outline-variant">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-headline-md text-[20px] text-primary font-bold">{isNew ? "Tambah Template" : `Edit: ${form.name || editing?.code}`}</h3>
                  <button onClick={() => setShowForm(false)} className="text-on-surface-variant hover:text-primary"><span className="material-symbols-outlined">close</span></button>
                </div>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] text-on-surface-variant font-label-md uppercase block mb-1">Kode</label>
                      <input className="input-editorial w-full font-label-md text-[14px]" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="marry-with-you" />
                    </div>
                    <div>
                      <label className="text-[10px] text-on-surface-variant font-label-md uppercase block mb-1">Sort Order</label>
                      <input className="input-editorial w-full font-label-md text-[14px]" type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })} />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] text-on-surface-variant font-label-md uppercase block mb-1">Jenis Template</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, source_type: "wp", show_for_organizers: false })}
                        className={`px-4 py-2.5 border text-left font-label-md text-[12px] uppercase tracking-wider ${
                          form.source_type === "wp" ? "bg-primary text-white border-primary" : "border-outline-variant text-on-surface-variant hover:border-primary"
                        }`}
                      >
                        WordPress
                        <span className="block text-[10px] normal-case tracking-normal opacity-80 mt-0.5">Elementor + mapping elemen</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, source_type: "inhouse" })}
                        className={`px-4 py-2.5 border text-left font-label-md text-[12px] uppercase tracking-wider ${
                          form.source_type === "inhouse" ? "bg-primary text-white border-primary" : "border-outline-variant text-on-surface-variant hover:border-primary"
                        }`}
                      >
                        In-House
                        <span className="block text-[10px] normal-case tracking-normal opacity-80 mt-0.5">Komponen React bawaan (tanpa WP)</span>
                      </button>
                    </div>
                    {form.source_type === "inhouse" && !hasTemplate(form.code.trim()) && (
                      <p className="text-[11px] mt-2 px-3 py-2 bg-amber-50 border border-amber-300 text-amber-800">
                        ⚠ Kode ini belum terdaftar sebagai komponen in-house. Undangan akan tampil sebagai halaman fallback sampai komponen tersedia di registry.
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="text-[10px] text-on-surface-variant font-label-md uppercase block mb-1">Nama Template</label>
                    <input className="input-editorial w-full font-label-md text-[14px]" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Marry With You" />
                    <div className="mt-3">
                      <label className="mb-1.5 block font-label-md text-[10px] uppercase tracking-widest text-on-surface-variant">Event family</label>
                      <div className="flex gap-2">
                        {([["wedding", "Wedding"], ["kids", "Ceriavite"]] as const).map(([id, label]) => (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setForm({ ...form, event_type: id })}
                            className={`px-3 py-1.5 rounded-full border text-[10px] font-bold uppercase tracking-wider ${
                              form.event_type === id
                                ? "bg-[#B34E3F] border-[#B34E3F] text-white"
                                : "bg-white border-[#E2D9CF] text-[#2C2A29]"
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                      <p className="mt-1 text-[10px] italic text-on-surface-variant">Ceriavite hanya muncul untuk profil khitanan, aqiqah, ulang tahun.</p>
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] text-on-surface-variant font-label-md uppercase block mb-1">
                      Kategori <span className="normal-case text-on-surface-variant/60">(bebas, contoh: Nasional / Budaya / Floral)</span>
                    </label>
                    <input list="category-list" className="input-editorial w-full font-label-md text-[14px]" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Nasional" />
                    <datalist id="category-list">
                      {distinctCategories.map((cat) => (
                        <option key={cat} value={cat} />
                      ))}
                    </datalist>
                    {distinctCategories.length > 0 && (
                      <p className="text-[10px] text-on-surface-variant/60 mt-1">Kategori ada: {distinctCategories.join(" • ")}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-[10px] text-on-surface-variant font-label-md uppercase block mb-1">Tipe Badge</label>
                    <select className="input-editorial w-full font-label-md text-[14px]" value={form.tier} onChange={(e) => setForm({ ...form, tier: e.target.value })}>
                      <option value="">Tanpa Badge</option>
                      <option value="Baru">Baru</option>
                      <option value="Populer">Populer</option>
                      <option value="Signature">Signature</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] text-on-surface-variant font-label-md uppercase block mb-1">Deskripsi</label>
                    <textarea className="input-editorial w-full font-label-md text-[14px] min-h-[60px]" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-[10px] text-on-surface-variant font-label-md uppercase block mb-1">Gambar Preview</label>
                    <div className="flex gap-4 items-end">
                      <div
                        onClick={() => previewFileRef.current?.click()}
                        className="w-40 h-28 bg-surface-dim border border-outline-variant flex items-center justify-center cursor-pointer hover:bg-surface-container-highest transition-colors relative overflow-hidden shrink-0"
                      >
                        {form.preview_image_url ? (
                          <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${form.preview_image_url})` }} />
                        ) : (
                          <span className="material-symbols-outlined text-on-surface-variant">add_a_photo</span>
                        )}
                      </div>
                      <div className="flex-1 space-y-2">
                        <button
                          type="button"
                          onClick={() => previewFileRef.current?.click()}
                          disabled={uploading}
                          className="w-full py-2.5 border border-dashed border-secondary text-secondary font-label-md text-[11px] uppercase tracking-widest hover:bg-secondary-container/20 transition-colors disabled:opacity-40"
                        >
                          {uploading ? "Mengunggah..." : "Unggah Gambar"}
                        </button>
                        {form.preview_image_url && (
                          <p className="text-[10px] text-on-surface-variant break-all">{form.preview_image_url.slice(-60)}</p>
                        )}
                      </div>
                    </div>
                    <input
                      ref={previewFileRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => { const f = e.target.files?.[0]; if (f) handlePreviewUpload(f); e.target.value = "" }}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-on-surface-variant font-label-md uppercase block mb-1">Demo URL (harus unik)</label>
                    <input className="input-editorial w-full font-label-md text-[14px]" value={form.demo_url} onChange={(e) => setForm({ ...form, demo_url: e.target.value })} placeholder="https://wp.aksaraa.com/marry-with-you/" />
                  </div>
                  {form.source_type === "wp" && (
                  <div>
                    <label className="text-[10px] text-on-surface-variant font-label-md uppercase block mb-1">WP Master Slug</label>
                    <div className="flex gap-2">
                      <input className="input-editorial w-full font-label-md text-[14px]" value={form.wp_master_slug} onChange={(e) => setForm({ ...form, wp_master_slug: e.target.value })} placeholder="marry-with-you" />
                      <button
                        type="button"
                        onClick={handleCheckWpSlug}
                        disabled={wpCheck.checking}
                        className="px-4 py-2 border border-secondary text-secondary font-label-md text-[11px] uppercase tracking-widest hover:bg-secondary-container/20 transition-colors shrink-0 disabled:opacity-50"
                      >
                        {wpCheck.checking ? "Mengecek..." : "Cek ke WP"}
                      </button>
                    </div>
                    {wpCheck.msg && (
                      <p className={`text-[11px] mt-1 ${wpCheck.ok ? "text-emerald-600" : "text-error"}`}>{wpCheck.msg}</p>
                    )}
                    <p className="text-[11px] text-on-surface-variant mt-1">
                      Slug postingan master template di WordPress — bagian dari URL, contoh: <span className="font-mono">https://wp.aksaraa.com/marry-with-you/</span> → slug <span className="font-mono">marry-with-you</span>.
                    </p>
                  </div>
                )}
                  <div>
                    <label className="text-[10px] text-on-surface-variant font-label-md uppercase block mb-2">Eligibilitas Paket (pilih semua yang berlaku)</label>
                    <div className="space-y-4">
                      {(() => {
                        const groups = {
                          "Undangan Digital": PACKAGE_CODES.filter((c) => PACKAGE_CATEGORY[c] === "undangan"),
                          "Buku Tamu Digital": PACKAGE_CODES.filter((c) => PACKAGE_CATEGORY[c] === "dgbook"),
                          "Galeri Tamu": PACKAGE_CODES.filter((c) => PACKAGE_CATEGORY[c] === "galeri"),
                        }
                        return Object.entries(groups).map(([category, codes]) => (
                          <div key={category} className="w-full">
                            <p className="text-[10px] font-label-md uppercase tracking-wider text-secondary mb-2">
                              {category}
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {codes.map((code) => (
                                <button
                                  key={code}
                                  type="button"
                                  onClick={() => togglePackage(code)}
                                  className={`px-4 py-2 border font-label-md text-[11px] uppercase tracking-wider ${
                                    form.package_eligibility.includes(code)
                                      ? "bg-primary text-white border-primary"
                                      : "border-outline-variant text-on-surface-variant hover:border-primary"
                                  }`}
                                >
                                  {PACKAGE_LABELS[code] || code}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))
                      })()}
                    </div>
                    <p className="text-[11px] text-on-surface-variant mt-1">Template tampil untuk semua paket yang dipilih.</p>
                  </div>
                  <div className="flex items-center gap-3 pt-2">
                    <label className="flex items-center gap-2 text-sm cursor-pointer">
                      <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
                      Aktif
                    </label>
                    <label
                      className={`flex items-center gap-2 text-sm ${form.source_type === "inhouse" ? "cursor-pointer" : "cursor-not-allowed opacity-60"}`}
                      title={form.source_type === "inhouse" ? "Tampil di daftar template organizer" : "Template WordPress hanya untuk klien langsung, bukan organizer"}
                    >
                      <input
                        type="checkbox"
                        checked={form.source_type === "inhouse" && form.show_for_organizers !== false}
                        disabled={form.source_type !== "inhouse"}
                        onChange={(e) => setForm({ ...form, show_for_organizers: e.target.checked })}
                      />
                      Tampil di organizer
                    </label>
                    <label className="flex items-center gap-2 text-sm cursor-pointer" title="Sembunyikan semua field foto (sampul, mempelai, galeri, story) di editor + ops">
                      <input type="checkbox" checked={!!form.no_photo} onChange={(e) => setForm({ ...form, no_photo: e.target.checked })} />
                      Tanpa Photo
                    </label>
                  </div>
                  <div className="flex gap-3 pt-4 border-t border-outline-variant">
                    <button onClick={handleSave} className="bg-primary text-white px-8 py-3 font-label-md text-xs uppercase tracking-widest hover:bg-secondary transition-all">Simpan</button>
                    <button onClick={() => setShowForm(false)} className="border border-outline-variant text-on-surface-variant px-8 py-3 font-label-md text-xs uppercase tracking-widest hover:border-primary hover:text-primary transition-all">Batal</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {showMapping && editing && (
            <div className="fixed inset-0 z-40 bg-black/50 flex items-start justify-center overflow-y-auto py-10 px-4">
              <div className="bg-surface w-full max-w-5xl p-6 md:p-8 my-10 shadow-xl border border-outline-variant">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-headline-md text-[20px] text-primary font-bold">Mapping Elemen — {editing.name}</h3>
                  <button onClick={() => setShowMapping(false)} className="text-on-surface-variant hover:text-primary"><span className="material-symbols-outlined">close</span></button>
                </div>
                <p className="text-xs text-on-surface-variant mb-4">
                  Pilih elemen WordPress dari dropdown di samping setiap field Aksaraa.
                </p>

                <div className="flex gap-3 mb-4">
                  <button onClick={loadWpElements} disabled={wpLoading} className="bg-secondary text-white px-6 py-2.5 font-label-md text-[11px] uppercase tracking-widest hover:opacity-90 disabled:opacity-50">
                    {wpLoading ? "Memuat..." : "Load dari WordPress"}
                  </button>
                  <button onClick={saveManifest} className="bg-primary text-white px-6 py-2.5 font-label-md text-[11px] uppercase tracking-widest hover:bg-secondary transition-all">
                    Simpan Mapping
                  </button>
                </div>

                {wpError && <div className="mb-4 px-4 py-3 bg-error/10 border border-error text-error text-sm">{wpError}</div>}

                {elements.length === 0 && popups.length === 0 ? (
                  <p className="text-xs text-on-surface-variant">Klik "Load dari WordPress" untuk memuat struktur elemen.</p>
                ) : (
                  <div className="flex flex-col gap-6">
                    {/* Element reference tree */}
                    <div className="border border-outline-variant p-3 max-h-40 overflow-y-auto bg-white">
                      <p className="text-[10px] font-label-md uppercase tracking-wider text-on-surface-variant mb-2">Struktur Elemen (referensi)</p>
                      {elements.map((n) => renderElement(n, 0))}
                      {popups.map((p) => (
                        <div key={p.popup_id}>
                          <span className="font-label-md text-[10px] uppercase text-secondary tracking-wider">Popup: {p.popup_title}</span>
                          {p.elements.map((n) => renderElement(n, 0))}
                        </div>
                      ))}
                    </div>

                    {/* Field mapping table */}
                    {mappingNoPhoto && (
                      <div className="mb-2 rounded-lg px-3 py-2 bg-amber-50 border border-amber-300 text-[11px] text-amber-900">
                        Template <span className="font-bold">Tanpa Photo</span> — pemetaan foto (sampul, mempelai, galeri, gambar story) dinonaktifkan. Mapping lama ditampilkan tapi tidak bisa diubah; hapus dulu bila ingin menonaktifkan flag ini.
                      </div>
                    )}
                    <div className="border border-outline-variant bg-white">
                      <div className="grid grid-cols-[minmax(150px,220px)_minmax(0,1fr)_minmax(100px,140px)_24px] gap-2 px-3 py-2 border-b border-outline-variant bg-surface-container-lowest text-[10px] font-label-md uppercase tracking-wider text-on-surface-variant">
                        <span>Konten Aksaraa</span>
                        <span>Elemen WP</span>
                        <span title="Path properti Elementor yg akan di-update (contoh: image.url, title, html)">Settings ⓘ</span>
                        <span></span>
                      </div>
                      {MAPPING_GROUPS.map((group) => (
                        <div key={group.key}>
                          <div className="px-3 py-2 border-b border-outline-variant/20 bg-surface-container-low text-[10px] font-label-md uppercase tracking-wider text-secondary font-semibold">{group.label}</div>
                          {group.fields.map((field) => {
                        if (isObjectArrayField(field)) {
                          const slots = manifest[field] || []
                          const subFields = OBJECT_ARRAY_FIELDS[field]
                          return (
                            <div key={field} className="border-b border-outline-variant/30 bg-surface-container-lowest/20">
                              <div className="px-3 py-2 flex items-center justify-between border-b border-outline-variant/20">
                                <span className="text-[11px] font-body-md font-semibold text-on-surface">{FIELD_LABELS[field] || field}</span>
                                <button onClick={() => addSlot(field)} className="text-[11px] text-primary hover:text-secondary">+ Tambah Slot</button>
                              </div>
                              {slots.length === 0 ? (
                                <p className="px-3 py-2 text-[10px] text-on-surface-variant/50">Belum ada slot. Klik "+ Tambah Slot" untuk memetakan satu kartu (mis. Sesi 1).</p>
                              ) : (
                                slots.map((slot: any, slotIdx: number) => {
                                  // Ids already mapped within THIS slot: shown amber and
                                  // selectable again, so one element can serve two
                                  // subfields (e.g. stories_container card + its own
                                  // background image). Ids mapped anywhere else stay
                                  // hidden via usedIds.
                                  const slotIds = new Set<string>()
                                  for (const v of Object.values(slot || {})) {
                                    const sm = v as any
                                    if (sm && typeof sm === "object" && sm.elementId) slotIds.add(sm.elementId)
                                  }
                                  return (
                                  <div key={slotIdx} className="px-3 pb-2 border-b border-outline-variant/10">
                                    <div className="flex items-center justify-between py-1">
                                      <span className="text-[10px] font-label-md uppercase text-secondary tracking-wider">Slot {slotIdx + 1}</span>
                                      <button onClick={() => removeSlot(field, slotIdx)} className="text-[10px] text-error hover:opacity-70">Hapus Slot</button>
                                    </div>
                                    {subFields.map(subField => {
                                      const sub = slot?.[subField]
                                      // Tanpa-photo: photo sub-mappings are visible but
                                      // uneditable (remove × stays enabled for cleanup).
                                      const subDisabled = mappingNoPhoto && isPhotoMapping(field, subField)
                                      return (
                                        <div key={subField} className="grid grid-cols-[90px_1fr_90px_24px] gap-2 px-1 py-1 items-start">
                                          <span className="text-[10px] text-on-surface-variant pt-1.5 truncate" title={subField}>{SUBFIELD_LABELS[subField] || subField}{subDisabled ? " (nonaktif)" : ""}</span>
                                          <div className="min-w-0">
                                            <ElementSelect
                                              value={sub?.elementId || ""}
                                              elements={elements}
                                              popups={popups}
                                              usedIds={usedIds}
                                              reuseIds={slotIds}
                                              disabled={subDisabled}
                                              placeholder="— belum —"
                                              allowContainers={subField === "container"}
                                              onChange={(elId) => {
                                                if (!elId) { removeSubMapping(field, slotIdx, subField); return }
                                                const el = mappable.find(x => x.id === elId)
                                                if (el) setSubMapping(field, slotIdx, subField, elId, el.widgetType)
                                              }}
                                            />
                                          </div>
                                          {sub ? (
                                            <input
                                              disabled={subDisabled}
                                              className="text-[10px] font-mono border border-outline-variant px-1 py-0.5 w-full bg-background disabled:opacity-50"
                                              value={(sub.settings || []).join(".")}
                                              onChange={(e) => updateSubSettingsPath(field, slotIdx, subField, e.target.value)}
                                            />
                                          ) : (
                                            <span className="text-[10px] text-on-surface-variant/40 pt-1.5">—</span>
                                          )}
                                          <button onClick={() => removeSubMapping(field, slotIdx, subField)} disabled={!sub} className={`text-xs pt-1.5 ${sub ? "text-on-surface-variant hover:text-error" : "text-on-surface-variant/20 cursor-default"}`}>×</button>
                                        </div>
                                      )
                                    })}
                                  </div>
                                  )
                                })
                              )}
                            </div>
                          )
                        }
                        const rows = manifest[field] || []
                        return (
                          <div key={field}>
                            {rows.length === 0 ? (
                              <div className="grid grid-cols-[minmax(150px,220px)_minmax(0,1fr)_minmax(100px,140px)_24px] gap-2 px-3 py-1.5 border-b border-outline-variant/30 items-start">
                                <span className="text-[11px] font-body-md text-on-surface truncate pt-1.5" title={field}>{FIELD_LABELS[field] || field}{(mappingNoPhoto && isPhotoMapping(field)) ? " (nonaktif)" : ""}</span>
                                <div className="min-w-0">
                                  <ElementSelect
                                    value=""
                                    elements={elements}
                                    popups={popups}
                                    usedIds={usedIds}
                                    disabled={mappingNoPhoto && isPhotoMapping(field)}
                                    placeholder="— belum dipetakan —"
                                    allowContainers={isSectionField(field)}
                                    onChange={(elId) => {
                                      if (!elId) return
                                      const el = mappable.find(x => x.id === elId)
                                      if (el) addMapping(field, elId, el.widgetType)
                                    }}
                                  />
                                </div>
                                <span className="text-[10px] text-on-surface-variant/40 pt-1.5">—</span>
                                <button disabled className="text-xs pt-1.5 text-on-surface-variant/20 cursor-default">+</button>
                              </div>
                            ) : (
                              rows.map((mapped: any, idx: number) => (
                                <div key={`${field}-${idx}`} className="grid grid-cols-[minmax(150px,220px)_minmax(0,1fr)_minmax(100px,140px)_24px] gap-2 px-3 py-1.5 border-b border-outline-variant/30 items-start hover:bg-surface-container-lowest/50">
                                  {SIMPLE_ARRAY_FIELDS.includes(field) ? (
                                    <span className="text-[10px] font-body-md text-on-surface truncate pt-1.5">
                                      {idx === 0 ? `${FIELD_LABELS[field] || field} 1` : `${FIELD_LABELS[field] || field} ${idx + 1}`}
                                    </span>
                                  ) : idx === 0 ? (
                                    <span className="text-[11px] font-body-md text-on-surface truncate pt-1.5" title={field}>{FIELD_LABELS[field] || field}{(mappingNoPhoto && isPhotoMapping(field)) ? " (nonaktif)" : ""}</span>
                                  ) : (
                                    <span className="text-[10px] text-on-surface-variant/40 pt-1.5">↳</span>
                                  )}
<div className="min-w-0">
                                  <ElementSelect
                                    value={mapped.elementId}
                                    elements={elements}
                                    popups={popups}
                                    usedIds={usedIds}
                                    disabled={mappingNoPhoto && isPhotoMapping(field)}
                                    allowContainers={isSectionField(field)}
                                    onChange={(elId) => {
                                      if (!elId) { removeMapping(field, idx); return }
                                      const el = mappable.find(x => x.id === elId)
                                      if (el) {
                                        setManifest((m) => ({
                                          ...m,
                                          [field]: (m[field] || []).map((row: any, i: number) => i === idx ? { elementId: elId, settings: defaultSettingsPath(el.widgetType, field).split(".") } : row),
                                        }))
                                      }
                                    }}
                                  />
                                </div>
                                  <div className="flex items-center gap-0.5 pt-0.5">
                                    <input
                                      disabled={mappingNoPhoto && isPhotoMapping(field)}
                                      className="text-[10px] font-mono border border-outline-variant px-1 py-0.5 w-full bg-background disabled:opacity-50"
                                      value={mapped.settings.join(".")}
                                      onChange={(e) => updateSettingsPath(field, idx, e.target.value)}
                                    />
                                  </div>
                                  <div className="flex items-center gap-0.5 pt-1.5">
                                    <button onClick={() => removeMapping(field, idx)} className="text-xs text-on-surface-variant hover:text-error" title="Hapus">×</button>
                                    {idx === rows.length - 1 && (
                                      <button onClick={() => setAddingField(field === addingField ? null : field)} disabled={mappingNoPhoto && isPhotoMapping(field)} className={`text-xs ${field === addingField ? "text-error" : "text-primary hover:text-secondary"} disabled:opacity-30 disabled:cursor-not-allowed`} title="Tambah elemen">{field === addingField ? "−" : "+"}</button>
                                    )}
                                  </div>
                                </div>
                              ))
                            )}
                            {addingField === field && (
                              <div className="grid grid-cols-[minmax(150px,220px)_minmax(0,1fr)_minmax(100px,140px)_24px] gap-2 px-3 py-1.5 border-b border-outline-variant/30 items-start bg-surface-container-lowest/30">
                                <span className="text-[10px] text-on-surface-variant/40 pt-1.5">↳ tambah</span>
                                <div className="min-w-0">
                                  <ElementSelect
                                    value=""
                                    elements={elements}
                                    popups={popups}
                                    usedIds={usedIds}
                                    placeholder="— pilih elemen —"
                                    allowContainers={isSectionField(field)}
                                    onChange={(elId) => {
                                      if (!elId) return
                                      const el = mappable.find(x => x.id === elId)
                                      if (el) { addMapping(field, elId, el.widgetType); setAddingField(null) }
                                    }}
                                  />
                                </div>
                                <span className="text-[10px] text-on-surface-variant/40 pt-1.5">—</span>
                                <span></span>
                              </div>
                            )}
                          </div>
                        )
                          })}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </>
  )
}
