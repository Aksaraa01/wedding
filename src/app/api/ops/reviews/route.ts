import { NextResponse } from "next/server"
import { requireOpsEmployee } from "@/lib/ops-auth"
import { decideReview } from "@/lib/organizerReviews"

export const dynamic = "force-dynamic"

export async function POST(req: Request) {
  const guard = await requireOpsEmployee(req, { allowedRoles: ["admin", "sales", "finance"] })
  if (!guard.ok) return guard.res

  let body: { id?: string; action?: string; note?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 })
  }

  const id = String(body.id || "")
  const action = body.action === "approve" ? "approve" : body.action === "reject" ? "reject" : null
  if (!id || !action) return NextResponse.json({ error: "Aksi tinjauan tidak valid." }, { status: 400 })

  const result = await decideReview({
    reviewId: id,
    action,
    note: body.note,
    employeeId: guard.employee.id,
  })
  if (result.error) return NextResponse.json({ error: result.error }, { status: 400 })
  return NextResponse.json({ success: true })
}
