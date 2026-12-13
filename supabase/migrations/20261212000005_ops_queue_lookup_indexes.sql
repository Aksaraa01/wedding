-- Query indexes for the per-package ops queue and organizer order lookups.

CREATE INDEX IF NOT EXISTS ops_queue_created_at_idx
  ON public.ops_queue (created_at DESC);
CREATE INDEX IF NOT EXISTS organizer_orders_org_status_idx
  ON public.organizer_orders (organization_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS organizer_orders_profile_status_idx
  ON public.organizer_orders (wedding_profile_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS organizer_reviews_order_idx
  ON public.organizer_reviews (order_id, status);
