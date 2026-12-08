import { NextResponse } from "next/server"
import { WO_COOKIE, clearSessionCookie } from "@/lib/sessionToken"

export async function POST() {
  const res = NextResponse.json({ success: true })
  clearSessionCookie(res, WO_COOKIE)
  return res
}
