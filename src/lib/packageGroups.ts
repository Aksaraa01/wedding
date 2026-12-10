/** Client-safe grouping for package lists. Ungrouped packages come first. */

export type GroupablePackage = { group_name?: string | null }

export type PackageGroup<T> = { name: string | null; items: T[] }

export function groupPackages<T extends GroupablePackage>(packages: T[]): PackageGroup<T>[] {
  const groups = new Map<string, T[]>()
  for (const item of packages) {
    const key = String(item.group_name || "").trim()
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)!.push(item)
  }
  const ungrouped = groups.get("")
  const named = [...groups.entries()].filter(([key]) => key !== "")
  return [
    ...(ungrouped ? [{ name: null, items: ungrouped }] : []),
    ...named.map(([name, items]) => ({ name, items })),
  ]
}
