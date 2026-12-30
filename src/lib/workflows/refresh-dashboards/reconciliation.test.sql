DO $$
-- Before running: set sernet.test_admin_id to the current temporary test administrator UUID.
DECLARE run uuid:=gen_random_uuid(); original jsonb; proposed jsonb; result jsonb; candidate uuid; denied boolean;
BEGIN
 BEGIN
  SELECT to_jsonb(d)-'id' INTO original FROM dashboard_observations d WHERE metric='market_ecb_weekly_usd' AND period_end='2026-12-24';
  IF original IS NULL THEN RAISE EXCEPTION 'Source fixture unavailable'; END IF;
  proposed:=original||jsonb_build_object('value',(original->>'value')::numeric+0.001,'verified_on',current_date);
  INSERT INTO dashboard_collection_runs(id) VALUES(run);
  result:=reconcile_dashboard_batch(run,'ecb',jsonb_build_array(proposed));
  IF result->>'held'<>'1' OR result->>'inserted'<>'0' THEN RAISE EXCEPTION 'Conflicting source figure was not held'; END IF;
  IF (SELECT to_jsonb(d)-'id' FROM dashboard_observations d WHERE metric='market_ecb_weekly_usd' AND period_end='2026-12-24') IS DISTINCT FROM original THEN RAISE EXCEPTION 'Held figure altered public data'; END IF;
  IF reconcile_dashboard_batch(run,'ecb',jsonb_build_array(proposed)) IS DISTINCT FROM result THEN RAISE EXCEPTION 'Batch retry was not idempotent'; END IF;
  SELECT id INTO candidate FROM dashboard_collection_candidates WHERE run_id=run;
  PERFORM set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000000","role":"authenticated"}',true);
  denied:=false;
  BEGIN PERFORM review_dashboard_candidate(candidate,true,'A genuine source review note'); EXCEPTION WHEN OTHERS THEN denied:=SQLERRM='Administrator required'; END;
  IF NOT denied THEN RAISE EXCEPTION 'Non-administrator review was not rejected'; END IF;
  IF current_setting('sernet.test_admin_id',true) IS NULL THEN RAISE EXCEPTION 'Set sernet.test_admin_id to a temporary test administrator'; END IF;
  PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',current_setting('sernet.test_admin_id'),'role','authenticated')::text,true);
  denied:=false;
  BEGIN PERFORM review_dashboard_candidate(candidate,true,''); EXCEPTION WHEN OTHERS THEN denied:=SQLERRM='Provide a genuine reconciliation note'; END;
  IF NOT denied THEN RAISE EXCEPTION 'Empty approval note was accepted'; END IF;
  PERFORM review_dashboard_candidate(candidate,true,'Rollback-only regression fixture: source reconciliation confirmed');
  IF NOT EXISTS(SELECT 1 FROM dashboard_observation_revisions WHERE candidate_id=candidate) OR NOT EXISTS(SELECT 1 FROM dashboard_collection_candidates WHERE id=candidate AND status='approved') THEN RAISE EXCEPTION 'Reviewed correction lacks immutable revision evidence'; END IF;
  RAISE EXCEPTION USING ERRCODE='P0002',MESSAGE='rollback passing regression fixtures';
 EXCEPTION WHEN SQLSTATE 'P0002' THEN NULL;
 END;
END $$;
