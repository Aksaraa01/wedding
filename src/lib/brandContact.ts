import { AKSARAA_WA_NUMBER } from "@/lib/contact"

type Contactable = { brand?: { name?: string | null; whatsapp?: string | null } | null }

/**
 * Guest-facing contact: the organizer's own WhatsApp when the invitation is
 * white-labelled, Aksaraa only as the platform fallback.
 */
export function brandWhatsapp(profile: Contactable): string {
  let digits = String(profile?.brand?.whatsapp || "").replace(/\D/g, "")
  if (digits.startsWith("0")) digits = `62${digits.slice(1)}`
  else if (digits.startsWith("8")) digits = `62${digits}`
  return digits.length >= 9 ? digits : AKSARAA_WA_NUMBER
}
