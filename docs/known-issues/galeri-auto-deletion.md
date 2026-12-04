# Galeri Tamu — no automatic photo clearance (incident 2026-11-30)

**Status: FIXED** — the prod crontab that called the legacy cleanup endpoint was
removed on 2026-12-04, and the endpoint now returns `410 CLEANUP_DISABLED`.
Photos may only be deleted by an explicit ops action in **Ops → Clearance**.

## Symptom

Couple `rafi-novi` (prod profile `6a7ad151-c3b4-43e8-8429-0b58b4d0736b`) had
guest-gallery photos during/after its event window, then the gallery was empty.
The dashboard showed no photos and no "masa aktif berakhir" state.

## Root cause

A prod crontab (user `askaraa`, outside the repo) ran every night at 23:59 WIB:

```cron
59 23 * * * curl -fsS -X POST -H "x-cleanup-token: …" \
  http://127.0.0.1:3002/api/guest-photos/cleanup >/dev/null 2>&1
```

`/api/guest-photos/cleanup` deleted every photo (DB rows + originals + thumbs)
for profiles whose `gallery_end_at`/last event date was older than
`galeri_photo_retention_days` (7 days, `app_settings`). For `rafi-novi`:

- `gallery_end_at` = 2026-11-23 15:56Z
- deletion date = 2026-11-30
- cron fired at 23:59 WIB on 2026-11-30 → `guest_photos` = 0.

The legacy endpoint did **not** set `photos_cleared_at` and did **not** create a
`clearance_actions` row, so neither the couple nor Ops could see that a
clearance had happened. That is why the Clearance console looked untouched.

## Fix

1. Removed the prod crontab entry (backup: `/tmp/crontab.askaraa.bak` on the
   VPS at the time of removal).
2. `/api/guest-photos/cleanup` is now a hard `410 CLEANUP_DISABLED`; a stray
   cron/token can no longer delete anything.
3. Deletion is only through `POST /api/ops/clearance/execute` →
   `executeClearance()`, which:
   - requires an authenticated ops employee,
   - records a `clearance_actions` row (`status`, `steps`, `executed_by`),
   - removes originals + thumbs and the `guest_photos` rows,
   - sets `wedding_profiles.photos_cleared_at` so the UI shows the end state.

## Rule

**No automatic clearance.** Do not schedule `/api/guest-photos/cleanup` (or a
new deletion job) and do not call the Clearance executor from a cron. A photo
deletion must always be an explicit action by an ops employee in the Clearance
console, and it must leave the `clearance_actions` audit trail.

## Data loss note

The deleted `rafi-novi` photos cannot be restored from the app: the endpoint
removed the DB rows and the storage originals/thumbs. Recovery would require a
Supabase backup/PITR restore of the whole project and is not guaranteed for
storage objects.

## Verification

- `curl -i -X POST http://127.0.0.1:3002/api/guest-photos/cleanup` returns
  `410` with `CLEANUP_DISABLED` (no token needed to prove the guard).
- `clearance_actions` shows rows only after an ops execute.
- A couple's gallery stays populated until Ops executes Clearance.
