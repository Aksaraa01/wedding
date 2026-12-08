-- Couples without an invitation can ask for a package together with a design.

ALTER TABLE public.client_catalogue_requests
  ADD COLUMN IF NOT EXISTS template_code varchar(80);

COMMENT ON COLUMN public.client_catalogue_requests.template_code IS
  'Optional web_templates.code the couple picked in the portal.';
