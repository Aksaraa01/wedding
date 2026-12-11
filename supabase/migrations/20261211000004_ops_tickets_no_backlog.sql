-- Internal tickets start in Todo: Backlog is removed from the board.
-- Existing backlog rows move to Todo (nothing is dropped), the column default
-- becomes todo, and the status check no longer accepts backlog.

-- Drop whatever the status check is called (the original was inline, so the
-- name is generated) before rewriting it.
DO $$
DECLARE
  constraint_name text;
BEGIN
  FOR constraint_name IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.ops_tickets'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) ILIKE '%backlog%'
  LOOP
    EXECUTE format('ALTER TABLE public.ops_tickets DROP CONSTRAINT %I', constraint_name);
  END LOOP;
END $$;

ALTER TABLE public.ops_tickets DROP CONSTRAINT IF EXISTS ops_tickets_status_check;

UPDATE public.ops_tickets SET status = 'todo' WHERE status = 'backlog';

ALTER TABLE public.ops_tickets ALTER COLUMN status SET DEFAULT 'todo';

ALTER TABLE public.ops_tickets
  ADD CONSTRAINT ops_tickets_status_check
  CHECK (status IN ('todo', 'in_progress', 'review', 'done', 'cancelled'));
