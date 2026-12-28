DROP POLICY "Public can submit survey responses" ON public.survey_responses;
DROP POLICY "Public can like polls" ON public.poll_likes;
CREATE POLICY "Public likes active polls" ON public.poll_likes FOR INSERT TO anon,authenticated WITH CHECK(fingerprint IS NOT NULL AND length(fingerprint)>0 AND EXISTS(SELECT 1 FROM public.polls p WHERE p.id=poll_id AND p.status='active'));
DROP POLICY "Public can like surveys" ON public.survey_likes;
CREATE POLICY "Public likes active surveys" ON public.survey_likes FOR INSERT TO anon,authenticated WITH CHECK(fingerprint IS NOT NULL AND length(fingerprint)>0 AND EXISTS(SELECT 1 FROM public.surveys s WHERE s.id=survey_id AND s.status='active'));