-- One organizer project (a draft) can hold several Aksaraa invitations: one per
-- package that carries a product. Profiles from the same draft share a group.
ALTER TABLE public.wedding_profiles
  ADD COLUMN IF NOT EXISTS project_group_id uuid;

CREATE INDEX IF NOT EXISTS wedding_profiles_project_group_idx
  ON public.wedding_profiles (project_group_id)
  WHERE project_group_id IS NOT NULL;

-- Existing rows are their own group until a migration regroups them.
UPDATE public.wedding_profiles
   SET project_group_id = id
 WHERE project_group_id IS NULL;
