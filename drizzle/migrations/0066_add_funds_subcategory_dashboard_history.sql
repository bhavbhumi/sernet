CREATE OR REPLACE VIEW public.funds_dashboard_history
WITH (security_invoker = true) AS
SELECT id, metric, period_end, period_label, value, unit, release_date,
       source_name, source_url, note, verified_on
FROM (
  SELECT d.id, d.metric, d.period_end, d.period_label, d.value, d.unit,
         d.release_date, d.source_name, d.source_url, d.note, d.verified_on,
         row_number() OVER (
           PARTITION BY d.metric
           ORDER BY d.period_end DESC, d.id DESC
         ) AS rn
  FROM public.dashboard_observations d
  WHERE d.verified_on IS NOT NULL
    AND (
      d.metric = ANY (ARRAY[
        'mf_aaum','mf_aum','mf_debt_aum','mf_debt_flow','mf_equity_aum',
        'mf_equity_flow','mf_etf_aum','mf_etf_flow','mf_folios','mf_hybrid_aum',
        'mf_hybrid_flow','mf_index_aum','mf_index_flow','mf_net_flow','mf_schemes',
        'sif_aum','sif_debt_aum','sif_debt_flow','sif_debt_schemes',
        'sif_equity_aum','sif_equity_flow','sif_equity_schemes','sif_folios',
        'sif_hybrid_aum','sif_hybrid_flow','sif_hybrid_schemes','sif_net_flow',
        'sif_schemes','sip_accounts','sip_aum','sip_contributing_accounts',
        'sip_contribution','sip_discontinued','sip_new'
      ])
      OR starts_with(d.metric, 'mf_eq_')
      OR d.metric ~ '^mf_etf_(gold|equity|silver)_(flow|aum|folios)$'
    )
) history
WHERE rn <= 24;

GRANT SELECT ON public.funds_dashboard_history TO anon, authenticated;
GRANT ALL ON public.funds_dashboard_history TO service_role;
COMMENT ON VIEW public.funds_dashboard_history IS 'Verified public Funds observations, security invoker, at most 24 reporting periods per supported Mutual Fund, SIP, SIF, equity-subcategory or separated ETF metric. Monthly frequencies, classification changes and published units remain distinct.';