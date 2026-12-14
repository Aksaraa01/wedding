import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"

export async function GET() {
  const start = Date.now()
  let db = "ok"
  try {
    const { error } = await supabaseAdmin.from("wedding_profiles").select("id").limit(1).single()
    if (error && error.code !== "PGRST116") db = error.message
  } catch (e) { db = String(e) }
  // Which origin answered. "standby" only ever comes from the Fly machine
  // (Fly injects FLY_APP_NAME), so `failover.mjs` can prove a DNS flip landed
  // instead of guessing from latency. Additive field; nothing consumes it yet.
  const origin = process.env.FLY_APP_NAME ? "standby" : "biznet"
  return NextResponse.json({ status: "ok", origin, db, uptime: process.uptime(), latencyMs: Date.now() - start })
}
