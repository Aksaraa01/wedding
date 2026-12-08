import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { canEditProjects, requireWoProject } from "@/lib/woAuth"
import { claimExpiry, createClaimToken, hashClaimToken } from "@/lib/claimToken"

export const dynamic = "force-dynamic"

// POST /api/organizer/projects/[id]/claim — issue a fresh one-time claim link.
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const guard = await requireWoProject(req, id)
  if (!guard.ok) return guard.res
  if (!canEditProjects(guard.member.role)) {
    return NextResponse.json({ error: "Peran Anda hanya dapat melihat." }, { status: 403 })
  }

  const { data: profile } = await supabaseAdmin
    .from("wedding_profiles")
    .select("id, claimed_at")
    .eq("id", id)
    .eq("organization_id", guard.member.organization_id)
    .maybeSingle()

  if (!profile) return NextResponse.json({ error: "Proyek tidak ditemukan." }, { status: 404 })
  if (profile.claimed_at) {
    return NextResponse.json(
      { error: "Proyek sudah diklaim. Klien masuk memakai PIN yang tampil di detail proyek." },
      { status: 409 },
    )
  }

  const token = createClaimToken()
  const expiresAt = claimExpiry(7)
  const { error } = await supabaseAdmin
    .from("wedding_profiles")
    .update({
      claim_token_hash: hashClaimToken(token),
      claim_expires_at: expiresAt,
      claim_sent_at: new Date().toISOString(),
    })
    .eq("id", id)

  if (error) return NextResponse.json({ error: "Gagal membuat tautan klaim." }, { status: 500 })

  return NextResponse.json({
    claim: {
      token,
      path: `/claim/${token}`,
      expires_at: expiresAt,
    },
  })
}
