CREATE OR REPLACE FUNCTION public.validate_fund_portfolio() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
DECLARE h jsonb; seen text[] := '{}'; hostname text;
BEGIN
 hostname := lower(substring(NEW.source_url from '^https://([^/:?#]+)'));
 IF hostname IS NULL OR hostname NOT IN ('www.hdfcfund.com','files.hdfcfund.com','www.sbimf.com','www.icicipruamc.com','mf.nipponindiaim.com','www.nipponindiamf.com','mutualfund.adityabirlacapital.com','www.heliosmf.in','portal.amfiindia.com','www.dspim.com','amc.ppfas.com') THEN RAISE EXCEPTION 'Unapproved portfolio source'; END IF;
 IF NEW.verified_on > CURRENT_DATE OR NEW.period_end > CURRENT_DATE THEN RAISE EXCEPTION 'Future portfolio date'; END IF;
 FOR h IN SELECT value FROM jsonb_array_elements(NEW.holdings) LOOP
  IF h->>'isin' IS NULL OR h->>'isin' !~ '^[A-Z]{2}[A-Z0-9]{9}[0-9]$' OR coalesce(length(h->>'name'),0)=0 OR coalesce(length(h->>'sector'),0)=0 OR jsonb_typeof(h->'quantity') IS DISTINCT FROM 'number' OR jsonb_typeof(h->'weight') IS DISTINCT FROM 'number' THEN RAISE EXCEPTION 'Incomplete equity holding'; END IF;
  IF (h->>'quantity')::numeric < 0 OR (h->>'quantity')::numeric != trunc((h->>'quantity')::numeric) OR (h->>'weight')::numeric < 0 OR (h->>'weight')::numeric > 100 OR h->>'isin'=ANY(seen) THEN RAISE EXCEPTION 'Invalid or duplicate equity holding'; END IF;
  seen := array_append(seen,h->>'isin');
 END LOOP;
 IF (SELECT sum((value->>'weight')::numeric) FROM jsonb_array_elements(NEW.holdings)) > 100.5 THEN RAISE EXCEPTION 'Equity weights do not reconcile'; END IF;
 IF TG_OP='UPDATE' AND NEW IS DISTINCT FROM OLD THEN RAISE EXCEPTION 'Portfolio corrections require explicit reconciliation; existing snapshot is immutable'; END IF;
 RETURN NEW;
END $$;