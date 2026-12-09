-- Per-organizer invitation template allowlist. An empty set means "all active
-- templates eligible for the package"; a non-empty set restricts the picker.
CREATE TABLE IF NOT EXISTS public.organization_templates (
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  template_id uuid NOT NULL REFERENCES public.web_templates(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (organization_id, template_id)
);

CREATE INDEX IF NOT EXISTS organization_templates_org_idx
  ON public.organization_templates (organization_id);
