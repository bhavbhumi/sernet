-- PREPARED ONLY. Do not apply to the shared production database.
-- First create toolkit-private using the Storage API: public=false,
-- file_size_limit=5MB, PDF/XLS/XLSX/PNG/JPEG/WebP MIME allowlist.
-- No legacy rows or shared cms-media policies/bucket settings are modified.
CREATE POLICY "Toolkit admins read private files" ON storage.objects
FOR SELECT TO authenticated USING (bucket_id = 'toolkit-private' AND public.is_admin(auth.uid()));
CREATE POLICY "Toolkit admins upload private files" ON storage.objects
FOR INSERT TO authenticated WITH CHECK (bucket_id = 'toolkit-private' AND public.is_admin(auth.uid()) AND name LIKE 'toolkits/%');
CREATE POLICY "Toolkit admins replace private files" ON storage.objects
FOR UPDATE TO authenticated USING (bucket_id = 'toolkit-private' AND public.is_admin(auth.uid()))
WITH CHECK (bucket_id = 'toolkit-private' AND public.is_admin(auth.uid()) AND name LIKE 'toolkits/%');
CREATE POLICY "Toolkit admins delete private files" ON storage.objects
FOR DELETE TO authenticated USING (bucket_id = 'toolkit-private' AND public.is_admin(auth.uid()));
-- No anonymous storage policy. Only the app endpoint delivers the current published file.
CREATE FUNCTION public.guard_toolkit_private_originals() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' OR NEW.storage_bucket IS DISTINCT FROM OLD.storage_bucket OR NEW.file_path IS DISTINCT FROM OLD.file_path THEN
    IF NEW.storage_bucket <> 'toolkit-private' THEN
      RAISE EXCEPTION 'New toolkit originals require private storage';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER toolkit_private_originals BEFORE INSERT OR UPDATE ON public.toolkit_versions
FOR EACH ROW EXECUTE FUNCTION public.guard_toolkit_private_originals();
CREATE FUNCTION public.guard_toolkit_private_covers() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' OR NEW.cover_url IS DISTINCT FROM OLD.cover_url THEN
    IF NEW.cover_url IS NOT NULL AND NEW.cover_url NOT LIKE 'toolkit-private:toolkits/%/cover/%' THEN
      RAISE EXCEPTION 'New toolkit covers require private storage';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER toolkit_private_covers BEFORE INSERT OR UPDATE ON public.toolkits
FOR EACH ROW EXECUTE FUNCTION public.guard_toolkit_private_covers();
