export type PackageProductSource = {
  wo_packages?:
    | { entitlement_package_code?: string | null; included_package_codes?: unknown }
    | { entitlement_package_code?: string | null; included_package_codes?: unknown }[]
    | null
}

/**
 * The Aksaraa product carried by an organizer package. A wedding profile is
 * created per product package, so this is also the profile's `package_type`.
 */
export function packageProductCode(row: PackageProductSource | null | undefined): string | null {
  if (!row) return null
  const linked = Array.isArray(row.wo_packages) ? row.wo_packages[0] : row.wo_packages
  if (!linked) return null
  if (linked.entitlement_package_code) return String(linked.entitlement_package_code)
  const list = Array.isArray(linked.included_package_codes) ? linked.included_package_codes : []
  return typeof list[0] === "string" ? list[0] : null
}
