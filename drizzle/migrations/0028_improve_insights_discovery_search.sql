CREATE FUNCTION public.article_discovery_text(article_title text, article_excerpt text, article_tags text[])
RETURNS text
LANGUAGE sql
IMMUTABLE
SECURITY INVOKER
SET search_path = pg_catalog
AS $$
  SELECT lower(concat_ws(' ', article_title, article_excerpt, array_to_string(article_tags, ' ')))
$$;

COMMENT ON FUNCTION public.article_discovery_text(text, text, text[]) IS 'Immutable discovery text for text-only article titles, excerpts and tags.';

ALTER TABLE public.articles
  ADD COLUMN search_text text GENERATED ALWAYS AS (
    public.article_discovery_text(title, excerpt, tags)
  ) STORED;

COMMENT ON COLUMN public.articles.search_text IS 'Derived public discovery text: lowercase title, excerpt and tags; maintained automatically by PostgreSQL.';

CREATE INDEX articles_search_text_trgm_idx
  ON public.articles USING gin (search_text gin_trgm_ops);

CREATE INDEX articles_editor_picks_idx
  ON public.articles (published_at DESC, id)
  WHERE status = 'published' AND is_featured AND collection_id IS NULL;