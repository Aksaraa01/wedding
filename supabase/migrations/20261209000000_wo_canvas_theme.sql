-- Organizer website theme: full-bleed Canvas.
ALTER TABLE public.organization_sites
  DROP CONSTRAINT IF EXISTS organization_sites_theme_id_check;

ALTER TABLE public.organization_sites
  ADD CONSTRAINT organization_sites_theme_id_check
  CHECK (theme_id IN ('editorial', 'garden', 'studio', 'canvas'));
