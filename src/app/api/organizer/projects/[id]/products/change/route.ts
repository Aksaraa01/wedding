import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { canEditProjects, requireWoProject } from "@/lib/woAuth"
import { createOrder } from "@/lib/commerce"
import { requestPackageReview } from "@/lib/packageReview"

export const dynamic = "force-dynamic"

const INVITATION = new Set(["essential", "signature", "prestige", "elite"])

/** Change the standalone Aksaraa product without touching the organizer price. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const guard = await requireWoProject(req, id)
  if (!guard.ok) return guard.res
  if (!canEditProjects(guard.member.role)) {
    return NextResponse.json({ error: "Peran Anda hanya dapat melihat." }, { status: 403 })
  }

  let body: { code?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }
  const code = String(body.code || "").trim()
  if (!INVITATION.has(code) && !code.startsWith("dgb_")) {
    return NextResponse.json({ error: "Pilih produk undangan atau buku tamu." }, { status: 400 })
  }

  const [{ data: profile }, { data: paid }] = await Promise.all([
    supabaseAdmin
      .from("wedding_profiles")
      .select("package_type")
      .eq("id", id)
      .eq("organization_id", guard.member.organization_id)
      .maybeSingle(),
    supabaseAdmin
      .from("organizer_orders")
      .select("id, package_code")
      .eq("wedding_profile_id", id)
      .eq("organization_id", guard.member.organization_id)
      .eq("status", "paid"),
  ])

  const current = profile?.package_type || null
  const paidStandalone = (paid || []).find(
    (o) => INVITATION.has(String(o.package_code)) || String(o.package_code).startsWith("dgb_"),
  )

  if (paidStandalone) {
    if (String(paidStandalone.package_code) === code) {
      return NextResponse.json({ error: "Produk ini sudah lunas dan aktif." }, { status: 400 })
    }
    await requestPackageReview({
      organizationId: guard.member.organization_id,
      profileId: id,
      kind: "package",
      currentPackageType: current,
      requestedPackageType: code,
      memberId: guard.member.id,
    })
    return NextResponse.json({ review: true })
  }

  const result = await createOrder({
    organizationId: guard.member.organization_id,
    profileId: id,
    code,
    memberId: guard.member.id,
    note: "Ganti produk dari detail proyek",
  })
  if (result.error) return NextResponse.json({ error: result.error }, { status: 400 })
  return NextResponse.json({ review: false, order: result.order })
}
