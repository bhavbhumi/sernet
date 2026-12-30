CREATE UNIQUE INDEX dashboard_candidate_vintage_key ON public.dashboard_collection_candidates(source_id,md5((observation-'verified_on'-'note')::text));
CREATE OR REPLACE FUNCTION public.validate_dashboard_release_date() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ DECLARE host text; BEGIN
 IF NEW.release_date<NEW.period_end OR NEW.release_date>current_date OR NEW.period_end>current_date THEN RAISE EXCEPTION 'Invalid source publication date'; END IF;
 host:=substring(NEW.evidence_url from '^https://([^/]+)');
 IF (NEW.source_id IN ('amfi-mf','amfi-sif') AND host NOT IN ('www.amfiindia.com','portal.amfiindia.com')) OR (NEW.source_id='cga' AND host NOT IN ('cga.nic.in','cga.gov.in')) OR NEW.source_id NOT IN ('amfi-mf','amfi-sif','cga') THEN RAISE EXCEPTION 'Official source evidence required'; END IF;
 RETURN NEW; END $$;
CREATE OR REPLACE FUNCTION public.reconcile_dashboard_batch(_run uuid,_source text,_rows jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r jsonb; old jsonb; n integer:=0; s integer:=0; h integer:=0; p date; rd date; v numeric; u text; m text; url text; hostname text; allowed boolean;
BEGIN
 IF EXISTS(SELECT 1 FROM dashboard_collection_batches WHERE run_id=_run AND source_id=_source) THEN RETURN (SELECT jsonb_build_object('inserted',inserted,'skipped',skipped,'held',held) FROM dashboard_collection_batches WHERE run_id=_run AND source_id=_source); END IF;
 IF jsonb_typeof(_rows)<>'array' OR jsonb_array_length(_rows)>240 THEN RAISE EXCEPTION 'Invalid source batch size'; END IF;
 IF NOT EXISTS(SELECT 1 FROM dashboard_collection_sources WHERE id=_source) THEN RAISE EXCEPTION 'Unknown source'; END IF;
 FOR r IN SELECT value FROM jsonb_array_elements(_rows) LOOP
  m:=r->>'metric'; u:=r->>'unit'; url:=r->>'source_url'; p:=(r->>'period_end')::date; rd:=(r->>'release_date')::date; v:=(r->>'value')::numeric;
  hostname:=substring(url from '^https://([^/]+)');
  IF m IS NULL OR p IS NULL OR rd IS NULL OR v IS NULL OR v::text IN ('NaN','Infinity','-Infinity') OR rd>current_date OR p>current_date OR (rd<p AND m NOT IN ('repo','sdf','msf','crr','slr','us_lower','us_upper')) OR (r->>'verified_on') IS NULL OR (r->>'verified_on')::date<>current_date OR coalesce(r->>'period_label','')='' OR coalesce(r->>'source_name','')='' OR NOT EXISTS(SELECT 1 FROM dashboard_observations WHERE metric=m AND unit=u) THEN RAISE EXCEPTION 'Incomplete, future, unknown or inconsistent observation'; END IF;
  allowed:=CASE _source WHEN 'amfi-mf' THEN hostname='portal.amfiindia.com' AND m LIKE 'mf_%' WHEN 'amfi-sif' THEN hostname='portal.amfiindia.com' AND m LIKE 'sif_%' WHEN 'amfi-sip' THEN hostname IN ('www.amfiindia.com','portal.amfiindia.com') AND m LIKE 'sip_%' WHEN 'ecb' THEN hostname='www.ecb.europa.eu' AND m LIKE 'market_ecb_weekly_%' WHEN 'nse-indices' THEN hostname='nsearchives.nseindia.com' AND m IN ('market_nifty50','market_nifty500','market_sector_bank','market_sector_it','market_sector_auto','market_sector_fmcg','market_sector_metal','market_sector_pharma','market_sector_realty','market_sector_energy') WHEN 'cga' THEN hostname IN ('cga.nic.in','cga.gov.in') AND m IN ('fiscal_deficit','fiscal_target','revenue_receipts','tax_receipts','nontax_receipts','nondebt_receipts','revenue_expenditure','capital_expenditure','interest_payments') WHEN 'eia' THEN hostname='www.eia.gov' AND m='market_brent_weekly' WHEN 'worldbank' THEN hostname='thedocs.worldbank.org' AND m IN ('market_crude','market_gold','market_silver','market_energy_index','market_agriculture_index','market_metals_index') WHEN 'rbi' THEN hostname='www.rbi.org.in' AND m IN ('repo','sdf','msf','forex') WHEN 'mospi' THEN hostname='www.mospi.gov.in' AND m IN ('cpi','food','rural_cpi','urban_cpi','iip','mining_iip','manufacturing_iip','electricity_iip','water_iip','gdp','nominal_gdp','real_gva','nominal_gva','primary_gva','secondary_gva','tertiary_gva') WHEN 'commerce' THEN hostname='www.commerce.gov.in' AND m IN ('goods_exports','goods_imports','services_exports','services_imports','trade_balance') WHEN 'fed' THEN hostname='www.federalreserve.gov' AND m IN ('us_lower','us_upper') ELSE false END;
  IF v < 0 AND (m ~ '(aum|folios|accounts|schemes)$' OR m LIKE 'market_ecb_weekly_%' OR m IN ('repo','sdf','msf','crr','slr','us_lower','us_upper','forex','market_crude','market_gold','market_silver','market_brent_weekly')) THEN RAISE EXCEPTION 'Negative stock, count or price'; END IF;
  IF allowed IS DISTINCT FROM true THEN RAISE EXCEPTION 'Source or metric outside certified mapping'; END IF;
  SELECT to_jsonb(d)-'id' INTO old FROM dashboard_observations d WHERE metric=m AND period_end=p FOR UPDATE;
  IF old IS NOT NULL AND abs((old->>'value')::numeric-v)<0.000001 AND old->>'unit'=u THEN s:=s+1;
  ELSIF old IS NOT NULL THEN
   INSERT INTO dashboard_collection_candidates(run_id,source_id,observation,previous_observation,reason) VALUES(_run,_source,r,old,'Official-source revision or conflicting stored value: administrator reconciliation required') ON CONFLICT DO NOTHING; h:=h+1;
  ELSE
   INSERT INTO dashboard_observations(metric,period_end,period_label,value,unit,release_date,source_name,source_url,note,verified_on) VALUES(m,p,r->>'period_label',v,u,rd,r->>'source_name',url,coalesce(r->>'note',''),current_date); n:=n+1;
  END IF;
 END LOOP;
 INSERT INTO dashboard_collection_batches(run_id,source_id,status,inserted,skipped,held) VALUES(_run,_source,CASE WHEN h>0 THEN 'review' ELSE 'reconciled' END,n,s,h);
 RETURN jsonb_build_object('inserted',n,'skipped',s,'held',h);
END $$;
