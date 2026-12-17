ALTER TABLE public.articles
  ADD COLUMN topic_number integer CHECK (topic_number > 0),
  ADD COLUMN lesson_number integer CHECK (lesson_number > 0);

COMMENT ON COLUMN public.articles.topic_number IS 'Position of the topic within its course (1-based). Course lessons only.';
COMMENT ON COLUMN public.articles.lesson_number IS 'Position of the lesson within its topic (1-based). Maintained by trigger from topic_number and collection_part.';

UPDATE public.articles
SET topic_number = (substring(topic_title from '^Topic 0*(\d+)'))::integer,
    topic_title = regexp_replace(topic_title, '^Topic \d+\s*[·:—–-]\s*', '')
WHERE topic_title ~ '^Topic \d+';

CREATE OR REPLACE FUNCTION public.renumber_course_lessons(p_collection uuid)
RETURNS void
LANGUAGE sql
SET search_path = public
AS $$
  UPDATE public.articles a
  SET lesson_number = r.n
  FROM (
    SELECT x.id,
      CASE WHEN x.topic_number IS NULL OR x.collection_part IS NULL THEN NULL
           ELSE (row_number() OVER (PARTITION BY x.topic_number, (x.collection_part IS NULL) ORDER BY x.collection_part, x.id))::integer END AS n
    FROM public.articles x
    WHERE x.collection_id = p_collection
      AND EXISTS (SELECT 1 FROM public.content_collections c WHERE c.id = p_collection AND c.kind = 'course')
  ) r
  WHERE a.id = r.id AND a.lesson_number IS DISTINCT FROM r.n;
$$;

REVOKE EXECUTE ON FUNCTION public.renumber_course_lessons(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.renumber_course_lessons(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.articles_renumber_course_lessons()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF TG_OP <> 'INSERT' AND OLD.collection_id IS NOT NULL THEN
    PERFORM public.renumber_course_lessons(OLD.collection_id);
  END IF;
  IF TG_OP <> 'DELETE' THEN
    IF NEW.collection_id IS NULL THEN
      IF NEW.lesson_number IS NOT NULL THEN
        UPDATE public.articles SET lesson_number = NULL WHERE id = NEW.id;
      END IF;
    ELSIF TG_OP = 'INSERT' OR NEW.collection_id IS DISTINCT FROM OLD.collection_id THEN
      PERFORM public.renumber_course_lessons(NEW.collection_id);
    END IF;
  END IF;
  RETURN NULL;
END;
$$;

CREATE TRIGGER articles_renumber_course_lessons
AFTER INSERT OR DELETE OR UPDATE OF collection_id, collection_part, topic_number ON public.articles
FOR EACH ROW EXECUTE FUNCTION public.articles_renumber_course_lessons();

SELECT public.renumber_course_lessons(id) FROM public.content_collections WHERE kind = 'course';