import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { requireWoMember } from "@/lib/woAuth"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const guard = await requireWoMember(req)
  if (!guard.ok) return guard.res
  const orgId = guard.member.organization_id

  const [projects, leads, packages] = await Promise.all([
    supabaseAdmin
      .from("wedding_profiles")
      .select("id", { count: "exact", head: true })
      .eq("organization_id", orgId)
      .eq("wo_archived", false),
    supabaseAdmin
      .from("organization_leads")
      .select("id", { count: "exact", head: true })
      .eq("organization_id", orgId)
      .eq("status", "new"),
    supabaseAdmin
      .from("wo_packages")
      .select("id", { count: "exact", head: true })
      .eq("organization_id", orgId)
      .eq("is_active", true),
  ])

  return NextResponse.json({
    member: {
      id: guard.member.id,
      name: guard.member.name,
      email: guard.member.email,
      role: guard.member.role,
    },
    organization: guard.member.organization,
    counts: {
      active_projects: projects.count || 0,
      new_leads: leads.count || 0,
      active_packages: packages.count || 0,
    },
  })
}
