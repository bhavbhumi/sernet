CREATE TABLE public.dashboard_collection_sources (id text PRIMARY KEY, title text NOT NULL, dashboard text NOT NULL, status text NOT NULL DEFAULT 'pending', detail text NOT NULL DEFAULT '', checked_at timestamptz, content_hash text, etag text, last_modified text);
CREATE TABLE public.dashboard_collection_runs (id uuid PRIMARY KEY, started_at timestamptz NOT NULL DEFAULT now(), completed_at timestamptz, summary jsonb NOT NULL DEFAULT '{}');
CREATE TABLE public.dashboard_collection_batches (run_id uuid NOT NULL REFERENCES public.dashboard_collection_runs(id), source_id text NOT NULL REFERENCES public.dashboard_collection_sources(id), status text NOT NULL, inserted integer NOT NULL DEFAULT 0, skipped integer NOT NULL DEFAULT 0, held integer NOT NULL DEFAULT 0, detail text NOT NULL DEFAULT '', PRIMARY KEY(run_id,source_id));
CREATE INDEX dashboard_collection_batches_source_idx ON public.dashboard_collection_batches(source_id);
CREATE TABLE public.dashboard_collection_candidates (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), run_id uuid NOT NULL REFERENCES public.dashboard_collection_runs(id), source_id text NOT NULL REFERENCES public.dashboard_collection_sources(id), observation jsonb NOT NULL, previous_observation jsonb, reason text NOT NULL, status text NOT NULL DEFAULT 'pending', decision_note text, decided_by uuid, decided_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(source_id,observation));
CREATE INDEX dashboard_collection_candidates_run_idx ON public.dashboard_collection_candidates(run_id);
CREATE INDEX dashboard_collection_candidates_status_idx ON public.dashboard_collection_candidates(status,created_at DESC);
CREATE TABLE public.dashboard_observation_revisions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), candidate_id uuid NOT NULL REFERENCES public.dashboard_collection_candidates(id), previous_observation jsonb NOT NULL, replacement_observation jsonb NOT NULL, reviewed_by uuid NOT NULL, review_note text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX dashboard_observation_revisions_candidate_idx ON public.dashboard_observation_revisions(candidate_id);
GRANT SELECT ON public.dashboard_collection_sources,public.dashboard_collection_runs,public.dashboard_collection_batches,public.dashboard_collection_candidates,public.dashboard_observation_revisions TO authenticated;
GRANT ALL ON public.dashboard_collection_sources,public.dashboard_collection_runs,public.dashboard_collection_batches,public.dashboard_collection_candidates,public.dashboard_observation_revisions TO service_role;
ALTER TABLE public.dashboard_collection_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dashboard_collection_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dashboard_collection_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dashboard_collection_candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dashboard_observation_revisions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Administrators read collection sources" ON public.dashboard_collection_sources FOR SELECT TO authenticated USING ((select public.is_admin((select auth.uid()))));
CREATE POLICY "Administrators read collection runs" ON public.dashboard_collection_runs FOR SELECT TO authenticated USING ((select public.is_admin((select auth.uid()))));
CREATE POLICY "Administrators read collection batches" ON public.dashboard_collection_batches FOR SELECT TO authenticated USING ((select public.is_admin((select auth.uid()))));
CREATE POLICY "Administrators read collection candidates" ON public.dashboard_collection_candidates FOR SELECT TO authenticated USING ((select public.is_admin((select auth.uid()))));
CREATE POLICY "Administrators read observation revisions" ON public.dashboard_observation_revisions FOR SELECT TO authenticated USING ((select public.is_admin((select auth.uid()))));
INSERT INTO public.dashboard_collection_sources(id,title,dashboard) VALUES ('amfi-mf','AMFI monthly MF industry and categories','Funds'),('amfi-sif','AMFI monthly SIF industry and strategies','Funds'),('amfi-sip','AMFI SIP participation and contributions','Funds'),('ecb','ECB weekly currency references','Markets'),('nse-indices','NSE weekly cash and sector indices','Markets'),('cga','CGA monthly government accounts','Macro'),('fed','Federal Reserve policy decisions','Macro'),('mospi','MoSPI CPI, IIP and GDP/GVA','Macro'),('oea','OEA WPI and core industries','Macro'),('commerce','Commerce goods/services trade','Macro'),('rbi','RBI policy, reserves, BoP, debt and HPI','Macro / Markets'),('market-other','BSE, FII/DII, F&O, debt and commodity sources','Markets'),('fund-portfolios','MF sector allocation and stock-level portfolios','Funds'),('swp-stp','Separate SWP/STP industry statistics','Funds');
CREATE FUNCTION public.reconcile_dashboard_batch(_run uuid,_source text,_rows jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r jsonb; old jsonb; n integer:=0; s integer:=0; h integer:=0; p date; rd date; v numeric; u text; m text; url text; hostname text; allowed boolean;
BEGIN
 IF EXISTS(SELECT 1 FROM dashboard_collection_batches WHERE run_id=_run AND source_id=_source) THEN RETURN (SELECT jsonb_build_object('inserted',inserted,'skipped',skipped,'held',held) FROM dashboard_collection_batches WHERE run_id=_run AND source_id=_source); END IF;
 IF jsonb_typeof(_rows)<>'array' OR jsonb_array_length(_rows)>240 THEN RAISE EXCEPTION 'Invalid source batch size'; END IF;
 IF NOT EXISTS(SELECT 1 FROM dashboard_collection_sources WHERE id=_source) THEN RAISE EXCEPTION 'Unknown source'; END IF;
 FOR r IN SELECT value FROM jsonb_array_elements(_rows) LOOP
  m:=r->>'metric'; u:=r->>'unit'; url:=r->>'source_url'; p:=(r->>'period_end')::date; rd:=(r->>'release_date')::date; v:=(r->>'value')::numeric;
  hostname:=substring(url from '^https://([^/]+)');
  IF m IS NULL OR p IS NULL OR rd IS NULL OR v IS NULL OR v::text IN ('NaN','Infinity','-Infinity') OR rd>current_date OR p>current_date OR (rd<p AND m NOT IN ('repo','sdf','msf','crr','slr','us_lower','us_upper')) OR (r->>'verified_on') IS NULL OR (r->>'verified_on')::date<>current_date OR coalesce(r->>'period_label','')='' OR coalesce(r->>'source_name','')='' OR NOT EXISTS(SELECT 1 FROM dashboard_observations WHERE metric=m AND unit=u) THEN RAISE EXCEPTION 'Incomplete, future, unknown or inconsistent observation'; END IF;
  allowed:=CASE _source WHEN 'amfi-mf' THEN hostname='portal.amfiindia.com' AND m LIKE 'mf_%' WHEN 'amfi-sif' THEN hostname='portal.amfiindia.com' AND m LIKE 'sif_%' WHEN 'amfi-sip' THEN hostname IN ('www.amfiindia.com','portal.amfiindia.com') AND m LIKE 'sip_%' WHEN 'ecb' THEN hostname='www.ecb.europa.eu' AND m LIKE 'market_ecb_weekly_%' WHEN 'nse-indices' THEN hostname='nsearchives.nseindia.com' AND m IN ('market_nifty50','market_nifty500','market_sector_bank','market_sector_it','market_sector_auto','market_sector_fmcg','market_sector_metal','market_sector_pharma','market_sector_realty','market_sector_energy') WHEN 'cga' THEN hostname IN ('cga.nic.in','cga.gov.in') AND m IN ('fiscal_deficit','fiscal_target','revenue_receipts','tax_receipts','nontax_receipts','nondebt_receipts','revenue_expenditure','capital_expenditure','interest_payments') WHEN 'fed' THEN hostname='www.federalreserve.gov' AND m IN ('us_lower','us_upper') ELSE false END;
  IF allowed IS DISTINCT FROM true THEN RAISE EXCEPTION 'Source or metric outside certified mapping'; END IF;
  SELECT to_jsonb(d)-'id' INTO old FROM dashboard_observations d WHERE metric=m AND period_end=p FOR UPDATE;
  IF old IS NOT NULL AND (old->>'value')::numeric=v AND old->>'unit'=u THEN s:=s+1;
  ELSIF old IS NOT NULL THEN
   INSERT INTO dashboard_collection_candidates(run_id,source_id,observation,previous_observation,reason) VALUES(_run,_source,r,old,'Official-source revision or conflicting stored value: administrator reconciliation required') ON CONFLICT(source_id,observation) DO NOTHING; h:=h+1;
  ELSE
   INSERT INTO dashboard_observations(metric,period_end,period_label,value,unit,release_date,source_name,source_url,note,verified_on) VALUES(m,p,r->>'period_label',v,u,rd,r->>'source_name',url,coalesce(r->>'note',''),current_date); n:=n+1;
  END IF;
 END LOOP;
 INSERT INTO dashboard_collection_batches(run_id,source_id,status,inserted,skipped,held) VALUES(_run,_source,CASE WHEN h>0 THEN 'review' ELSE 'reconciled' END,n,s,h);
 RETURN jsonb_build_object('inserted',n,'skipped',s,'held',h);
END $$;
REVOKE ALL ON FUNCTION public.reconcile_dashboard_batch(uuid,text,jsonb) FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.reconcile_dashboard_batch(uuid,text,jsonb) TO service_role;
CREATE FUNCTION public.review_dashboard_candidate(_id uuid,_approve boolean,_note text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE c dashboard_collection_candidates; old jsonb; r jsonb;
BEGIN
 IF NOT public.is_admin(auth.uid()) THEN RAISE EXCEPTION 'Administrator required'; END IF;
 IF length(trim(coalesce(_note,'')))<10 THEN RAISE EXCEPTION 'Provide a genuine reconciliation note'; END IF;
 SELECT * INTO c FROM dashboard_collection_candidates WHERE id=_id FOR UPDATE;
 IF NOT FOUND OR c.status<>'pending' THEN RAISE EXCEPTION 'Candidate is no longer pending'; END IF;
 IF _approve THEN
  r:=c.observation;
  SELECT to_jsonb(d)-'id' INTO old FROM dashboard_observations d WHERE metric=r->>'metric' AND period_end=(r->>'period_end')::date FOR UPDATE;
  IF old IS DISTINCT FROM c.previous_observation THEN RAISE EXCEPTION 'Published figure changed: recollect and review again'; END IF;
  INSERT INTO dashboard_observation_revisions(candidate_id,previous_observation,replacement_observation,reviewed_by,review_note) VALUES(c.id,old,r,auth.uid(),trim(_note));
  UPDATE dashboard_observations SET value=(r->>'value')::numeric,unit=r->>'unit',period_label=r->>'period_label',release_date=(r->>'release_date')::date,source_name=r->>'source_name',source_url=r->>'source_url',note=coalesce(r->>'note','')||' | Reviewed source revision: '||trim(_note),verified_on=current_date WHERE metric=r->>'metric' AND period_end=(r->>'period_end')::date;
 END IF;
 UPDATE dashboard_collection_candidates SET status=CASE WHEN _approve THEN 'approved' ELSE 'rejected' END,decision_note=trim(_note),decided_by=auth.uid(),decided_at=now() WHERE id=_id;
END $$;
REVOKE ALL ON FUNCTION public.review_dashboard_candidate(uuid,boolean,text) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.review_dashboard_candidate(uuid,boolean,text) TO authenticated;