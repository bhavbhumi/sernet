CREATE TABLE public.article_editorial_reviews (
  article_id uuid PRIMARY KEY REFERENCES public.articles(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'not_reviewed' CHECK (status IN ('not_reviewed', 'in_review', 'needs_follow_up', 'approved')),
  reader_question text,
  checklist jsonb NOT NULL DEFAULT '{"evidence":false,"calculations":false,"practical_value":false,"overlap":false,"cta_disclaimer":false}'::jsonb CHECK (jsonb_typeof(checklist) = 'object'),
  notes text,
  reviewed_by uuid,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT article_editorial_reviews_approval_check CHECK (
    status <> 'approved' OR (
      reviewed_by IS NOT NULL
      AND reviewed_at IS NOT NULL
      AND NULLIF(btrim(reader_question), '') IS NOT NULL
      AND checklist @> '{"evidence":true,"calculations":true,"practical_value":true,"overlap":true,"cta_disclaimer":true}'::jsonb
    )
  )
);

CREATE INDEX article_editorial_reviews_status_idx ON public.article_editorial_reviews(status);
CREATE INDEX article_editorial_reviews_reviewed_at_idx ON public.article_editorial_reviews(reviewed_at DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.article_editorial_reviews TO authenticated;
GRANT ALL ON public.article_editorial_reviews TO service_role;

ALTER TABLE public.article_editorial_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Administrators can manage editorial reviews"
ON public.article_editorial_reviews
FOR ALL TO authenticated
USING (public.is_admin(auth.uid()))
WITH CHECK (public.is_admin(auth.uid()));

CREATE TRIGGER update_article_editorial_reviews_updated_at
BEFORE UPDATE ON public.article_editorial_reviews
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();