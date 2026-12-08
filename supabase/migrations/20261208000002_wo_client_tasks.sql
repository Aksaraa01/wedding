-- Multi-vertical tenants + client-completable tasks.

ALTER TABLE public.organizations
  ADD COLUMN IF NOT EXISTS vertical varchar NOT NULL DEFAULT 'wedding'
  CHECK (vertical IN ('wedding', 'salon', 'photography', 'event', 'other'));

ALTER TABLE public.project_tasks
  ADD COLUMN IF NOT EXISTS client_can_complete boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS requires_attachment boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS attachment_prompt text,
  ADD COLUMN IF NOT EXISTS client_completed_at timestamptz,
  ADD COLUMN IF NOT EXISTS client_note text,
  ADD COLUMN IF NOT EXISTS client_attachments jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS completed_by varchar;

COMMENT ON COLUMN public.project_tasks.client_can_complete IS
  'When true, the couple may tick this task from their portal.';
COMMENT ON COLUMN public.project_tasks.requires_attachment IS
  'When true, the couple must upload at least one file before completing it.';
COMMENT ON COLUMN public.project_tasks.client_attachments IS
  'Files uploaded by the couple when completing the task (JSONB array).';
