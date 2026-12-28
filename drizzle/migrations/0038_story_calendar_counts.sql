CREATE FUNCTION public.insights_story_calendar_entries(_month date,_kind text DEFAULT NULL,_format text DEFAULT NULL,_subject text DEFAULT NULL,_category text DEFAULT NULL,_sub text DEFAULT NULL,_tag text DEFAULT NULL,_query text DEFAULT NULL) RETURNS TABLE(day date,collection_id uuid,article_count bigint,matching_title text,matching_article_id uuid) LANGUAGE sql STABLE SECURITY INVOKER SET search_path=public,pg_temp AS $$
WITH eligible AS (
 SELECT DISTINCT a.id,a.title,a.collection_id,d.day
 FROM public.insights_story_posts a CROSS JOIN LATERAL unnest(a.story_dates) d(day)
 LEFT JOIN public.content_collections c ON c.id=a.collection_id AND c.status='published'
 WHERE (a.collection_id IS NULL OR c.id IS NOT NULL)
 AND (_kind IS NULL OR (_kind='article' AND a.collection_id IS NULL) OR c.kind=_kind)
 AND (_format IS NULL OR (_format='Read' AND a.story_kinds && ARRAY['text','image_text']::text[]) OR (_format='Watch' AND a.story_kinds && ARRAY['image','gif','video']::text[]) OR (_format='Listen' AND a.story_kinds && ARRAY['audio']::text[]))
 AND (_subject IS NULL OR a.post_type=_subject) AND (_category IS NULL OR a.category=_category) AND (_sub IS NULL OR a.sub_category=_sub)
 AND (_tag IS NULL OR a.tags @> ARRAY[_tag]) AND (_query IS NULL OR strpos(lower(a.search_text),lower(_query))>0)
)
SELECT e.day,e.collection_id,count(*),min(e.title),(array_agg(e.id ORDER BY e.title,e.id))[1] FROM eligible e WHERE e.day>=date_trunc('month',_month)::date AND e.day<(date_trunc('month',_month)+interval '1 month')::date GROUP BY e.day,e.collection_id ORDER BY e.day,e.collection_id;
$$;
GRANT EXECUTE ON FUNCTION public.insights_story_calendar_entries(date,text,text,text,text,text,text,text) TO anon,authenticated,service_role;