/** Human-readable references derived from a row id, stable for its lifetime. */
export function orderNumber(order: { id: string }): string {
  return `#${String(order.id).replace(/-/g, "").slice(0, 8).toUpperCase()}`
}

export function projectNumber(project: { id: string }): string {
  return `PRJ-${String(project.id).replace(/-/g, "").slice(0, 8).toUpperCase()}`
}
