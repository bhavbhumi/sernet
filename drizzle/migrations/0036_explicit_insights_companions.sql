ALTER TABLE public.articles ADD COLUMN companion_of uuid REFERENCES public.articles(id) ON DELETE SET NULL;
CREATE INDEX articles_companion_of_idx ON public.articles(companion_of) WHERE companion_of IS NOT NULL;
COMMENT ON COLUMN public.articles.companion_of IS 'Explicit primary story post; never inferred from titles. Each version retains its public URL and status.';
CREATE OR REPLACE FUNCTION public.guard_article_companion() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
DECLARE parent public.articles;
BEGIN
 IF NEW.companion_of IS NOT NULL THEN
  IF NEW.companion_of=NEW.id THEN RAISE EXCEPTION 'A post cannot be its own companion'; END IF;
  SELECT * INTO parent FROM public.articles WHERE id=NEW.companion_of FOR UPDATE;
  IF NOT FOUND OR parent.companion_of IS NOT NULL THEN RAISE EXCEPTION 'Choose a primary post, not another companion'; END IF;
  IF EXISTS(SELECT 1 FROM public.articles WHERE companion_of=NEW.id) THEN RAISE EXCEPTION 'Unlink this post''s companions before making it a companion'; END IF;
  IF NEW.collection_id IS DISTINCT FROM parent.collection_id OR NEW.post_type IS DISTINCT FROM parent.post_type OR NEW.category IS DISTINCT FROM parent.category OR NEW.sub_category IS DISTINCT FROM parent.sub_category THEN RAISE EXCEPTION 'Companion versions must share publication and subject classification'; END IF;
  NEW.collection_part:=NULL;
  NEW.topic_number:=parent.topic_number;
  NEW.topic_title:=parent.topic_title;
  NEW.lesson_number:=parent.lesson_number;
 ELSIF EXISTS(SELECT 1 FROM public.articles a WHERE a.companion_of=NEW.id AND (a.collection_id IS DISTINCT FROM NEW.collection_id OR a.post_type IS DISTINCT FROM NEW.post_type OR a.category IS DISTINCT FROM NEW.category OR a.sub_category IS DISTINCT FROM NEW.sub_category)) THEN
  RAISE EXCEPTION 'Unlink companion versions before changing the story classification';
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER guard_article_companion BEFORE INSERT OR UPDATE OF companion_of,collection_id,post_type,category,sub_category,collection_part,topic_number,topic_title ON public.articles FOR EACH ROW EXECUTE FUNCTION public.guard_article_companion();
UPDATE public.articles SET companion_of='e11e2026-1223-4a10-a101-000000000002' WHERE id='e11e2026-1223-4a10-a101-000000000003';
UPDATE public.articles SET companion_of='e11e2026-1226-4a10-a101-000000000004' WHERE id='e11e2026-1226-4a10-a101-000000000005';
UPDATE public.articles SET companion_of='e11e2026-1228-4a10-a101-000000000006' WHERE id='e11e2026-1228-4a10-a101-000000000007';
CREATE OR REPLACE FUNCTION public.renumber_course_lessons(p_collection uuid) RETURNS void LANGUAGE sql SET search_path=public AS $$
 WITH numbered AS (
 SELECT x.id, CASE WHEN x.topic_number IS NULL OR x.collection_part IS NULL THEN NULL ELSE (row_number() OVER(PARTITION BY x.topic_number,(x.collection_part IS NULL) ORDER BY x.collection_part,x.id))::integer END AS n
 FROM public.articles x WHERE x.collection_id=p_collection AND x.companion_of IS NULL AND EXISTS(SELECT 1 FROM public.content_collections c WHERE c.id=p_collection AND c.kind='course')
 ), versions AS (SELECT id,n FROM numbered UNION ALL SELECT a.id,n.n FROM public.articles a JOIN numbered n ON a.companion_of=n.id)
 UPDATE public.articles a SET lesson_number=v.n FROM versions v WHERE a.id=v.id AND a.lesson_number IS DISTINCT FROM v.n;
$$;
CREATE VIEW public.insights_story_posts WITH (security_invoker=true) AS
SELECT a.id,a.title,a.excerpt,a.category,a.sub_category,a.post_type,a.content_type,a.thumbnail_url,a.media_url,a.media_kind,a.is_featured,a.item_date,a.published_at,a.updated_at,a.read_time,a.collection_id,a.collection_part,a.topic_number,a.topic_title,a.lesson_number,a.lesson_title,a.status,a.companion_of,
coalesce((SELECT array_agg(DISTINCT t) FROM public.articles v CROSS JOIN LATERAL unnest(v.tags) t WHERE v.status='published' AND (v.id=a.id OR v.companion_of=a.id)),ARRAY[]::text[]) AS tags,
(SELECT string_agg(coalesce(v.search_text,v.title),' ') FROM public.articles v WHERE v.status='published' AND (v.id=a.id OR v.companion_of=a.id)) AS search_text,
ARRAY(SELECT DISTINCT coalesce(v.media_kind,'text') FROM public.articles v WHERE v.status='published' AND (v.id=a.id OR v.companion_of=a.id)) AS story_kinds,
ARRAY(SELECT DISTINCT coalesce(v.item_date,(v.published_at AT TIME ZONE 'Asia/Kolkata')::date) FROM public.articles v WHERE v.status='published' AND (v.id=a.id OR v.companion_of=a.id)) AS story_dates,
(SELECT max(v.published_at) FROM public.articles v WHERE v.status='published' AND (v.id=a.id OR v.companion_of=a.id)) AS story_published_at,
coalesce((SELECT jsonb_agg(jsonb_build_object('id',v.id,'title',v.title,'content_type',v.content_type,'media_kind',v.media_kind,'media_url',v.media_url,'thumbnail_url',v.thumbnail_url,'is_featured',v.is_featured,'item_date',v.item_date,'published_at',v.published_at,'read_time',v.read_time,'excerpt',v.excerpt) ORDER BY v.published_at DESC,v.id) FROM public.articles v WHERE v.companion_of=a.id AND v.status='published'),'[]'::jsonb) AS companions,
CASE WHEN c.status='published' THEN jsonb_build_object('slug',c.slug,'title',c.title,'kind',c.kind) ELSE NULL END AS collection
FROM public.articles a LEFT JOIN public.content_collections c ON c.id=a.collection_id
WHERE a.status='published' AND (a.companion_of IS NULL OR NOT EXISTS(SELECT 1 FROM public.articles p WHERE p.id=a.companion_of AND p.status='published'));
GRANT SELECT ON public.insights_story_posts TO anon,authenticated,service_role;
CREATE VIEW public.content_story_collection_public_stats WITH (security_invoker=true) AS SELECT collection_id,count(*)::integer AS parts,bool_or(story_kinds && ARRAY['text','image_text']::text[]) AS has_read,bool_or(story_kinds && ARRAY['image','gif','video']::text[]) AS has_watch,bool_or(story_kinds && ARRAY['audio']::text[]) AS has_listen FROM public.insights_story_posts WHERE collection_id IS NOT NULL GROUP BY collection_id;
GRANT SELECT ON public.content_story_collection_public_stats TO anon,authenticated,service_role;