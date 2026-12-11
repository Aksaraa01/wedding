import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { requireOpsEmployee } from "@/lib/ops-auth"
import { markOrderPaid } from "@/lib/commerce"
import { notifyOrganization } from "@/lib/organizerNotifications"
import { notifyClient } from "@/lib/clientNotifications"

export const dynamic = "force-dynamic"

/** Ops is the only side allowed to settle the organizer's Aksaraa order. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireOpsEmployee(req, { allowedRoles: ["admin", "sales"] })
  if (!auth.ok) return auth.res

  const { id } = await params
  let body: { order_id?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }
  const orderId = String(body.order_id || "")
  if (!orderId) return NextResponse.json({ error: "Order wajib diisi." }, { status: 400 })

  const { data: queue } = await supabaseAdmin
    .from("ops_queue")
    .select("id, status, wedding_profiles!inner (id, organization_id, bride_name, groom_name)")
    .eq("id", id)
    .maybeSingle()
  if (!queue) return NextResponse.json({ error: "Antrian tidak ditemukan." }, { status: 404 })
  const wp = Array.isArray(queue.wedding_profiles) ? queue.wedding_profiles[0] : queue.wedding_profiles
  const organizationId = wp?.organization_id as string | null
  if (!organizationId) return NextResponse.json({ error: "Proyek ini bukan milik organizer." }, { status: 400 })

  const result = await markOrderPaid({
    organizationId,
    orderId,
    memberId: auth.employee.id,
  })
  if (result.error) return NextResponse.json({ error: result.error }, { status: 400 })

  if (queue.status === "belum_bayar" || queue.status === "dibatalkan") {
    await supabaseAdmin.from("ops_queue").update({ status: "sudah_bayar" }).eq("id", queue.id)
    await supabaseAdmin.from("ops_queue_status_log").insert({
      ops_queue_id: queue.id,
      kind: "payment",
      previous_status: queue.status,
      new_status: "sudah_bayar",
      details: "Order Aksaraa ditandai lunas oleh ops",
      changed_by_employee_id: auth.employee.id,
    })
  }

  const couple = [wp?.bride_name, wp?.groom_name].filter(Boolean).join(" & ")
  await notifyOrganization({
    organizationId,
    type: "product_paid",
    title: "Produk Aksaraa ditandai lunas",
    body: `${couple || "Proyek"} · pembayaran ke Aksaraa sudah lunas.`,
    href: `/organizer/app/projects/${wp?.id}`,
  })
  await notifyClient({
    organizationId,
    profileId: String(wp?.id),
    type: "product_paid",
    title: "Undangan Anda sudah aktif",
    body: "Pembayaran produk Aksaraa sudah lunas. Undangan siap dilengkapi.",
    href: "#invitation",
  })

  return NextResponse.json({ success: true })
}
