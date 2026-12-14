-- Editor toggle to hide/show the Wedding Wish (Ucapan & Doa) section on every
-- in-house invitation template. Existing profiles default to visible, and the
-- stored wishes are untouched: this only gates rendering.
ALTER TABLE public.wedding_profiles
  ADD COLUMN IF NOT EXISTS wish_section_visible boolean NOT NULL DEFAULT true;
