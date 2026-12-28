CREATE OR REPLACE FUNCTION public.record_public_submission_time() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF auth.role()='service_role' OR public.is_admin(auth.uid()) THEN RETURN NEW; END IF;
 NEW:=jsonb_populate_record(NEW,jsonb_build_object(TG_ARGV[0],now()));
 IF TG_TABLE_NAME='event_registrations' THEN NEW:=jsonb_populate_record(NEW,jsonb_build_object('attended',false)); END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.record_public_submission_time() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER record_application_time BEFORE INSERT ON public.job_applications FOR EACH ROW EXECUTE FUNCTION public.record_public_submission_time('applied_at');
CREATE TRIGGER record_ticket_time BEFORE INSERT ON public.support_tickets FOR EACH ROW EXECUTE FUNCTION public.record_public_submission_time('created_at');
CREATE TRIGGER record_survey_time BEFORE INSERT ON public.survey_responses FOR EACH ROW EXECUTE FUNCTION public.record_public_submission_time('submitted_at');
CREATE TRIGGER record_calculator_time BEFORE INSERT ON public.calculator_ai_logs FOR EACH ROW EXECUTE FUNCTION public.record_public_submission_time('created_at');
CREATE TRIGGER record_calculator_lead_time BEFORE INSERT ON public.calculator_leads FOR EACH ROW EXECUTE FUNCTION public.record_public_submission_time('created_at');
CREATE TRIGGER record_review_time BEFORE INSERT ON public.reviews FOR EACH ROW EXECUTE FUNCTION public.record_public_submission_time('created_at');
CREATE TRIGGER record_lead_time BEFORE INSERT ON public.leads FOR EACH ROW EXECUTE FUNCTION public.record_public_submission_time('created_at');
CREATE TRIGGER record_registration_time BEFORE INSERT ON public.event_registrations FOR EACH ROW EXECUTE FUNCTION public.record_public_submission_time('created_at');
DROP POLICY "Public can read survey questions" ON public.survey_questions;
CREATE POLICY "Public reads active survey questions" ON public.survey_questions FOR SELECT TO anon,authenticated USING (EXISTS(SELECT 1 FROM public.surveys s WHERE s.id=survey_id AND s.status='active'));
DROP POLICY "Public can read poll options" ON public.poll_options;
CREATE POLICY "Public reads active poll options" ON public.poll_options FOR SELECT TO anon,authenticated USING (EXISTS(SELECT 1 FROM public.polls p WHERE p.id=poll_id AND p.status='active'));
DROP POLICY "Public can read published KB articles" ON public.kb_articles;
CREATE POLICY "Public reads public published help" ON public.kb_articles FOR SELECT TO anon,authenticated USING(status='published' AND visibility='public');
DROP POLICY "Employees can view own payroll runs" ON public.payroll_runs;
CREATE VIEW public.employee_payroll_periods WITH(security_barrier=true) AS SELECT r.id,r.month,r.year,r.working_days FROM public.payroll_runs r WHERE public.is_admin(auth.uid()) OR EXISTS(SELECT 1 FROM public.payroll_entries e WHERE e.payroll_run_id=r.id AND e.employee_id=public.get_employee_id_for_user(auth.uid()));
REVOKE ALL ON public.employee_payroll_periods FROM PUBLIC,anon;
GRANT SELECT ON public.employee_payroll_periods TO authenticated,service_role;
REVOKE ALL ON FUNCTION public.remove_like(text,uuid,text) FROM PUBLIC,anon,authenticated;
COMMENT ON FUNCTION public.remove_like(text,uuid,text) IS 'DEPRECATED: use set_owned_like with a secret ownership token';
CREATE OR REPLACE FUNCTION public.set_owned_like(_kind text,_target uuid,_token text,_liked boolean) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,extensions AS $$
DECLARE fp text;
BEGIN
 IF _token IS NULL OR _token !~ '^[0-9a-f]{64}$' THEN RAISE EXCEPTION 'Invalid ownership token'; END IF;
 fp:=encode(extensions.digest(_token,'sha256'),'hex');
 IF _kind='article' AND EXISTS(SELECT 1 FROM public.articles WHERE id=_target AND status='published') THEN
  IF _liked THEN INSERT INTO public.article_likes(article_id,fingerprint) VALUES(_target,fp) ON CONFLICT DO NOTHING; ELSE DELETE FROM public.article_likes WHERE article_id=_target AND fingerprint=fp; END IF;
 ELSIF _kind='poll' AND EXISTS(SELECT 1 FROM public.polls WHERE id=_target AND status='active') THEN
  IF _liked THEN INSERT INTO public.poll_likes(poll_id,fingerprint) VALUES(_target,fp) ON CONFLICT DO NOTHING; ELSE DELETE FROM public.poll_likes WHERE poll_id=_target AND fingerprint=fp; END IF;
 ELSIF _kind='survey' AND EXISTS(SELECT 1 FROM public.surveys WHERE id=_target AND status='active') THEN
  IF _liked THEN INSERT INTO public.survey_likes(survey_id,fingerprint) VALUES(_target,fp) ON CONFLICT DO NOTHING; ELSE DELETE FROM public.survey_likes WHERE survey_id=_target AND fingerprint=fp; END IF;
 ELSE RAISE EXCEPTION 'Content unavailable'; END IF;
END $$;
REVOKE ALL ON FUNCTION public.set_owned_like(text,uuid,text,boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.set_owned_like(text,uuid,text,boolean) TO anon,authenticated,service_role;
CREATE POLICY "Read published support files" ON storage.objects FOR SELECT TO anon,authenticated USING(bucket_id='support-documents' AND EXISTS(SELECT 1 FROM public.support_documents d WHERE d.status='published' AND split_part(split_part(d.file_url,'/support-documents/',2),'?',1)=name));
CREATE POLICY "Staff read support files" ON storage.objects FOR SELECT TO authenticated USING(bucket_id='support-documents' AND public.is_admin(auth.uid()));