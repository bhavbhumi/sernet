CREATE TABLE public.dashboard_fund_portfolio_candidates (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 scheme_key text NOT NULL,
 period_end date NOT NULL,
 old_snapshot jsonb NOT NULL,
 proposed_snapshot jsonb NOT NULL,
 source_url text NOT NULL CHECK(source_url ~ '^https://'),
 checked_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(scheme_key,period_end,source_url)
);
CREATE INDEX dashboard_fund_portfolio_candidates_period_idx ON public.dashboard_fund_portfolio_candidates(period_end DESC);
GRANT SELECT ON public.dashboard_fund_portfolio_candidates TO authenticated;
GRANT ALL ON public.dashboard_fund_portfolio_candidates TO service_role;
ALTER TABLE public.dashboard_fund_portfolio_candidates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Administrators inspect portfolio revisions" ON public.dashboard_fund_portfolio_candidates FOR SELECT TO authenticated USING(public.is_admin(auth.uid()));