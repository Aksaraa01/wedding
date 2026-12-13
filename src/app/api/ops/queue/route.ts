import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { orderNumber, projectNumber } from "@/lib/referenceNumbers"
import { requireOpsEmployee } from "@/lib/ops-auth"
import { resolveDerivedStatus } from "@/lib/opsStatus"

export async function GET(req: Request) {
  const auth = await requireOpsEmployee(req)
  if (!auth.ok) return auth.res
  try {
    const { data, error } = await supabaseAdmin
      .from("ops_queue")
      .select(`
        id,
        status,
        sla_started_at,
        sla_ended_at,
        assigned_to,
        created_at,
        profile_package_id,
        profile_packages!left (
          id,
          package_name,
          wo_packages (name, entitlement_package_code)
        ),
        wedding_profiles!inner (
          id,
          bride_name,
          groom_name,
          event_type,
          bride_full_name,
          groom_full_name,
          slug,
          whatsapp_number,
          estimated_wedding_date,
          sessions,
          estimated_guest_count,
          package_type,
          total_project_cost,
          payment_status,
          organization_id,
          organizations (id, name, slug, plan_code, status, vertical, primary_color),
          express_service,
          wa_blast_tier,
          galeri_addon,
          galeri_tier,
          galeri_price,
          created_at,
          users!left (
            created_at
          )
        ),
        employees!left (
          id,
          name
        )
      `)
      .order("created_at", { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    const rawQueue = (data || []).map((item: any) => {
      const wp = Array.isArray(item.wedding_profiles)
        ? item.wedding_profiles[0]
        : item.wedding_profiles
      const emp = Array.isArray(item.employees)
        ? item.employees[0]
        : item.employees
      const user = Array.isArray(wp?.users) ? wp.users[0] : wp?.users
      const org = Array.isArray(wp?.organizations) ? wp.organizations[0] : wp?.organizations
      const linkedPackage = Array.isArray(item.profile_packages) ? item.profile_packages[0] : item.profile_packages
      const linkedWp = Array.isArray(linkedPackage?.wo_packages)
        ? linkedPackage.wo_packages[0]
        : linkedPackage?.wo_packages
      return {
        id: item.id,
        status: item.status,
        profile_package_id: item.profile_package_id || null,
        package: linkedPackage
          ? {
              id: linkedPackage.id,
              name: linkedPackage.package_name,
              product: linkedWp?.entitlement_package_code || null,
            }
          : null,
        sla_started_at: item.sla_started_at,
        sla_ended_at: item.sla_ended_at || null,
        assigned_to: item.assigned_to,
        assigned_name: emp?.name || null,
        created_at: item.created_at,
        registration_date: user?.created_at || wp?.created_at || item.created_at || null,
        organization: org
          ? {
              id: org.id,
              name: org.name,
              slug: org.slug,
              plan_code: org.plan_code || null,
              status: org.status || null,
              vertical: org.vertical || null,
              primary_color: org.primary_color || null,
            }
          : null,
        wedding_profile: {
          id: wp.id,
          bride_name: wp.bride_name,
          groom_name: wp.groom_name,
          event_type: wp.event_type || "wedding",
          subject_gender: wp.subject_gender || null,
          slug: wp.slug,
          whatsapp_number: wp.whatsapp_number,
          estimated_wedding_date: wp.estimated_wedding_date,
          sessions: wp.sessions,
          estimated_guest_count: wp.estimated_guest_count,
          package_type: wp.package_type,
          total_project_cost: wp.total_project_cost,
          payment_status: wp.payment_status,
          express_service: wp.express_service,
          wa_blast_tier: wp.wa_blast_tier || 0,
          galeri_addon: wp.galeri_addon === true,
          galeri_tier: wp.galeri_tier || null,
          galeri_price: wp.galeri_price || 0,
        },
      }
    })

    // Client contact and references come from the order that created the project,
    // never from the organizer's own number.
    const profileIds = rawQueue.map((q: any) => q.wedding_profile.id)
    const orderByProfile = new Map<string, { id: string; phone: string | null }>()
    if (profileIds.length > 0) {
      const { data: links } = await supabaseAdmin
        .from("client_order_items")
        .select("wedding_profile_id, client_orders (id, phone)")
        .in("wedding_profile_id", profileIds)
      for (const link of links || []) {
        const order = Array.isArray(link.client_orders) ? link.client_orders[0] : link.client_orders
        if (link.wedding_profile_id && order && !orderByProfile.has(String(link.wedding_profile_id))) {
          orderByProfile.set(String(link.wedding_profile_id), {
            id: String(order.id),
            phone: (order as { phone?: string | null }).phone || null,
          })
        }
      }
    }

    const latestFeedbackByProfile: Record<string, string> = {}
    if (profileIds.length > 0) {
      const { data: fbRows } = await supabaseAdmin
        .from("feedback_submissions")
        .select("wedding_profile_id, status")
        .in("wedding_profile_id", profileIds)
        .order("created_at", { ascending: false })
      for (const row of fbRows || []) {
        if (!latestFeedbackByProfile[row.wedding_profile_id]) {
          latestFeedbackByProfile[row.wedding_profile_id] = row.status
        }
      }
    }

    const queue = rawQueue
      .map((item: any) => {
        const order = orderByProfile.get(String(item.wedding_profile.id)) || null
        return {
        ...item,
        project_number: projectNumber(item.wedding_profile),
        order_number: order ? orderNumber(order) : null,
        client_phone: order?.phone || item.wedding_profile.whatsapp_number || null,
        derived_status: resolveDerivedStatus({
          storedStatus: item.status,
          paymentStatus: item.wedding_profile.payment_status,
          latestFeedbackStatus: latestFeedbackByProfile[item.wedding_profile.id] || null,
        }),
        }
      })
      .sort((a: any, b: any) => {
        const ta = a.registration_date ? new Date(a.registration_date).getTime() : 0
        const tb = b.registration_date ? new Date(b.registration_date).getTime() : 0
        return tb - ta
      })

    const { data: allEmployees } = await supabaseAdmin
      .from("employees")
      .select("id, name")
      .eq("is_active", true)
      .order("name", { ascending: true })

    return NextResponse.json({ queue, employees: allEmployees || [] })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}