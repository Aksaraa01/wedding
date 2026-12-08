import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { requireProfileAccess } from "@/lib/requireProfileAccess"
import {
  describeUserAgent,
  revokeAllDevices,
  revokeGuestDevices,
} from "@/lib/guestDevice"

// Couple dashboard side of "Kunci Perangkat": device counts, per-guest reset and
// the reversible "Tutup semua akses" emergency stop.

type DeviceRow = {
  id: string
  guest_id: string | null
  user_agent: string | null
  created_at: string
  last_seen_at: string
}

async function loadState(id: string) {
  const [{ data: profile }, { data: rows }] = await Promise.all([
    supabaseAdmin
      .from("wedding_profiles")
      .select("device_limit, device_access_closed_at")
      .eq("id", id)
      .maybeSingle(),
    supabaseAdmin
      .from("guest_devices")
      .select("id, guest_id, user_agent, created_at, last_seen_at")
      .eq("wedding_profile_id", id)
      .order("created_at", { ascending: true }),
  ])

  const devices = ((rows || []) as DeviceRow[]).map((row) => {
    // The couple only needs to tell devices apart when the UA is meaningful
    // (iPhone · Safari). With nothing useful, label stays null and the sheet
    // shows just the open date.
    return {
      id: row.id,
      guest_id: row.guest_id,
      label: describeUserAgent(row.user_agent) || null,
      created_at: row.created_at,
      last_seen_at: row.last_seen_at,
    }
  })

  return {
    device_limit: Number(profile?.device_limit || 0),
    closed_at: profile?.device_access_closed_at || null,
    total_devices: devices.length,
    devices,
  }
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const auth = await requireProfileAccess(req, id)
    if (auth) return auth
    return NextResponse.json(await loadState(id))
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const auth = await requireProfileAccess(req, id)
    if (auth) return auth
    const body = await req.json().catch(() => ({}))
    const action = typeof body.action === "string" ? body.action : ""

    if (action === "reset_guest") {
      const guestId = typeof body.guest_id === "string" ? body.guest_id : ""
      if (!guestId) {
        return NextResponse.json({ error: "guest_id wajib diisi" }, { status: 400 })
      }
      // Same profile guard as every other guest write: never touch another
      // couple's row, even with a valid session for this profile.
      const { data: guest } = await supabaseAdmin
        .from("guests")
        .select("id")
        .eq("id", guestId)
        .eq("wedding_profile_id", id)
        .maybeSingle()
      if (!guest) {
        return NextResponse.json({ error: "Tamu tidak ditemukan" }, { status: 404 })
      }
      await revokeGuestDevices(id, guestId)
      return NextResponse.json({ success: true, ...(await loadState(id)) })
    }

    if (action === "reset_all") {
      await revokeAllDevices(id)
      return NextResponse.json({ success: true, ...(await loadState(id)) })
    }

    if (action === "close_all") {
      // Hard lockdown: block every guest link AND drop the slots so reopening
      // starts from a clean slate.
      const { error } = await supabaseAdmin
        .from("wedding_profiles")
        .update({ device_access_closed_at: new Date().toISOString() })
        .eq("id", id)
      if (error) return NextResponse.json({ error: error.message }, { status: 500 })
      await revokeAllDevices(id)
      return NextResponse.json({ success: true, ...(await loadState(id)) })
    }

    if (action === "reopen_all") {
      const { error } = await supabaseAdmin
        .from("wedding_profiles")
        .update({ device_access_closed_at: null })
        .eq("id", id)
      if (error) return NextResponse.json({ error: error.message }, { status: 500 })
      return NextResponse.json({ success: true, ...(await loadState(id)) })
    }

    return NextResponse.json({ error: "Aksi tidak dikenal" }, { status: 400 })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
