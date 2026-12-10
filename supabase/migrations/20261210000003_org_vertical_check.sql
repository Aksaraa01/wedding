-- The platform now supports twelve verticals. The original check only allowed
-- five, so editing an organizer that uses a newer type failed with
-- organizations_vertical_check.
ALTER TABLE public.organizations
  DROP CONSTRAINT IF EXISTS organizations_vertical_check;

ALTER TABLE public.organizations
  ADD CONSTRAINT organizations_vertical_check
  CHECK (vertical IN (
    'wedding', 'event', 'photography', 'videography', 'salon', 'bridal',
    'decor', 'catering', 'venue', 'kids', 'corporate', 'other'
  ));
