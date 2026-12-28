-- Run through Lovable Cloud SQL tooling; all fixture writes are rolled back.
BEGIN;
DO $$
DECLARE root uuid := gen_random_uuid(); visual uuid := gen_random_uuid(); hidden uuid := gen_random_uuid(); unrelated uuid := gen_random_uuid(); rejected boolean;
BEGIN
 INSERT INTO public.articles(id,title,post_type,category,sub_category,status,media_kind,published_at)
 VALUES(root,'Companion test story','Macro & Markets','Markets','Outlook','published','text',now()),
       (unrelated,'Companion test story','Macro & Markets','Markets','Outlook','published','audio',now());
 INSERT INTO public.articles(id,title,post_type,category,sub_category,status,media_kind,published_at,companion_of,is_featured)
 VALUES(visual,'Companion test visual','Macro & Markets','Markets','Outlook','published','image',now(),root,true),
       (hidden,'Hidden companion fixture','Macro & Markets','Markets','Outlook','draft','video',now(),root,false);
 IF (SELECT count(*) FROM public.insights_story_posts WHERE id IN(root,visual,hidden,unrelated))<>2 THEN RAISE EXCEPTION 'Stories were not grouped before paging'; END IF;
 IF (SELECT jsonb_array_length(companions) FROM public.insights_story_posts WHERE id=root)<>1 THEN RAISE EXCEPTION 'Draft companion leaked'; END IF;
 IF NOT (SELECT story_kinds @> ARRAY['text','image'] FROM public.insights_story_posts WHERE id=root) THEN RAISE EXCEPTION 'Watch companion missing from filters'; END IF;
 IF (SELECT is_featured FROM public.articles WHERE id=visual) THEN RAISE EXCEPTION 'Companion incorrectly curated independently'; END IF;
 rejected:=false;
 BEGIN UPDATE public.articles SET companion_of=root WHERE id=root; EXCEPTION WHEN raise_exception THEN rejected:=true; END;
 IF NOT rejected THEN RAISE EXCEPTION 'Self-link accepted'; END IF;
 rejected:=false;
 BEGIN UPDATE public.articles SET companion_of=visual WHERE id=unrelated; EXCEPTION WHEN raise_exception THEN rejected:=true; END;
 IF NOT rejected THEN RAISE EXCEPTION 'Companion chain accepted'; END IF;
 rejected:=false;
 BEGIN UPDATE public.articles SET category='Macro' WHERE id=visual; EXCEPTION WHEN raise_exception THEN rejected:=true; END;
 IF NOT rejected THEN RAISE EXCEPTION 'Mismatched companion classification accepted'; END IF;
 UPDATE public.articles SET status='draft' WHERE id=root;
 IF EXISTS(SELECT 1 FROM public.insights_story_posts WHERE id=root) OR NOT EXISTS(SELECT 1 FROM public.insights_story_posts WHERE id=visual) THEN RAISE EXCEPTION 'Published standalone fallback failed'; END IF;
 UPDATE public.articles SET status='published' WHERE id=root;
 UPDATE public.articles SET companion_of=NULL WHERE id=visual;
 IF (SELECT count(*) FROM public.insights_story_posts WHERE id IN(root,visual,unrelated))<>3 THEN RAISE EXCEPTION 'Unlink did not restore standalone viewing'; END IF;
END $$;
ROLLBACK;