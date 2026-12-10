-- Project recap filters by organization + wedding date. The created_at index
-- already exists (wedding_profiles_organization_idx).
CREATE INDEX IF NOT EXISTS wedding_profiles_organization_wedding_idx
  ON public.wedding_profiles (organization_id, estimated_wedding_date);
