-- Quantity requested in a website lead. A guest can ask for more than one
-- package or unit, for example two make-up sessions or two event days.
ALTER TABLE public.organization_leads
  ADD COLUMN IF NOT EXISTS quantity integer NOT NULL DEFAULT 1;
