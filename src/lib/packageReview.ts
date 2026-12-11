import { supabaseAdmin } from "@/lib/supabase"

export type PackageReviewKind = "package" | "gallery"

export type PackageReviewInput = {
  organizationId: string
  profileId: string
  kind: PackageReviewKind
  currentPackageType: string | null
  requestedPackageType: string | null
  currentGallery?: Record<string, unknown> | null
  requestedGallery?: Record<string, unknown> | null
  memberId?: string | null
}

/** One pending review per project and kind; a newer request replaces the ask. */
export async function requestPackageReview(input: PackageReviewInput): Promise<void> {
  const { data: queue } = await supabaseAdmin
    .from("ops_queue")
    .select("id")
    .eq("wedding_profile_id", input.profileId)
    .maybeSingle()

  const { data: existing } = await supabaseAdmin
    .from("package_review_requests")
    .select("id")
    .eq("wedding_profile_id", input.profileId)
    .eq("kind", input.kind)
    .eq("status", "pending")
    .maybeSingle()

  const row = {
    organization_id: input.organizationId,
    wedding_profile_id: input.profileId,
    ops_queue_id: queue?.id || null,
    kind: input.kind,
    current_package_type: input.currentPackageType,
    requested_package_type: input.requestedPackageType,
    current_gallery: input.currentGallery ?? null,
    requested_gallery: input.requestedGallery ?? null,
    status: "pending" as const,
    requested_by: input.memberId || null,
  }

  if (existing) {
    await supabaseAdmin.from("package_review_requests").update(row).eq("id", existing.id)
  } else {
    await supabaseAdmin.from("package_review_requests").insert(row)
  }
}

export async function getPendingReviews(profileId: string) {
  const { data } = await supabaseAdmin
    .from("package_review_requests")
    .select("id, kind, current_package_type, requested_package_type, current_gallery, requested_gallery, note, created_at")
    .eq("wedding_profile_id", profileId)
    .eq("status", "pending")
    .order("created_at", { ascending: false })
  return data || []
}
