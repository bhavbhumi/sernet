CREATE TABLE public.toolkit_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.toolkits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  short_description text NOT NULL,
  category_id uuid NOT NULL REFERENCES public.toolkit_categories(id) ON DELETE RESTRICT,
  cover_url text,
  intended_audience text NOT NULL,
  status public.content_status NOT NULL DEFAULT 'draft',
  is_featured boolean NOT NULL DEFAULT false,
  published_at timestamptz,
  created_by uuid,
  updated_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.toolkit_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  toolkit_id uuid NOT NULL REFERENCES public.toolkits(id) ON DELETE RESTRICT,
  version_number text NOT NULL,
  storage_bucket text NOT NULL DEFAULT 'cms-media',
  file_path text NOT NULL,
  file_name text NOT NULL,
  file_type text NOT NULL,
  file_size_bytes bigint NOT NULL,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (toolkit_id, version_number),
  UNIQUE (storage_bucket, file_path)
);

ALTER TABLE public.toolkits
  ADD COLUMN current_version_id uuid REFERENCES public.toolkit_versions(id) ON DELETE SET NULL;

CREATE INDEX toolkit_categories_active_order_idx ON public.toolkit_categories (is_active, sort_order, name);
CREATE INDEX toolkits_category_id_idx ON public.toolkits (category_id);
CREATE INDEX toolkits_status_published_idx ON public.toolkits (status, published_at DESC);
CREATE INDEX toolkits_featured_published_idx ON public.toolkits (is_featured, published_at DESC) WHERE status = 'published';
CREATE UNIQUE INDEX toolkits_current_version_unique ON public.toolkits (current_version_id) WHERE current_version_id IS NOT NULL;
CREATE INDEX toolkit_versions_toolkit_history_idx ON public.toolkit_versions (toolkit_id, created_at DESC);
CREATE INDEX toolkit_versions_toolkit_id_idx ON public.toolkit_versions (toolkit_id);

CREATE OR REPLACE FUNCTION public.validate_toolkit_current_version()
RETURNS trigger
LANGUAGE plpgsql
AS $function$
BEGIN
  IF NEW.current_version_id IS NOT NULL AND NOT EXISTS (
    SELECT 1
    FROM public.toolkit_versions v
    WHERE v.id = NEW.current_version_id
      AND v.toolkit_id = NEW.id
  ) THEN
    RAISE EXCEPTION 'Current version must belong to the toolkit';
  END IF;
  RETURN NEW;
END;
$function$;

CREATE TRIGGER validate_toolkit_current_version_trigger
BEFORE INSERT OR UPDATE ON public.toolkits
FOR EACH ROW EXECUTE FUNCTION public.validate_toolkit_current_version();

CREATE TRIGGER update_toolkit_categories_updated_at
BEFORE UPDATE ON public.toolkit_categories
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_toolkits_updated_at
BEFORE UPDATE ON public.toolkits
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

GRANT SELECT ON public.toolkit_categories, public.toolkits, public.toolkit_versions TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.toolkit_categories, public.toolkits, public.toolkit_versions TO authenticated;
GRANT ALL ON public.toolkit_categories, public.toolkits, public.toolkit_versions TO service_role;

ALTER TABLE public.toolkit_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.toolkits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.toolkit_versions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anonymous visitors read active toolkit categories"
ON public.toolkit_categories FOR SELECT TO anon
USING (is_active);

CREATE POLICY "Authenticated users read active toolkit categories"
ON public.toolkit_categories FOR SELECT TO authenticated
USING (is_active OR (select public.is_admin((select auth.uid()))));

CREATE POLICY "Administrators insert toolkit categories"
ON public.toolkit_categories FOR INSERT TO authenticated
WITH CHECK ((select public.is_admin((select auth.uid()))));

CREATE POLICY "Administrators update toolkit categories"
ON public.toolkit_categories FOR UPDATE TO authenticated
USING ((select public.is_admin((select auth.uid()))))
WITH CHECK ((select public.is_admin((select auth.uid()))));

CREATE POLICY "Administrators delete toolkit categories"
ON public.toolkit_categories FOR DELETE TO authenticated
USING ((select public.is_admin((select auth.uid()))));

CREATE POLICY "Anonymous visitors read published toolkits"
ON public.toolkits FOR SELECT TO anon
USING (status = 'published');

CREATE POLICY "Authenticated users read published toolkits"
ON public.toolkits FOR SELECT TO authenticated
USING (status = 'published' OR (select public.is_admin((select auth.uid()))));

CREATE POLICY "Administrators insert toolkits"
ON public.toolkits FOR INSERT TO authenticated
WITH CHECK ((select public.is_admin((select auth.uid()))));

CREATE POLICY "Administrators update toolkits"
ON public.toolkits FOR UPDATE TO authenticated
USING ((select public.is_admin((select auth.uid()))))
WITH CHECK ((select public.is_admin((select auth.uid()))));

CREATE POLICY "Administrators delete toolkits"
ON public.toolkits FOR DELETE TO authenticated
USING ((select public.is_admin((select auth.uid()))));

CREATE POLICY "Anonymous visitors read current published toolkit versions"
ON public.toolkit_versions FOR SELECT TO anon
USING (
  EXISTS (
    SELECT 1 FROM public.toolkits t
    WHERE t.id = toolkit_versions.toolkit_id
      AND t.status = 'published'
      AND t.current_version_id = toolkit_versions.id
  )
);

CREATE POLICY "Authenticated users read current published toolkit versions"
ON public.toolkit_versions FOR SELECT TO authenticated
USING (
  (select public.is_admin((select auth.uid())))
  OR EXISTS (
    SELECT 1 FROM public.toolkits t
    WHERE t.id = toolkit_versions.toolkit_id
      AND t.status = 'published'
      AND t.current_version_id = toolkit_versions.id
  )
);

CREATE POLICY "Administrators insert toolkit versions"
ON public.toolkit_versions FOR INSERT TO authenticated
WITH CHECK ((select public.is_admin((select auth.uid()))));

CREATE POLICY "Administrators update toolkit versions"
ON public.toolkit_versions FOR UPDATE TO authenticated
USING ((select public.is_admin((select auth.uid()))))
WITH CHECK ((select public.is_admin((select auth.uid()))));

CREATE POLICY "Administrators delete toolkit versions"
ON public.toolkit_versions FOR DELETE TO authenticated
USING ((select public.is_admin((select auth.uid()))));