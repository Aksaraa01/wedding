import { RESERVED_SLUGS } from "@/lib/reservedSlugs"

/**
 * Organization slugs are path segments (`/o/{slug}`), not DNS labels (yet), but
 * keep them DNS-safe so a future custom-domain rollout does not need a rename.
 */
export function slugifyOrganization(name: string): string {
  return (name || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 63)
    .replace(/-+$/g, "")
}

const EXTRA_RESERVED = new Set([
  "organizer",
  "organizers",
  "portal",
  "wo",
  "o",
  "klien",
  "client",
  "paket",
  "package",
  "packages",
  "proyek",
  "project",
  "projects",
  "masuk",
  "daftar",
  "login",
  "accept",
])

export function isReservedOrganizationSlug(slug: string): boolean {
  const clean = (slug || "").trim().toLowerCase()
  return !clean || RESERVED_SLUGS.has(clean) || EXTRA_RESERVED.has(clean)
}

export function organizationSlugError(slug: string): string | null {
  const clean = (slug || "").trim()
  if (!clean) return "Alamat website wajib diisi."
  if (clean.length > 63) return "Alamat website maksimal 63 karakter."
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(clean)) {
    return "Alamat website hanya boleh huruf kecil, angka, dan tanda hubung."
  }
  if (isReservedOrganizationSlug(clean)) return "Alamat website ini dipakai sistem. Gunakan nama lain."
  return null
}
