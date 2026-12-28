-- Each fixture lives in a rollback-only subtransaction; existing data stays untouched.
DO $$
DECLARE
  spec text[];
  actual timestamptz;
  target uuid;
  poll_target uuid := gen_random_uuid();
  survey_target uuid := gen_random_uuid();
  before_count bigint;
BEGIN
  BEGIN
    PERFORM set_config('request.jwt.claims','{"role":"anon"}',true);
    PERFORM set_config('request.jwt.claim.role','anon',true);
    PERFORM set_config('request.jwt.claim.sub','',true);
    FOREACH spec SLICE 1 IN ARRAY ARRAY[
      ARRAY['job_applications','applied_at'],ARRAY['support_tickets','created_at'],
      ARRAY['survey_responses','submitted_at'],ARRAY['calculator_ai_logs','created_at'],
      ARRAY['calculator_leads','created_at'],ARRAY['reviews','created_at'],
      ARRAY['leads','created_at'],ARRAY['event_registrations','created_at']]
    LOOP
      EXECUTE format('CREATE TEMP TABLE %I (%I timestamptz,attended boolean)',spec[1],spec[2]);
      EXECUTE format('CREATE TRIGGER record_clock BEFORE INSERT ON %I FOR EACH ROW EXECUTE FUNCTION public.record_public_submission_time(%L)',spec[1],spec[2]);
      EXECUTE format('INSERT INTO %I (%I,attended) VALUES(''2000-01-01'',true)',spec[1],spec[2]);
      EXECUTE format('SELECT %I FROM pg_temp.%I',spec[2],spec[1]) INTO actual;
      IF actual < now()-interval '1 minute' THEN RAISE EXCEPTION 'Backdated %',spec[1]; END IF;
    END LOOP;
    IF (SELECT attended FROM pg_temp.event_registrations) THEN RAISE EXCEPTION 'Public attendance was trusted'; END IF;
    IF has_function_privilege('anon','public.remove_like(text,uuid,text)','EXECUTE') OR has_function_privilege('authenticated','public.remove_like(text,uuid,text)','EXECUTE') THEN RAISE EXCEPTION 'Legacy unowned unlike remains callable'; END IF;
    SELECT id INTO target FROM public.articles WHERE status='published' ORDER BY id LIMIT 1;
    IF target IS NULL THEN RAISE EXCEPTION 'No published article for like check'; END IF;
    INSERT INTO public.polls(id,question,status) VALUES(poll_target,'Isolated ownership check','active');
    INSERT INTO public.surveys(id,title,status) VALUES(survey_target,'Isolated ownership check','active');
    FOREACH spec SLICE 1 IN ARRAY ARRAY[ARRAY['article',target::text],ARRAY['poll',poll_target::text],ARRAY['survey',survey_target::text]] LOOP
      PERFORM public.set_owned_like(spec[1],spec[2]::uuid,repeat('a',64),true);
      PERFORM public.set_owned_like(spec[1],spec[2]::uuid,repeat('b',64),false);
      IF NOT (public.get_like_state(spec[1],spec[2]::uuid,encode(extensions.digest(repeat('a',64),'sha256'),'hex'))->>'liked')::boolean THEN RAISE EXCEPTION 'Wrong owner removed a % like',spec[1]; END IF;
      PERFORM public.set_owned_like(spec[1],spec[2]::uuid,repeat('a',64),false);
      IF (public.get_like_state(spec[1],spec[2]::uuid,encode(extensions.digest(repeat('a',64),'sha256'),'hex'))->>'liked')::boolean THEN RAISE EXCEPTION 'Owner could not remove % like',spec[1]; END IF;
    END LOOP;
    RAISE SQLSTATE 'ZX002' USING MESSAGE='All public date, attendance and like ownership checks passed';
  EXCEPTION WHEN SQLSTATE 'ZX002' THEN RAISE NOTICE 'Public date, attendance and three-format ownership checks passed; all fixtures rolled back'; END;
END $$;
