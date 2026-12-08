import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { requireProfileAccess } from "@/lib/requireProfileAccess"

export const dynamic = "force-dynamic"

// Lightweight profile context for the couple-facing profile menu.
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const auth = await requireProfileAccess(req, id)
  if (auth) return auth

  const { data: profile } = await supabaseAdmin
    .from("wedding_profiles")
    .select("organization_id")
    .eq("id", id)
    .maybeSingle()

  if (!profile) return NextResponse.json({ error: "Profil tidak ditemukan" }, { status: 404 })

  let orgSlug: string | null = null
  if (profile.organization_id) {
    const { data: org } = await supabaseAdmin
      .from("organizations")
      .select("slug")
      .eq("id", profile.organization_id)
      .maybeSingle()
    orgSlug = org?.slug || null
  }

  return NextResponse.json({ profile_id: id, org_slug: orgSlug })
}
