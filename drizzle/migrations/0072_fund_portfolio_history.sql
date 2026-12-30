CREATE TABLE public.dashboard_fund_portfolios (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 amc text NOT NULL,
 scheme_key text NOT NULL CHECK (scheme_key ~ '^[a-z0-9-]{1,100}$'),
 scheme_name text NOT NULL,
 period_end date NOT NULL CHECK (period_end = (date_trunc('month', period_end) + interval '1 month - 1 day')::date),
 source_url text NOT NULL CHECK (source_url ~ '^https://'),
 source_name text NOT NULL,
 published_on date,
 verified_on date NOT NULL CHECK (verified_on >= period_end),
 note text NOT NULL,
 holdings jsonb NOT NULL CHECK (jsonb_typeof(holdings)='array' AND jsonb_array_length(holdings) BETWEEN 1 AND 500),
 UNIQUE(scheme_key,period_end),
 CHECK (published_on IS NULL OR (published_on >= period_end AND published_on <= verified_on))
);
CREATE INDEX dashboard_fund_portfolios_period_idx ON public.dashboard_fund_portfolios(period_end DESC,scheme_key);
GRANT SELECT ON public.dashboard_fund_portfolios TO anon,authenticated;
GRANT ALL ON public.dashboard_fund_portfolios TO service_role;
ALTER TABLE public.dashboard_fund_portfolios ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Verified equity portfolios are public" ON public.dashboard_fund_portfolios FOR SELECT TO anon,authenticated USING (verified_on IS NOT NULL);
CREATE FUNCTION public.validate_fund_portfolio() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
DECLARE h jsonb; seen text[] := '{}'; hostname text;
BEGIN
 hostname := lower(substring(NEW.source_url from '^https://([^/:?#]+)'));
 IF hostname IS NULL OR hostname NOT IN ('www.hdfcfund.com','files.hdfcfund.com','www.sbimf.com','www.icicipruamc.com','mf.nipponindiaim.com','www.nipponindiamf.com','mutualfund.adityabirlacapital.com','www.heliosmf.in','portal.amfiindia.com') THEN RAISE EXCEPTION 'Unapproved portfolio source'; END IF;
 IF NEW.verified_on > CURRENT_DATE OR NEW.period_end > CURRENT_DATE THEN RAISE EXCEPTION 'Future portfolio date'; END IF;
 FOR h IN SELECT value FROM jsonb_array_elements(NEW.holdings) LOOP
  IF h->>'isin' IS NULL OR h->>'isin' !~ '^[A-Z]{2}[A-Z0-9]{9}[0-9]$' OR coalesce(length(h->>'name'),0)=0 OR coalesce(length(h->>'sector'),0)=0 OR jsonb_typeof(h->'quantity') <> 'number' OR jsonb_typeof(h->'weight') <> 'number' THEN RAISE EXCEPTION 'Incomplete equity holding'; END IF;
  IF (h->>'quantity')::numeric < 0 OR (h->>'weight')::numeric < 0 OR (h->>'weight')::numeric > 100 OR h->>'isin'=ANY(seen) THEN RAISE EXCEPTION 'Invalid or duplicate equity holding'; END IF;
  seen := array_append(seen,h->>'isin');
 END LOOP;
 IF (SELECT sum((value->>'weight')::numeric) FROM jsonb_array_elements(NEW.holdings)) > 100.5 THEN RAISE EXCEPTION 'Equity weights do not reconcile'; END IF;
 IF TG_OP='UPDATE' AND NEW IS DISTINCT FROM OLD THEN RAISE EXCEPTION 'Portfolio corrections require explicit reconciliation; existing snapshot is immutable'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER validate_fund_portfolio BEFORE INSERT OR UPDATE ON public.dashboard_fund_portfolios FOR EACH ROW EXECUTE FUNCTION public.validate_fund_portfolio();