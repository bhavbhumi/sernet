CREATE FUNCTION public.enforce_article_editor_pick_eligibility()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = pg_catalog
AS $$
BEGIN
  IF NEW.status <> 'published' OR NEW.collection_id IS NOT NULL THEN
    NEW.is_featured := false;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER articles_editor_pick_eligibility
BEFORE INSERT OR UPDATE OF status, collection_id, is_featured ON public.articles
FOR EACH ROW
EXECUTE FUNCTION public.enforce_article_editor_pick_eligibility();

COMMENT ON FUNCTION public.enforce_article_editor_pick_eligibility() IS 'Editor’s Picks are published standalone articles; ineligible changes clear the flag atomically.';