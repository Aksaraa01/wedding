-- WO media, client registration details, and per-organization stages.

ALTER TABLE public.wo_packages
  ADD COLUMN IF NOT EXISTS cover_url text,
  ADD COLUMN IF NOT EXISTS media jsonb NOT NULL DEFAULT '[]'::jsonb;

ALTER TABLE public.organization_leads
  ADD COLUMN IF NOT EXISTS bride_name varchar,
  ADD COLUMN IF NOT EXISTS groom_name varchar,
  ADD COLUMN IF NOT EXISTS package_interest varchar;

CREATE TABLE IF NOT EXISTS public.organization_stages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  label varchar NOT NULL,
  short_label varchar,
  description text,
  progress integer NOT NULL DEFAULT 0,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (organization_id, code)
);

CREATE INDEX IF NOT EXISTS organization_stages_org_idx
  ON public.organization_stages (organization_id, sort_order);

-- Every existing tenant gets the default pipeline. New tenants are seeded by
-- the ops create endpoint and by scripts/seed-wo-demo.mjs.
INSERT INTO public.organization_stages
  (organization_id, code, label, short_label, description, progress, sort_order)
SELECT o.id, s.code, s.label, s.short_label, s.description, s.progress, s.sort_order
FROM public.organizations o
CROSS JOIN (VALUES
  ('new', 'Proyek Masuk', 'Masuk', 'Data klien diterima dan proyek disiapkan.', 5, 0),
  ('consultation', 'Konsultasi', 'Konsultasi', 'Diskusi konsep, budget, tanggal, dan kebutuhan acara.', 15, 1),
  ('booking', 'Booking & DP', 'Booking', 'Paket dipilih dan DP dikonfirmasi.', 30, 2),
  ('concept', 'Konsep & Vendor', 'Konsep', 'Moodboard, vendor, dan rundown mulai disusun.', 45, 3),
  ('design', 'Desain & Undangan', 'Desain', 'Dekorasi, undangan, dan detail acara difinalisasi.', 60, 4),
  ('production', 'Produksi & Gladi', 'Produksi', 'Persiapan teknis, gladi, dan koordinasi hari-H.', 80, 5),
  ('event', 'Hari-H', 'Hari-H', 'Acara berlangsung dan tim mendampingi penuh.', 95, 6),
  ('completed', 'Selesai', 'Selesai', 'Acara selesai dan proyek diarsipkan.', 100, 7)
) AS s(code, label, short_label, description, progress, sort_order)
ON CONFLICT (organization_id, code) DO NOTHING;
