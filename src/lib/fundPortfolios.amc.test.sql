-- Read-only reconciliation: database aggregation must match source quantities,
-- deduplicate by ISIN and never introduce asset weights or more than three months.
WITH result AS (SELECT public.dashboard_fund_amc_history('DSP') AS data),
returned AS (
  SELECT (s->>'period_end')::date AS period_end, h->>'isin' AS isin,
    (h->>'quantity')::numeric AS quantity, h ? 'weight' AS invented_weight
  FROM result CROSS JOIN LATERAL jsonb_array_elements(data->'snapshots') s
    CROSS JOIN LATERAL jsonb_array_elements(s->'holdings') h
), expected AS (
  SELECT p.period_end, h->>'isin' AS isin, sum((h->>'quantity')::numeric) AS quantity
  FROM public.dashboard_fund_portfolios p
    CROSS JOIN LATERAL jsonb_array_elements(p.holdings) h
  WHERE p.amc='DSP' AND p.period_end IN (SELECT DISTINCT period_end FROM returned)
  GROUP BY p.period_end,h->>'isin' HAVING sum((h->>'quantity')::numeric)>0
)
SELECT NOT EXISTS (
  SELECT 1 FROM returned r FULL JOIN expected e USING (period_end,isin)
  WHERE r.quantity IS DISTINCT FROM e.quantity
) AS quantities_reconcile,
NOT EXISTS (SELECT 1 FROM returned WHERE invented_weight) AS no_invented_weights,
(SELECT count(DISTINCT period_end) FROM returned)=3 AS three_month_history,
(SELECT count(*) FROM returned)=(SELECT count(DISTINCT (period_end,isin)) FROM returned) AS unique_stocks;