-- Group organizer packages into client-facing categories (chips/shelves on the
-- order page). Nullable: existing packages simply land in "Paket lainnya".

ALTER TABLE public.wo_packages
  ADD COLUMN IF NOT EXISTS category varchar(60);

CREATE INDEX IF NOT EXISTS wo_packages_org_category_idx
  ON public.wo_packages (organization_id, category, sort_order);

COMMENT ON COLUMN public.wo_packages.category IS
  'Client-facing group label, e.g. Koordinasi, Full Planning, Destination.';
