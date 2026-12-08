import { NextResponse } from "next/server"
import { COUPLE_COOKIE, clearSessionCookie } from "@/lib/sessionToken"

export async function POST() {
  const res = NextResponse.json({ success: true })
  clearSessionCookie(res, COUPLE_COOKIE)
  return res
}
