CREATE OR REPLACE VIEW public.markets_dashboard_history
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
    AND d.metric = ANY (ARRAY[
      'market_tbill91', 'market_tbill182', 'market_tbill364',
      'market_gsec10', 'market_call', 'market_crude', 'market_gold',
      'market_silver', 'market_brent_weekly', 'market_ecb_inr',
      'market_ecb_usd', 'market_ecb_gbp', 'market_ecb_jpy',
      'market_ecb_chf', 'market_ecb_weekly_inr', 'market_ecb_weekly_usd',
      'market_ecb_weekly_gbp', 'market_ecb_weekly_jpy',
      'market_ecb_weekly_chf', 'market_nifty50', 'market_nifty500',
      'market_sensex', 'market_nifty_futures',
      'market_fo_index_futures_volume', 'market_fo_index_futures_oi',
      'market_fo_stock_futures_volume', 'market_fo_stock_futures_oi',
      'market_fo_index_options_volume', 'market_fo_index_options_oi',
      'market_fo_stock_options_volume', 'market_fo_stock_options_oi',
      'market_fii_net', 'market_dii_net',
      'market_sector_bank', 'market_sector_it', 'market_sector_auto',
      'market_sector_fmcg', 'market_sector_pharma', 'market_sector_realty',
      'market_sector_metal', 'market_sector_energy',
      'market_ois_3m', 'market_ois_1y', 'market_ois_5y',
      'market_agriculture_index', 'market_energy_index', 'market_metals_index',
      'market_re_hpi', 'market_re_hpi_yoy', 'market_re_nbfc_credit_yoy'
    ])
) history
WHERE rn <= 24;