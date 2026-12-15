import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { formatEndDate, getEndDate } from "@/lib/selfieOverlay"

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params

    const { data: profile, error: profileErr } = await supabaseAdmin
      .from("wedding_profiles")
      .select("id, bride_name, groom_name, bride_full_name, groom_full_name, display_name, scanner_pin, sessions, estimated_wedding_date, cover_photos, couple_illustration_url, selected_template_id")
      .ilike("slug", slug)
      .single()

    if (profileErr || !profile) {
      return NextResponse.json({ error: "Acara tidak ditemukan" }, { status: 404 })
    }

    const [{ count: guestCount }, templateRes] = await Promise.all([
      supabaseAdmin
        .from("guests")
        .select("id", { count: "exact", head: true })
        .eq("wedding_profile_id", profile.id),
      (profile as any).selected_template_id
        ? supabaseAdmin.from("web_templates").select("source_type").eq("id", (profile as any).selected_template_id).maybeSingle()
        : Promise.resolve({ data: null as any }),
    ])
    const acaraSupported = templateRes?.data?.source_type === "inhouse"

    return NextResponse.json({
      wedding_profile_id: profile.id,
      bride_name: profile.bride_name,
      groom_name: profile.groom_name,
      bride_full_name: (profile as any).bride_full_name || null,
      groom_full_name: (profile as any).groom_full_name || null,
      display_name: profile.display_name,
      guest_count: guestCount || 0,
      has_pin: !!profile.scanner_pin,
      end_date: formatEndDate(getEndDate(profile)),
      cover_photo: (() => {
        const covers = Array.isArray((profile as any).cover_photos) ? (profile as any).cover_photos : []
        const first = covers.find((c: unknown) => typeof c === "string" && (c as string).trim()) as string | undefined
        return (first as string) || (profile as any).couple_illustration_url || null
      })(),
      sessions: Array.isArray((profile as any).sessions) ? (profile as any).sessions : [],
      acara_supported: acaraSupported,
    })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
