-- Package groups become their own rows so a group can be renamed once and
-- ordered explicitly, instead of being a free-text label repeated on every
-- package. `wo_packages.group_name` stays as the denormalised label the public
-- site renders; the API writes both in the same statement.
CREATE TABLE IF NOT EXISTS public.wo_package_groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  name varchar(80) NOT NULL,
  name_key text GENERATED ALWAYS AS (lower(btrim(name))) STORED,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (organization_id, name_key)
);

CREATE INDEX IF NOT EXISTS wo_package_groups_org_sort_idx
  ON public.wo_package_groups (organization_id, sort_order);

ALTER TABLE public.wo_packages
  ADD COLUMN IF NOT EXISTS group_id uuid REFERENCES public.wo_package_groups(id) ON DELETE SET NULL;

-- Backfill one group per distinct label, ordered by the packages they hold.
WITH distinct_groups AS (
  SELECT DISTINCT ON (organization_id, lower(btrim(group_name)))
    organization_id,
    btrim(group_name) AS name,
    min(sort_order) AS sort_order
  FROM public.wo_packages
  WHERE nullif(btrim(group_name), '') IS NOT NULL
  GROUP BY organization_id, btrim(group_name)
  ORDER BY organization_id, lower(btrim(group_name)), min(sort_order)
)
INSERT INTO public.wo_package_groups (organization_id, name, sort_order)
SELECT
  organization_id,
  name,
  dense_rank() OVER (PARTITION BY organization_id ORDER BY sort_order, name) - 1
FROM distinct_groups
ON CONFLICT DO NOTHING;

UPDATE public.wo_packages p
SET group_id = g.id
FROM public.wo_package_groups g
WHERE p.group_id IS NULL
  AND p.organization_id = g.organization_id
  AND lower(btrim(p.group_name)) = g.name_key;

CREATE INDEX IF NOT EXISTS wo_packages_org_group_sort_idx
  ON public.wo_packages (organization_id, group_id, sort_order);

ALTER TABLE public.wo_package_groups ENABLE ROW LEVEL SECURITY;
-- No policies: only the service role (API routes) reads or writes groups.
