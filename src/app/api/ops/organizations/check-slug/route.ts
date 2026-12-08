import { NextResponse } from "next/server"
import { requireOpsEmployee } from "@/lib/ops-auth"
import { checkOrganizationSlug } from "@/lib/orgSlugCheck"

export const dynamic = "force-dynamic"

// GET /api/ops/organizations/check-slug?slug=ever-after&exclude=<orgId>
export async function GET(req: Request) {
  const guard = await requireOpsEmployee(req, { allowedRoles: ["admin", "sales"] })
  if (!guard.ok) return guard.res

  const url = new URL(req.url)
  const slug = url.searchParams.get("slug") || ""
  const exclude = url.searchParams.get("exclude") || undefined

  const result = await checkOrganizationSlug(slug, exclude)
  return NextResponse.json(result)
}
