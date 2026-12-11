-- Internal ops tickets: the "Feedback Internal" kanban.
--
-- Deliberately separate from feedback_submissions (the couple-facing revision
-- rounds): nothing in ops_tickets is ever read by the couple dashboard, it does
-- not consume the package revision limit, and it does not move the antrian
-- pipeline. These are Jira-style internal tickets with a creator + assignee.

CREATE TABLE IF NOT EXISTS public.ops_tickets (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  -- Human code shown on the board (OPS-1, OPS-2, ...). Identity so it never
  -- repeats after deletions.
  number bigint GENERATED ALWAYS AS IDENTITY,
  title text NOT NULL,
  description text,
  status text NOT NULL DEFAULT 'backlog'
    CHECK (status IN ('backlog', 'todo', 'in_progress', 'review', 'done', 'cancelled')),
  priority text NOT NULL DEFAULT 'normal'
    CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  category text NOT NULL DEFAULT 'other'
    CHECK (category IN ('bug', 'design', 'content', 'data', 'feature', 'admin', 'other')),
  -- Always the ops employee who opened the ticket (server session, never body).
  created_by uuid NOT NULL,
  assigned_to uuid,
  -- Optional couple context (ticket opened from the antrian detail page).
  wedding_profile_id uuid,
  due_date date,
  closed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ops_tickets_pkey PRIMARY KEY (id),
  CONSTRAINT ops_tickets_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.employees(id),
  CONSTRAINT ops_tickets_assigned_to_fkey FOREIGN KEY (assigned_to) REFERENCES public.employees(id) ON DELETE SET NULL,
  CONSTRAINT ops_tickets_profile_fkey FOREIGN KEY (wedding_profile_id) REFERENCES public.wedding_profiles(id) ON DELETE SET NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_ops_tickets_number ON public.ops_tickets (number);
CREATE INDEX IF NOT EXISTS idx_ops_tickets_status ON public.ops_tickets (status);
CREATE INDEX IF NOT EXISTS idx_ops_tickets_assigned ON public.ops_tickets (assigned_to);
CREATE INDEX IF NOT EXISTS idx_ops_tickets_created_by ON public.ops_tickets (created_by);
CREATE INDEX IF NOT EXISTS idx_ops_tickets_profile ON public.ops_tickets (wedding_profile_id);
CREATE INDEX IF NOT EXISTS idx_ops_tickets_updated ON public.ops_tickets (updated_at DESC);

CREATE TABLE IF NOT EXISTS public.ops_ticket_comments (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  ticket_id uuid NOT NULL,
  author_id uuid NOT NULL,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ops_ticket_comments_pkey PRIMARY KEY (id),
  CONSTRAINT ops_ticket_comments_ticket_fkey FOREIGN KEY (ticket_id) REFERENCES public.ops_tickets(id) ON DELETE CASCADE,
  CONSTRAINT ops_ticket_comments_author_fkey FOREIGN KEY (author_id) REFERENCES public.employees(id)
);

CREATE INDEX IF NOT EXISTS idx_ops_ticket_comments_ticket
  ON public.ops_ticket_comments (ticket_id, created_at);

CREATE TABLE IF NOT EXISTS public.ops_ticket_attachments (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  ticket_id uuid NOT NULL,
  -- Attachments can hang off the ticket itself or off one comment.
  comment_id uuid,
  uploaded_by uuid NOT NULL,
  url text NOT NULL,
  name text NOT NULL DEFAULT 'Lampiran',
  mime text NOT NULL DEFAULT '',
  size integer NOT NULL DEFAULT 0,
  kind text NOT NULL DEFAULT 'document' CHECK (kind IN ('image', 'document')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ops_ticket_attachments_pkey PRIMARY KEY (id),
  CONSTRAINT ops_ticket_attachments_ticket_fkey FOREIGN KEY (ticket_id) REFERENCES public.ops_tickets(id) ON DELETE CASCADE,
  CONSTRAINT ops_ticket_attachments_comment_fkey FOREIGN KEY (comment_id) REFERENCES public.ops_ticket_comments(id) ON DELETE CASCADE,
  CONSTRAINT ops_ticket_attachments_uploader_fkey FOREIGN KEY (uploaded_by) REFERENCES public.employees(id)
);

CREATE INDEX IF NOT EXISTS idx_ops_ticket_attachments_ticket
  ON public.ops_ticket_attachments (ticket_id, created_at);
CREATE INDEX IF NOT EXISTS idx_ops_ticket_attachments_comment
  ON public.ops_ticket_attachments (comment_id);

-- Activity timeline rendered in the ticket detail panel.
CREATE TABLE IF NOT EXISTS public.ops_ticket_events (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  ticket_id uuid NOT NULL,
  actor_id uuid,
  kind text NOT NULL
    CHECK (kind IN ('created', 'status', 'assignee', 'priority', 'edited', 'comment', 'attachment')),
  from_value text,
  to_value text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ops_ticket_events_pkey PRIMARY KEY (id),
  CONSTRAINT ops_ticket_events_ticket_fkey FOREIGN KEY (ticket_id) REFERENCES public.ops_tickets(id) ON DELETE CASCADE,
  CONSTRAINT ops_ticket_events_actor_fkey FOREIGN KEY (actor_id) REFERENCES public.employees(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_ops_ticket_events_ticket
  ON public.ops_ticket_events (ticket_id, created_at);

-- Service-role only: every read/write goes through /api/ops/tickets routes,
-- which resolve the ops employee from the signed session cookie.
ALTER TABLE public.ops_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ops_ticket_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ops_ticket_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ops_ticket_events ENABLE ROW LEVEL SECURITY;
