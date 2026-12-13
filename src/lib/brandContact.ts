import { AKSARAA_WA_NUMBER } from "@/lib/contact"

type Contactable = { brand?: { name?: string | null; whatsapp?: string | null } | null }

/**
 * Guest-facing contact: the organizer's own WhatsApp when the invitation is
 * white-labelled, Aksaraa only as the platform fallback.
 */
export function brandWhatsapp(profile: Contactable): string {
  const digits = String(profile?.brand?.whatsapp || "").replace(/\D/g, "")
  return digits.length >= 8 ? digits : AKSARAA_WA_NUMBER
}
