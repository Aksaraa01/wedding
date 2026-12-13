-- Order items are removed softly so the client still has a trace and any linked
-- project keeps its history.
ALTER TABLE public.client_order_items
  ADD COLUMN IF NOT EXISTS deleted_at timestamptz;

CREATE INDEX IF NOT EXISTS client_order_items_live_idx
  ON public.client_order_items (order_id)
  WHERE deleted_at IS NULL;
