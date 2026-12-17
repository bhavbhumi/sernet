ALTER TABLE public.content_collections DROP CONSTRAINT content_collections_kind_check;
ALTER TABLE public.content_collections ADD CONSTRAINT content_collections_kind_check CHECK (kind IN ('course','collection','series'));
ALTER TABLE public.content_collections ADD COLUMN related_publication_ids uuid[] NOT NULL DEFAULT '{}';
CREATE INDEX articles_insights_date_idx ON public.articles ((coalesce(item_date, (published_at AT TIME ZONE 'Asia/Kolkata')::date)), id) WHERE status = 'published';
CREATE OR REPLACE FUNCTION public.insights_calendar_entries(_month date, _kind text DEFAULT NULL, _format text DEFAULT NULL, _subject text DEFAULT NULL, _category text DEFAULT NULL, _sub text DEFAULT NULL, _tag text DEFAULT NULL, _query text DEFAULT NULL)
RETURNS TABLE(day date, collection_id uuid, article_count bigint, matching_title text, matching_article_id uuid)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public, pg_temp AS $$
WITH eligible AS (
 SELECT a.id,a.title,a.collection_id,coalesce(a.item_date,(a.published_at AT TIME ZONE 'Asia/Kolkata')::date) AS day
 FROM public.articles a LEFT JOIN public.content_collections c ON c.id=a.collection_id AND c.status='published'
 WHERE a.status='published'
 AND (a.collection_id IS NULL OR c.id IS NOT NULL)
 AND (_kind IS NULL OR (_kind='article' AND a.collection_id IS NULL) OR c.kind=_kind)
 AND (_format IS NULL OR CASE WHEN a.media_kind IN ('image','gif','video') THEN 'Watch' WHEN a.media_kind='audio' THEN 'Listen' ELSE 'Read' END=_format)
 AND (_subject IS NULL OR a.post_type=_subject)
 AND (_category IS NULL OR a.category=_category)
 AND (_sub IS NULL OR a.sub_category=_sub)
 AND (_tag IS NULL OR a.tags @> ARRAY[_tag])
 AND (_query IS NULL OR strpos(lower(a.search_text),lower(_query))>0)
)
SELECT e.day,e.collection_id,count(*),min(e.title),(array_agg(e.id ORDER BY e.title,e.id))[1]
FROM eligible e WHERE e.day>=date_trunc('month',_month)::date AND e.day<(date_trunc('month',_month)+interval '1 month')::date
GROUP BY e.day,e.collection_id ORDER BY e.day,e.collection_id;
$$;
REVOKE ALL ON FUNCTION public.insights_calendar_entries(date,text,text,text,text,text,text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.insights_calendar_entries(date,text,text,text,text,text,text,text) TO anon,authenticated,service_role;
CREATE OR REPLACE FUNCTION public.reorder_content_collection(_collection_id uuid, _article_ids uuid[]) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
DECLARE v_member_count integer; v_matching_count integer; v_distinct_count integer;
BEGIN
 IF NOT public.is_admin((select auth.uid())) THEN RAISE EXCEPTION 'Administrator access required'; END IF;
 IF NOT EXISTS (SELECT 1 FROM public.content_collections WHERE id=_collection_id AND kind IN ('course','collection')) THEN RAISE EXCEPTION 'Ordered publication not found'; END IF;
 SELECT count(DISTINCT article_id) INTO v_distinct_count FROM unnest(_article_ids) AS article_id;
 IF v_distinct_count<>cardinality(_article_ids) THEN RAISE EXCEPTION 'Duplicate articles are not allowed'; END IF;
 SELECT count(*) INTO v_member_count FROM public.articles WHERE collection_id=_collection_id;
 SELECT count(*) INTO v_matching_count FROM public.articles WHERE collection_id=_collection_id AND id=ANY(_article_ids);
 IF v_matching_count<>v_member_count OR cardinality(_article_ids)<>v_member_count THEN RAISE EXCEPTION 'The complete current publication membership is required'; END IF;
 UPDATE public.articles SET collection_part=NULL WHERE collection_id=_collection_id;
 WITH numbered AS (SELECT article_id,ordinality FROM unnest(_article_ids) WITH ORDINALITY AS ordered(article_id,ordinality)) UPDATE public.articles a SET collection_part=n.ordinality FROM numbered n WHERE a.id=n.article_id AND a.collection_id=_collection_id;
END; $$;
REVOKE ALL ON FUNCTION public.reorder_content_collection(uuid,uuid[]) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.reorder_content_collection(uuid,uuid[]) TO authenticated;