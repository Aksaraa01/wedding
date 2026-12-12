ALTER TABLE public.organizations
  ADD COLUMN IF NOT EXISTS app_name varchar(60);

COMMENT ON COLUMN public.organizations.app_name IS
  'Nama aplikasi yang dipasang klien di home screen (PWA manifest).';
