CREATE OR REPLACE FUNCTION public.guard_article_companion() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
DECLARE parent public.articles;
BEGIN
 IF NEW.companion_of IS NOT NULL THEN
  IF NEW.companion_of=NEW.id THEN RAISE EXCEPTION 'A post cannot be its own companion'; END IF;
  SELECT * INTO parent FROM public.articles WHERE id=NEW.companion_of FOR UPDATE;
  IF NOT FOUND OR parent.companion_of IS NOT NULL THEN RAISE EXCEPTION 'Choose a primary post, not another companion'; END IF;
  IF EXISTS(SELECT 1 FROM public.articles WHERE companion_of=NEW.id) THEN RAISE EXCEPTION 'Unlink this post''s companions before making it a companion'; END IF;
  IF NEW.collection_id IS DISTINCT FROM parent.collection_id OR NEW.post_type IS DISTINCT FROM parent.post_type OR NEW.category IS DISTINCT FROM parent.category OR NEW.sub_category IS DISTINCT FROM parent.sub_category THEN RAISE EXCEPTION 'Companion versions must share publication and subject classification'; END IF;
  NEW.collection_part:=NULL; NEW.topic_number:=parent.topic_number; NEW.topic_title:=parent.topic_title; NEW.lesson_number:=parent.lesson_number; NEW.is_featured:=false;
 ELSIF EXISTS(SELECT 1 FROM public.articles a WHERE a.companion_of=NEW.id AND (a.collection_id IS DISTINCT FROM NEW.collection_id OR a.post_type IS DISTINCT FROM NEW.post_type OR a.category IS DISTINCT FROM NEW.category OR a.sub_category IS DISTINCT FROM NEW.sub_category)) THEN
  RAISE EXCEPTION 'Unlink companion versions before changing the story classification';
 END IF;
 RETURN NEW;
END $$;
DROP TRIGGER guard_article_companion ON public.articles;
CREATE TRIGGER guard_article_companion BEFORE INSERT OR UPDATE OF companion_of,collection_id,post_type,category,sub_category,collection_part,topic_number,topic_title,is_featured ON public.articles FOR EACH ROW EXECUTE FUNCTION public.guard_article_companion();
CREATE TRIGGER articles_companion_renumber AFTER UPDATE OF companion_of ON public.articles FOR EACH ROW WHEN (OLD.companion_of IS DISTINCT FROM NEW.companion_of) EXECUTE FUNCTION public.articles_renumber_course_lessons();