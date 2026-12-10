-- One organizer can run several businesses (wedding, salon, photography), so
-- packages can be grouped under a label. Groups are display-only: the site
-- renders one heading per group and keeps the per-device column setting.
ALTER TABLE public.wo_packages
  ADD COLUMN IF NOT EXISTS group_name varchar(80);

CREATE INDEX IF NOT EXISTS wo_packages_group_idx
  ON public.wo_packages (organization_id, group_name, sort_order);
