import type { NextResponse } from "next/server"

/** Remembers an unclaimed order token so the claim page can resume after a reload. */
export const ORDER_CLAIM_COOKIE = "order_claim"
/** Non-HttpOnly flag so the (ISR) website can show a resume banner without going dynamic. */
export const ORDER_CLAIM_HINT_COOKIE = "order_claim_hint"
export const ORDER_CLAIM_TTL_SECONDS = 24 * 60 * 60

export function setOrderClaimCookie(res: NextResponse, token: string): void {
  res.cookies.set({
    name: ORDER_CLAIM_COOKIE,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ORDER_CLAIM_TTL_SECONDS,
  })
  res.cookies.set({
    name: ORDER_CLAIM_HINT_COOKIE,
    value: "1",
    httpOnly: false,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ORDER_CLAIM_TTL_SECONDS,
  })
}

export function clearOrderClaimCookie(res: NextResponse): void {
  for (const name of [ORDER_CLAIM_COOKIE, ORDER_CLAIM_HINT_COOKIE]) {
    res.cookies.set({
      name,
      value: "",
      httpOnly: name === ORDER_CLAIM_COOKIE,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 0,
    })
  }
}
