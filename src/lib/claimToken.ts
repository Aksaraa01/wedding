import { createHash, randomBytes } from "crypto"

/** One-time claim links store only the hash; the raw token lives in the URL. */
export function createClaimToken(): string {
  return randomBytes(32).toString("base64url")
}

export function hashClaimToken(token: string): string {
  return createHash("sha256").update(String(token)).digest("hex")
}

export function claimExpiry(days = 7): string {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString()
}

export function pinError(pin: string): string | null {
  if (!/^\d{6}$/.test(pin)) return "PIN harus 6 digit angka."
  return null
}
