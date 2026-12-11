-- Organizer projects always render an in-house React template. WordPress
-- templates are duplicates for direct couples (Elementor master + manifest), so
-- they must never appear in an organizer's template picker.
--
-- The trigger is the invariant (every write path, including the ops UI, API
-- patch, and no-photo duplicate); the update fixes the rows already flagged.
CREATE OR REPLACE FUNCTION public.web_templates_enforce_organizer_inhouse()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF new.source_type IS DISTINCT FROM 'inhouse' THEN
    new.show_for_organizers := false;
  END IF;
  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS web_templates_organizer_inhouse ON public.web_templates;
CREATE TRIGGER web_templates_organizer_inhouse
  BEFORE INSERT OR UPDATE ON public.web_templates
  FOR EACH ROW
  EXECUTE FUNCTION public.web_templates_enforce_organizer_inhouse();

UPDATE public.web_templates
SET show_for_organizers = false
WHERE source_type IS DISTINCT FROM 'inhouse'
  AND show_for_organizers IS DISTINCT FROM false;
