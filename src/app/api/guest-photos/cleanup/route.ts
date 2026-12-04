import { NextResponse } from "next/server"

// Legacy guest-photo cleanup endpoint — permanently disabled.
//
// Guest photos may only be deleted by an explicit ops action through the
// Clearance console (`/api/ops/clearance/execute` -> `executeClearance`), which
// records a `clearance_actions` row, sets `photos_cleared_at`, and is auditable.
//
// Why this is a hard 410: a prod crontab used to POST here with a cleanup token
// every night. The endpoint deleted every eligible galeri profile's photos with
// no ops action and no marker, which silently wiped `rafi-novi`'s gallery on
// 2026-11-30 (7 days after its event window). Keeping the route as a 410 makes a
// stray cron/token a no-op instead of a data-loss event.
export async function POST() {
  return NextResponse.json(
    {
      error:
        "Cleanup otomatis sudah dinonaktifkan. Foto tamu hanya boleh dihapus lewat Ops > Clearance.",
      code: "CLEANUP_DISABLED",
    },
    { status: 410 }
  )
}

export async function GET() {
  return POST()
}
