import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { checkRateLimit, getClientIp, rateLimited } from "@/lib/rateLimit"
import { notifyOrganization } from "@/lib/organizerNotifications"

export async function POST(
  req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params
  const ip = getClientIp(req)
  const rl = checkRateLimit(`wo-lead:${slug}:${ip}`, 5, 10 * 60_000)
  if (!rl.ok) return rateLimited(rl.retryAfterMs!)

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }

  const bride = String(body.bride_name || "").trim().slice(0, 120)
  const groom = String(body.groom_name || "").trim().slice(0, 120)
  const name = String(body.name || "").trim().slice(0, 120) || [bride, groom].filter(Boolean).join(" & ")
  const phone = String(body.phone || "").trim().slice(0, 40)
  const message = String(body.message || "").trim().slice(0, 2000)
  const packageInterest = String(body.package_interest || "").trim().slice(0, 160) || null
  const quantity = Math.max(1, Math.min(999, Number(body.quantity) || 1))
  if (!name || !phone) {
    return NextResponse.json({ error: "Nama dan nomor WhatsApp wajib diisi." }, { status: 400 })
  }

  const { data: org } = await supabaseAdmin
    .from("organizations")
    .select("id, is_active, status, organization_sites (status)")
    .eq("slug", slug)
    .maybeSingle()

  const site = Array.isArray(org?.organization_sites) ? org?.organization_sites[0] : org?.organization_sites
  if (!org || !org.is_active || org.status === "suspended" || site?.status !== "published") {
    return NextResponse.json({ error: "Website tidak tersedia." }, { status: 404 })
  }

  const { error } = await supabaseAdmin.from("organization_leads").insert({
    organization_id: org.id,
    name,
    bride_name: bride || null,
    groom_name: groom || null,
    package_interest: packageInterest,
    phone,
    email: String(body.email || "").trim() || null,
    wedding_date: /^\d{4}-\d{2}-\d{2}$/.test(String(body.wedding_date || "")) ? String(body.wedding_date) : null,
    guest_count: Number(body.guest_count) > 0 ? Number(body.guest_count) : null,
    quantity,
    message: message || null,
    source: "website",
  })

  if (error) return NextResponse.json({ error: "Gagal mengirim pesan." }, { status: 500 })

  await notifyOrganization({
    organizationId: org.id,
    type: "lead",
    title: "Lead baru dari website",
    body: `${name}${packageInterest ? ` · ${packageInterest}` : ""}${phone ? ` · ${phone}` : ""}`,
    href: "/organizer/app/leads",
    metadata: { phone, package_interest: packageInterest },
  })

  return NextResponse.json({ success: true })
}
