import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "crypto"
import { promisify } from "util"

const scrypt = promisify(scryptCallback)

/**
 * Server-only. WO staff passwords are hashed with Node's built-in scrypt so the
 * platform needs no new dependency and no external auth provider.
 *
 * Format: scrypt$<salt-hex>$<key-hex>
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex")
  const key = (await scrypt(password, salt, 64)) as Buffer
  return `scrypt$${salt}$${key.toString("hex")}`
}

export async function verifyPassword(password: string, stored: string | null | undefined): Promise<boolean> {
  if (!stored) return false
  const [alg, salt, expectedHex] = stored.split("$")
  if (alg !== "scrypt" || !salt || !expectedHex) return false
  try {
    const key = (await scrypt(password, salt, 64)) as Buffer
    const expected = Buffer.from(expectedHex, "hex")
    if (key.length !== expected.length) return false
    return timingSafeEqual(key, expected)
  } catch {
    return false
  }
}

export function passwordError(password: string): string | null {
  if (!password || password.length < 8) return "Password minimal 8 karakter."
  if (password.length > 200) return "Password terlalu panjang."
  return null
}

/** Invite links carry the raw token; the database only ever stores its hash. */
export function hashInviteToken(token: string): string {
  return createHash("sha256").update(token).digest("hex")
}

export function createInviteToken(): string {
  return randomBytes(32).toString("base64url")
}
