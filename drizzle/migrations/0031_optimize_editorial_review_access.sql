DROP POLICY "Administrators can manage editorial reviews" ON public.article_editorial_reviews;

CREATE POLICY "Administrators can manage editorial reviews"
ON public.article_editorial_reviews
FOR ALL TO authenticated
USING (public.is_admin((select auth.uid())))
WITH CHECK (public.is_admin((select auth.uid())));