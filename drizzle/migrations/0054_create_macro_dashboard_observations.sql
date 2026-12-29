CREATE TABLE public.dashboard_observations (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 metric text NOT NULL CHECK (metric ~ '^[a-z_]+$'),
 period_end date NOT NULL,
 period_label text NOT NULL,
 value numeric NOT NULL,
 unit text NOT NULL DEFAULT '%',
 release_date date NOT NULL,
 source_name text NOT NULL,
 source_url text NOT NULL CHECK (source_url ~ '^https://'),
 note text NOT NULL DEFAULT '',
 verified_on date,
 UNIQUE(metric, period_end),
 CHECK (release_date >= period_end),
 CHECK (verified_on IS NULL OR verified_on >= release_date)
);
GRANT SELECT ON public.dashboard_observations TO anon, authenticated;
GRANT ALL ON public.dashboard_observations TO service_role;
ALTER TABLE public.dashboard_observations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reads verified dashboard figures" ON public.dashboard_observations FOR SELECT TO anon, authenticated USING (verified_on IS NOT NULL);
CREATE INDEX dashboard_observations_verified_period_idx ON public.dashboard_observations (period_end DESC, metric) WHERE verified_on IS NOT NULL;
COMMENT ON TABLE public.dashboard_observations IS 'Verified official-source dashboard observations. No public write path. Initial Macro pilot; automation and article retirement are separate stages.';
INSERT INTO public.dashboard_observations(metric,period_end,period_label,value,release_date,source_name,source_url,note,verified_on) VALUES
('cpi','2026-10-31','Oct 2026',6.09,'2026-12-14','MoSPI / NSO','https://www.mospi.gov.in/uploads/latestreleasesfiles/1797245162241-Press%20Release%20of%20CPI%20for%20November%202026.pdf','Year-on-year inflation; final. CPI base 2024=100.','2026-12-29'),
('cpi','2026-11-30','Nov 2026',6.17,'2026-12-14','MoSPI / NSO','https://www.mospi.gov.in/uploads/latestreleasesfiles/1797245162241-Press%20Release%20of%20CPI%20for%20November%202026.pdf','Year-on-year inflation; provisional. CPI base 2024=100.','2026-12-29'),
('food','2026-10-31','Oct 2026',8.94,'2026-12-14','MoSPI / NSO','https://www.mospi.gov.in/uploads/latestreleasesfiles/1797245162241-Press%20Release%20of%20CPI%20for%20November%202026.pdf','CFPI year-on-year inflation; final.','2026-12-29'),
('food','2026-11-30','Nov 2026',9.04,'2026-12-14','MoSPI / NSO','https://www.mospi.gov.in/uploads/latestreleasesfiles/1797245162241-Press%20Release%20of%20CPI%20for%20November%202026.pdf','CFPI year-on-year inflation; provisional.','2026-12-29'),
('rural_cpi','2026-11-30','Nov 2026',6.74,'2026-12-14','MoSPI / NSO','https://www.mospi.gov.in/uploads/latestreleasesfiles/1797245162241-Press%20Release%20of%20CPI%20for%20November%202026.pdf','Rural year-on-year inflation; provisional.','2026-12-29'),
('urban_cpi','2026-11-30','Nov 2026',5.46,'2026-12-14','MoSPI / NSO','https://www.mospi.gov.in/uploads/latestreleasesfiles/1797245162241-Press%20Release%20of%20CPI%20for%20November%202026.pdf','Urban year-on-year inflation; provisional.','2026-12-29'),
('gdp','2025-09-30','Q2 FY2025–26',8.1,'2026-11-30','MoSPI / NSO','https://mospi.gov.in/uploads/latestreleasesfiles/1796035596614-Press%20Note%20on%20GDP%20Estimates%20for%20Q2%202026-27.pdf','Real GDP year-on-year growth, same quarter previous year, as reported in November 2026 release. Base 2022–23.','2026-12-29'),
('gdp','2026-09-30','Q2 FY2026–27',7.9,'2026-11-30','MoSPI / NSO','https://mospi.gov.in/uploads/latestreleasesfiles/1796035596614-Press%20Note%20on%20GDP%20Estimates%20for%20Q2%202026-27.pdf','Real GDP year-on-year growth; constant 2022–23 prices.','2026-12-29'),
('primary_gva','2026-09-30','Q2 FY2026–27',1.2,'2026-11-30','MoSPI / NSO','https://mospi.gov.in/uploads/latestreleasesfiles/1796035596614-Press%20Note%20on%20GDP%20Estimates%20for%20Q2%202026-27.pdf','Primary-sector real GVA year-on-year growth; not contribution to GDP growth.','2026-12-29'),
('secondary_gva','2026-09-30','Q2 FY2026–27',9.6,'2026-11-30','MoSPI / NSO','https://mospi.gov.in/uploads/latestreleasesfiles/1796035596614-Press%20Note%20on%20GDP%20Estimates%20for%20Q2%202026-27.pdf','Secondary-sector real GVA year-on-year growth; not contribution to GDP growth.','2026-12-29'),
('tertiary_gva','2026-09-30','Q2 FY2026–27',8.8,'2026-11-30','MoSPI / NSO','https://mospi.gov.in/uploads/latestreleasesfiles/1796035596614-Press%20Note%20on%20GDP%20Estimates%20for%20Q2%202026-27.pdf','Tertiary-sector real GVA year-on-year growth; not contribution to GDP growth.','2026-12-29'),
('iip','2026-10-31','Oct 2026',13.2,'2026-12-28','MoSPI / NSO','https://mospi.gov.in/themes/product/54-index-of-industrial-production','Year-on-year IIP growth; October quick estimate cited on the official November release page. Base 2022–23.','2026-12-29'),
('iip','2026-11-30','Nov 2026',2.8,'2026-12-28','MoSPI / NSO','https://mospi.gov.in/themes/product/54-index-of-industrial-production','Year-on-year IIP growth; quick estimate. Base 2022–23.','2026-12-29'),
('mining_iip','2026-11-30','Nov 2026',-4.7,'2026-12-28','MoSPI / NSO','https://mospi.gov.in/themes/product/54-index-of-industrial-production','Mining and quarrying IIP year-on-year growth; quick estimate.','2026-12-29'),
('manufacturing_iip','2026-11-30','Nov 2026',2.8,'2026-12-28','MoSPI / NSO','https://mospi.gov.in/themes/product/54-index-of-industrial-production','Manufacturing IIP year-on-year growth; quick estimate.','2026-12-29'),
('electricity_iip','2026-11-30','Nov 2026',9.8,'2026-12-28','MoSPI / NSO','https://mospi.gov.in/themes/product/54-index-of-industrial-production','Electricity and gas supply IIP year-on-year growth; quick estimate.','2026-12-29'),
('water_iip','2026-11-30','Nov 2026',5.1,'2026-12-28','MoSPI / NSO','https://mospi.gov.in/themes/product/54-index-of-industrial-production','Water supply, sewerage and waste management IIP year-on-year growth; quick estimate.','2026-12-29'),
('repo','2026-12-04','4 Dec 2026',6.0,'2026-12-04','Reserve Bank of India','https://www.rbi.org.in/Scripts/NotificationUser.aspx?Id=13775','Effective from 4 December 2026; increased by 50 basis points from 5.50%. Not a lending or deposit offer.','2026-12-29'),
('sdf','2026-12-04','4 Dec 2026',5.75,'2026-12-04','Reserve Bank of India','https://www.rbi.org.in/Scripts/NotificationUser.aspx?Id=13775','Standing deposit facility, effective 4 December 2026.','2026-12-29'),
('msf','2026-12-04','4 Dec 2026',6.25,'2026-12-04','Reserve Bank of India','https://www.rbi.org.in/Scripts/NotificationUser.aspx?Id=13775','Marginal standing facility, effective 4 December 2026.','2026-12-29');