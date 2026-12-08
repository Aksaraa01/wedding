import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { hashInviteToken } from "@/lib/woPassword"

export const dynamic = "force-dynamic"

// GET /api/organizer/invite/[token] — validate an invite before showing the
// accept form. Returns only the org name, email, and role.
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params
  if (!token) return NextResponse.json({ error: "Link undangan tidak valid." }, { status: 400 })

  const { data, error } = await supabaseAdmin
    .from("organization_invites")
    .select(
      "id, email, role, expires_at, accepted_at, organizations!inner (id, slug, name, status, is_active)",
    )
    .eq("token_hash", hashInviteToken(token))
    .maybeSingle()

  if (error) return NextResponse.json({ error: "Terjadi kesalahan." }, { status: 500 })

  const invite = data as unknown as
    | {
        id: string
        email: string
        role: string
        expires_at: string
        accepted_at: string | null
        organizations: { id: string; slug: string; name: string; status: string; is_active: boolean } | { id: string; slug: string; name: string; status: string; is_active: boolean }[]
      }
    | null

  if (!invite) return NextResponse.json({ error: "Link undangan tidak ditemukan." }, { status: 404 })
  if (invite.accepted_at) {
    return NextResponse.json({ error: "Link undangan sudah digunakan. Silakan login." }, { status: 410 })
  }
  if (new Date(invite.expires_at).getTime() < Date.now()) {
    return NextResponse.json({ error: "Link undangan sudah kedaluwarsa. Minta admin mengirim ulang." }, { status: 410 })
  }

  const org = Array.isArray(invite.organizations) ? invite.organizations[0] : invite.organizations
  if (!org || !org.is_active || org.status === "suspended") {
    return NextResponse.json({ error: "Organizer sedang tidak aktif." }, { status: 403 })
  }

  return NextResponse.json({
    invite: {
      email: invite.email,
      role: invite.role,
      expires_at: invite.expires_at,
      organization: { slug: org.slug, name: org.name },
    },
  })
}
