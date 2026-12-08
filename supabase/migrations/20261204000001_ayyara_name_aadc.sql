-- The owner renamed the template from "Ayyara" to "AADC". The internal code
-- stays `ayyara` (folder, TEMPLATE_MAP key and existing template_content keys),
-- only the public gallery name changes.
UPDATE public.web_templates
SET name = 'AADC'
WHERE code = 'ayyara';
