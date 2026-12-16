ALTER TABLE public.content_collections
  ADD COLUMN IF NOT EXISTS sub_category text;

CREATE INDEX IF NOT EXISTS content_collections_public_subcategory_idx
  ON public.content_collections (status, post_type, category, sub_category);

CREATE UNIQUE INDEX IF NOT EXISTS articles_collection_part_unique
  ON public.articles (collection_id, collection_part)
  WHERE collection_part IS NOT NULL;

CREATE TRIGGER update_content_collections_updated_at
  BEFORE UPDATE ON public.content_collections
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

COMMENT ON COLUMN public.content_collections.format IS
  'DEPRECATED: public and admin format summaries are derived from member articles; retained for backwards compatibility.';

CREATE OR REPLACE FUNCTION public.reorder_content_collection(
  _collection_id uuid,
  _article_ids uuid[]
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_member_count integer;
  v_matching_count integer;
  v_distinct_count integer;
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'Administrator access required';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.content_collections
    WHERE id = _collection_id AND kind = 'course'
  ) THEN
    RAISE EXCEPTION 'Course not found';
  END IF;

  SELECT count(DISTINCT article_id)
    INTO v_distinct_count
  FROM unnest(_article_ids) AS article_id;

  IF v_distinct_count <> cardinality(_article_ids) THEN
    RAISE EXCEPTION 'Duplicate articles are not allowed';
  END IF;

  SELECT count(*) INTO v_member_count
    FROM public.articles WHERE collection_id = _collection_id;
  SELECT count(*) INTO v_matching_count
    FROM public.articles
    WHERE collection_id = _collection_id AND id = ANY(_article_ids);

  IF v_matching_count <> v_member_count OR cardinality(_article_ids) <> v_member_count THEN
    RAISE EXCEPTION 'The complete current course membership is required';
  END IF;

  UPDATE public.articles
    SET collection_part = NULL
    WHERE collection_id = _collection_id;

  WITH numbered AS (
    SELECT article_id, ordinality
    FROM unnest(_article_ids) WITH ORDINALITY AS ordered(article_id, ordinality)
  )
  UPDATE public.articles AS article
    SET collection_part = numbered.ordinality
    FROM numbered
    WHERE article.id = numbered.article_id
      AND article.collection_id = _collection_id;
END;
$$;

REVOKE ALL ON FUNCTION public.reorder_content_collection(uuid, uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.reorder_content_collection(uuid, uuid[]) TO authenticated;