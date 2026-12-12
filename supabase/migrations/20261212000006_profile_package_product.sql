-- A package can carry an Aksaraa product even when its organizer package
-- (wo_packages) does not include one. product_code overrides the package default.

ALTER TABLE public.profile_packages
  ADD COLUMN IF NOT EXISTS product_code varchar(60)
    REFERENCES public.packages(code) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS profile_packages_product_idx
  ON public.profile_packages (profile_id, product_code);

COMMENT ON COLUMN public.profile_packages.product_code IS
  'Aksaraa product explicitly attached to this package line; overrides wo_packages.entitlement_package_code.';
