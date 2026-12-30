CREATE TABLE public.dashboard_initial_collection_staging (source_id text PRIMARY KEY, payload jsonb NOT NULL);
GRANT ALL ON public.dashboard_initial_collection_staging TO service_role;
ALTER TABLE public.dashboard_initial_collection_staging ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.dashboard_initial_collection_staging IS 'Private staging for the supervised initial source reconciliation; no visitor or authenticated access.';