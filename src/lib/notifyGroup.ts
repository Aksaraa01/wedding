import { supabaseAdmin } from "@/lib/supabase"
import { PACKAGE_LABELS } from "@/lib/packages"
import { profileView } from "@/lib/profileView"

type NotifyPayload = {
  wedding_profile_id: string
  slug: string
  bride_name?: string | null
  groom_name: string
  whatsapp_number: string
  package_type: string
  wa_blast_tier: number
  total: number
  voucher_code?: string | null
  voucher_discount?: number | null
  event_type?: string | null
}

function formatIDR(n: number): string {
  return n.toLocaleString("id-ID")
}

function formatDateWIB(d: Date): string {
  return d.toLocaleString("id-ID", { timeZone: "Asia/Jakarta", day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).replace(",", "") + " WIB"
}

export async function notifyNewAccountGroup(payload: NotifyPayload): Promise<void> {
  const targetJid = process.env.WA_TARGET_GROUP_JID || process.env.WA_NOTIFY_GROUP_ID || ""
  if (!targetJid) {
    console.error("[notifyGroup] missing WA_TARGET_GROUP_JID — notification skipped")
    return
  }

  try {
    const { data: existing } = await supabaseAdmin
      .from("notification_log")
      .select("wedding_profile_id")
      .eq("wedding_profile_id", payload.wedding_profile_id)
      .eq("kind", "registration")
      .maybeSingle()

    if (existing) return
  } catch {}

  const label = PACKAGE_LABELS[payload.package_type] || payload.package_type
  const tierSuffix = payload.wa_blast_tier ? ` (+${payload.wa_blast_tier} VIP)` : ""
  const paketLine = `Paket: ${label}${tierSuffix} — Rp ${formatIDR(payload.total)}`
  // One name for a kids event, two for a wedding.
  const view = profileView({
    event_type: payload.event_type,
    groom_name: payload.groom_name,
    bride_name: payload.bride_name,
  })
  const couple = [payload.groom_name, payload.bride_name].filter(Boolean).join(" & ")
  const nameLine = view.kids
    ? `Nama Ananda (${view.labels.eventNoun}): ${couple}`
    : `Nama Couple: ${couple}`
  const now = formatDateWIB(new Date())

  const text = [
    nameLine,
    `Nomor Handphone: ${payload.whatsapp_number}`,
    paketLine,
    ...(payload.voucher_code
      ? [`Voucher: ${payload.voucher_code}--Rp ${formatIDR(payload.voucher_discount || 0)}`]
      : []),
    `Tanggal Buat: ${now}`,
    `Status Bayar: Belum Bayar (UNPAID)`,
    ``,
    `Pastikan untuk menghubungi cust untuk follow-up dan update paket bila cust cetakundangan pada https://wedding.aksaraa.com/ops`,
  ].join("\n")

  const apiUrl = process.env.WA_SCHOOL_API_URL || "http://127.0.0.1:3001/send"
  const body: any = targetJid.includes("@g.us") ? { phone: targetJid, message: text } : { phone: targetJid, message: text }

  const maxAttempts = 3
  let lastError: unknown = null
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      if (!res.ok) {
        const t = await res.text()
        throw new Error(`WA send ${res.status} ${t}`)
      }
      lastError = null
      break
    } catch (e) {
      lastError = e
      console.error(`[notifyGroup] WA send failed (attempt ${attempt}/${maxAttempts})`, e)
      if (attempt < maxAttempts) await new Promise((r) => setTimeout(r, 2000 * attempt))
    }
  }
  if (lastError) throw lastError

  try {
    await supabaseAdmin.from("notification_log").insert({
      wedding_profile_id: payload.wedding_profile_id,
      channel: "wa_group",
      payload: { ...payload, text },
    })
  } catch {}
}

type FeedbackPayload = {
  wedding_profile_id: string
  feedback_id: string
  couple: string
  package_type: string
  payment_status: string
  round_number: number
  area: string | null
  description: string
  queue_id: string
}

const PAYMENT_LABELS: Record<string, string> = {
  UNPAID: "Belum Bayar (UNPAID)",
  PARTIAL_DP: "DP Sebagian (PARTIAL_DP)",
  FULLY_PAID: "Lunas (FULLY_PAID)",
}

export async function notifyFeedbackBaruGroup(payload: FeedbackPayload): Promise<boolean> {
  const targetJid = process.env.WA_FEEDBACK_GROUP_JID || ""
  if (!targetJid) {
    console.error("[notifyGroup] missing WA_FEEDBACK_GROUP_JID — notification skipped")
    return false
  }

  try {
    const { data: existing } = await supabaseAdmin
      .from("notification_log")
      .select("wedding_profile_id")
      .eq("wedding_profile_id", payload.wedding_profile_id)
      .eq("kind", "feedback")
      .eq("ref_id", payload.feedback_id)
      .maybeSingle()

    if (existing) return false
  } catch {}

  const label = PACKAGE_LABELS[payload.package_type] || payload.package_type
  const payment = PAYMENT_LABELS[payload.payment_status] || payload.payment_status
  const desc = payload.description.trim().slice(0, 1500)
  const roundLabel = payload.round_number > 0 ? `ke-${payload.round_number} ` : ""
  const now = formatDateWIB(new Date())

  const text = [
    `🔔 Feedback Baru Masuk`,
    `Couple: ${payload.couple}`,
    `Paket: ${label}`,
    `Status Bayar ke Aksaraa: ${payment}`,
    ``,
    ``,
    `Feedback ${roundLabel}:`,
    `${desc}`,
    ``,
    ``,
    `Waktu Feedback : ${now}`,
    ``,
    ``,
    `Tindak lanjut: https://wedding.aksaraa.com/ops/antrian/${payload.queue_id}`,
  ].join("\n")

  const apiUrl = process.env.WA_SCHOOL_API_URL || "http://127.0.0.1:3001/send"

  const maxAttempts = 3
  let lastError: unknown = null
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: targetJid, message: text }),
      })
      if (!res.ok) {
        const t = await res.text()
        throw new Error(`WA send ${res.status} ${t}`)
      }
      lastError = null
      break
    } catch (e) {
      lastError = e
      console.error(`[notifyGroup] feedback WA send failed (attempt ${attempt}/${maxAttempts})`, e)
      if (attempt < maxAttempts) await new Promise((r) => setTimeout(r, 2000 * attempt))
    }
  }
  if (lastError) throw lastError

  try {
    await supabaseAdmin.from("notification_log").insert({
      wedding_profile_id: payload.wedding_profile_id,
      kind: "feedback",
      ref_id: payload.feedback_id,
      channel: "wa_group",
      payload: { ...payload, text },
    })
  } catch {}
  return true
}

type OrganizerProjectPayload = {
  organization_name: string
  organization_slug: string

  wedding_profile_id: string
  couple: string
  whatsapp_number: string
  event_date: string
  aksaraa_package?: string | null
  aksaraa_price?: number | null
  aksaraa_payment_status?: string | null
}

/**
 * Organizer-created projects go to the same sales group as direct wedding
 * registrations. The organizer name is the first thing the group reads, so
 * sales knows which partner brought the couple in.
 */
export async function notifyOrganizerProjectGroup(payload: OrganizerProjectPayload): Promise<void> {
  const targetJid = process.env.WA_TARGET_GROUP_JID || process.env.WA_NOTIFY_GROUP_ID || ""
  if (!targetJid) {
    console.error("[notifyGroup] missing WA_TARGET_GROUP_JID — organizer notification skipped")
    return
  }

  const payment =
    payload.aksaraa_payment_status === "paid"
      ? "Lunas"
      : payload.aksaraa_payment_status === "cancelled"
        ? "Dibatalkan"
        : "Menunggu Pembayaran"
  const priceLine = payload.aksaraa_package
    ? `Paket Aksaraa: ${payload.aksaraa_package} — Rp ${formatIDR(Number(payload.aksaraa_price) || 0)}`
    : null
  const eventDate = payload.event_date
    ? new Date(`${payload.event_date}T00:00:00+07:00`).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })
    : "-"

  const text = [
    `Proyek baru dari organizer`,
    `Organizer: ${payload.organization_name}`,
    `Nama Couple: ${payload.couple}`,
    `Nomor Handphone: ${payload.whatsapp_number}`,
    `Tanggal Acara: ${eventDate}`,
    ...(priceLine ? [priceLine] : []),
    `Status Bayar ke Aksaraa: ${payment}`,
    `Tanggal Buat: ${formatDateWIB(new Date())}`,
    ``,
    `Follow-up lewat organizer, cek progres di https://wedding.aksaraa.com/ops`,
  ]
    .filter((line) => line !== null)
    .join("\n")

  const apiUrl = process.env.WA_SCHOOL_API_URL || "http://127.0.0.1:3001/send"
  const maxAttempts = 3
  let lastError: unknown = null
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: targetJid, message: text }),
      })
      if (!res.ok) throw new Error(`WA send ${res.status} ${await res.text()}`)
      lastError = null
      break
    } catch (e) {
      lastError = e
      console.error(`[notifyGroup] organizer WA send failed (attempt ${attempt}/${maxAttempts})`, e)
      if (attempt < maxAttempts) await new Promise((r) => setTimeout(r, 2000 * attempt))
    }
  }
  if (lastError) throw lastError

  try {
    await supabaseAdmin.from("notification_log").insert({
      wedding_profile_id: payload.wedding_profile_id,
      channel: "wa_group",
      kind: "organizer_project",
      payload: { ...payload, text },
    })
  } catch {}
}

type InternalTicketPayload = {
  ticket_id: string
  number: number
  title: string
  description?: string | null
  category: string
  category_label: string
  priority: string
  priority_label: string
  created_by_name: string
  created_by_role?: string | null
  assigned_to_name?: string | null
  couple?: string | null
}

// Internal ops tickets (Feedback Internal board). Fired once, when the ticket
// is created — never on assignment, and never on comments/status moves.
// Target is the ops group (the same JID the couple-feedback alerts use).
export async function notifyInternalTicketGroup(payload: InternalTicketPayload): Promise<boolean> {
  const targetJid = process.env.WA_FEEDBACK_GROUP_JID || ""
  if (!targetJid) {
    console.error("[notifyGroup] missing WA_FEEDBACK_GROUP_JID — internal ticket notification skipped")
    return false
  }

  const site = (process.env.NEXT_PUBLIC_SITE_URL || "https://wedding.aksaraa.com").replace(/\/$/, "")
  const desc = (payload.description || "").trim().slice(0, 1200)
  const roleSuffix = payload.created_by_role ? ` (${payload.created_by_role})` : ""

  const text = [
    `🗂️ Internal Feedback Baru — OPS-${payload.number}`,
    `Judul: ${payload.title}`,
    `Kategori: ${payload.category_label}`,
    `Prioritas: ${payload.priority_label}`,
    `Pelapor: ${payload.created_by_name}${roleSuffix}`,
    `Penanggung jawab: ${payload.assigned_to_name || "Belum di-assign"}`,
    ...(payload.couple ? [`Couple: ${payload.couple}`] : []),
    ``,
    `Deskripsi:`,
    desc || "(tanpa deskripsi)",
    ``,
    `Dibuat: ${formatDateWIB(new Date())}`,
    `Buka board: ${site}/ops/internal?ticket=${payload.ticket_id}`,
  ].join("\n")

  const apiUrl = process.env.WA_SCHOOL_API_URL || "http://127.0.0.1:3001/send"
  const maxAttempts = 3
  let lastError: unknown = null
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: targetJid, message: text }),
      })
      if (!res.ok) throw new Error(`WA send ${res.status} ${await res.text()}`)
      lastError = null
      break
    } catch (e) {
      lastError = e
      console.error(`[notifyGroup] internal ticket WA send failed (attempt ${attempt}/${maxAttempts})`, e)
      if (attempt < maxAttempts) await new Promise((r) => setTimeout(r, 2000 * attempt))
    }
  }
  if (lastError) throw lastError
  return true
}

type ConfirmedProjectPayload = {
  wedding_profile_id: string
  organization_name: string
  couple: string
  package_name: string
  product_code: string
  event_date: string
  project_price: number
  slug: string
}

/**
 * Posted to the sales group the moment an organizer confirms a project whose
 * package carries an Aksaraa product. One message per product profile, so a
 * project with two products posts twice.
 */
export async function notifyConfirmedProjectGroup(payload: ConfirmedProjectPayload): Promise<boolean> {
  const targetJid = process.env.WA_SALES_GROUP_JID || process.env.WA_TARGET_GROUP_JID || ""
  if (!targetJid) {
    console.error("[notifyGroup] missing WA_SALES_GROUP_JID — sales notification skipped")
    return false
  }

  try {
    const { data: existing } = await supabaseAdmin
      .from("notification_log")
      .select("wedding_profile_id")
      .eq("wedding_profile_id", payload.wedding_profile_id)
      .eq("kind", "project_confirmed")
      .maybeSingle()
    if (existing) return false
  } catch {}

  const label = PACKAGE_LABELS[payload.product_code] || payload.product_code
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "https://wedding.aksaraa.com").replace(/\/$/, "")
  const text = [
    "🏁 Proyek baru dikonfirmasi organizer",
    `Organizer: ${payload.organization_name}`,
    `Klien: ${payload.couple}`,
    `Paket: ${payload.package_name}`,
    `Produk Aksaraa: ${label}`,
    `Tanggal acara: ${payload.event_date}`,
    `Nilai proyek: Rp ${formatIDR(Number(payload.project_price) || 0)}`,
    `Dashboard: ${site}/dashboard`,
    `Undangan: ${site}/w/${payload.slug}`,
  ].join("\n")

  const apiUrl = process.env.WA_SCHOOL_API_URL || "http://127.0.0.1:3001/send"
  try {
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const res = await fetch(apiUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone: targetJid, message: text }),
        })
        if (!res.ok) throw new Error(`WA send ${res.status} ${await res.text()}`)
        break
      } catch (error) {
        if (attempt === 3) throw error
        await new Promise((resolve) => setTimeout(resolve, 2000 * attempt))
      }
    }
  } catch (error) {
    console.error("[notifyGroup] sales WA send failed", error)
    return false
  }

  try {
    await supabaseAdmin.from("notification_log").insert({
      wedding_profile_id: payload.wedding_profile_id,
      kind: "project_confirmed",
      channel: "wa_group",
      payload: { ...payload, text },
    })
  } catch {}
  return true
}
