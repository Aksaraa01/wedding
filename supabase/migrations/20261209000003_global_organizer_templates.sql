-- Global organizer template visibility replaces the per-organizer allowlist.
-- Ops flips `show_for_organizers` on the template itself, so every organizer
-- sees the same approved set.
ALTER TABLE public.web_templates
  ADD COLUMN IF NOT EXISTS show_for_organizers boolean NOT NULL DEFAULT true;

DROP TABLE IF EXISTS public.organization_templates;
