CREATE TABLE public.content_collections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  description text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('course', 'collection')),
  post_type text,
  category text,
  cover_url text,
  format text NOT NULL DEFAULT 'Mixed' CHECK (format IN ('Read', 'Watch', 'Listen', 'Mixed')),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.content_collections TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.content_collections TO authenticated;
GRANT ALL ON public.content_collections TO service_role;

ALTER TABLE public.content_collections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read published content collections"
ON public.content_collections FOR SELECT TO anon, authenticated
USING (status = 'published');

CREATE POLICY "Administrators can manage content collections"
ON public.content_collections FOR ALL TO authenticated
USING (public.is_admin(auth.uid()))
WITH CHECK (public.is_admin(auth.uid()));

CREATE INDEX content_collections_public_listing_idx
ON public.content_collections (status, post_type, category);

ALTER TABLE public.articles
  ADD COLUMN collection_id uuid REFERENCES public.content_collections(id) ON DELETE SET NULL,
  ADD COLUMN collection_part integer,
  ADD CONSTRAINT articles_collection_part_positive CHECK (collection_part IS NULL OR collection_part > 0);

CREATE INDEX articles_collection_published_idx
ON public.articles (collection_id, status, collection_part DESC)
WHERE collection_id IS NOT NULL;

CREATE UNIQUE INDEX articles_collection_part_unique
ON public.articles (collection_id, collection_part)
WHERE collection_id IS NOT NULL AND collection_part IS NOT NULL;

COMMENT ON TABLE public.content_collections IS 'Reusable public Insights courses and curated collections; article membership is stored on articles.collection_id.';
COMMENT ON COLUMN public.articles.collection_id IS 'Optional primary Insights collection. NULL means a standalone article in ordinary browsing.';
COMMENT ON COLUMN public.articles.collection_part IS 'Explicit part number within the primary collection; display formatting supplies any zero padding.';

INSERT INTO public.content_collections
  (slug, title, description, kind, post_type, category, cover_url, format, status)
VALUES
  (
    'sif-investor-playbook',
    'SIF Investor Playbook',
    'A practical investor guide to SIF structures, strategies, risks and decisions.',
    'course',
    'Investment',
    'Specialized Investment Funds (SIF)',
    '/__l5e/assets-v1/46953739-f5bd-49e1-979f-d6bd697d7d40/sif-playbook-part-15.png',
    'Read',
    'published'
  );

DO $$
BEGIN
  IF (
    SELECT COUNT(*)
    FROM public.articles
    WHERE id IN (
      '43ed7efc-6f46-4205-870c-ba9ee7d3433e',
      'fe8003e5-1b2d-4f60-b7f7-d14bd92dc856',
      'c8f4a2d1-6e7b-4c9a-b3f5-1d8e2a6c9071',
      '7cc11ef2-b3cc-4025-8de7-52e09f870325',
      '0fdd558e-1ff7-4645-8699-a5953ebfa19b',
      '3a95d4d9-7e32-4343-bcb0-43b48a246459',
      '88d86ba6-efd0-4f57-89d5-04c11f552e51',
      '610ca0ca-cf18-4da2-8f02-88257d317e02',
      '637ece73-1c41-43ee-8595-74379d3840d3',
      'ec918b80-ae4d-4318-9c2f-0d2c3fc3bf7a',
      'cfda6947-d232-4b34-9ec4-83aa727f0706',
      'bd338d53-4961-4ab6-a5b0-5aea10856e42',
      '3064ee29-33c9-412c-858b-e21cf3b4f65b',
      '60a1f3cc-083d-4289-b379-6b43c8a5dfaa',
      'd7c3826f-2902-422f-b399-c0aa990263b8'
    )
    AND status = 'published'
    AND category = 'Specialized Investment Funds (SIF)'
    AND title ~ '^SIF Investor Playbook — Part [0-9]{2}:'
  ) <> 15 THEN
    RAISE EXCEPTION 'SIF collection guard failed: expected 15 matching published lessons';
  END IF;
END $$;

UPDATE public.articles
SET
  collection_id = (SELECT id FROM public.content_collections WHERE slug = 'sif-investor-playbook'),
  collection_part = CASE id
    WHEN '43ed7efc-6f46-4205-870c-ba9ee7d3433e' THEN 1
    WHEN 'fe8003e5-1b2d-4f60-b7f7-d14bd92dc856' THEN 2
    WHEN 'c8f4a2d1-6e7b-4c9a-b3f5-1d8e2a6c9071' THEN 3
    WHEN '7cc11ef2-b3cc-4025-8de7-52e09f870325' THEN 4
    WHEN '0fdd558e-1ff7-4645-8699-a5953ebfa19b' THEN 5
    WHEN '3a95d4d9-7e32-4343-bcb0-43b48a246459' THEN 6
    WHEN '88d86ba6-efd0-4f57-89d5-04c11f552e51' THEN 7
    WHEN '610ca0ca-cf18-4da2-8f02-88257d317e02' THEN 8
    WHEN '637ece73-1c41-43ee-8595-74379d3840d3' THEN 9
    WHEN 'ec918b80-ae4d-4318-9c2f-0d2c3fc3bf7a' THEN 10
    WHEN 'cfda6947-d232-4b34-9ec4-83aa727f0706' THEN 11
    WHEN 'bd338d53-4961-4ab6-a5b0-5aea10856e42' THEN 12
    WHEN '3064ee29-33c9-412c-858b-e21cf3b4f65b' THEN 13
    WHEN '60a1f3cc-083d-4289-b379-6b43c8a5dfaa' THEN 14
    WHEN 'd7c3826f-2902-422f-b399-c0aa990263b8' THEN 15
  END
WHERE id IN (
  '43ed7efc-6f46-4205-870c-ba9ee7d3433e',
  'fe8003e5-1b2d-4f60-b7f7-d14bd92dc856',
  'c8f4a2d1-6e7b-4c9a-b3f5-1d8e2a6c9071',
  '7cc11ef2-b3cc-4025-8de7-52e09f870325',
  '0fdd558e-1ff7-4645-8699-a5953ebfa19b',
  '3a95d4d9-7e32-4343-bcb0-43b48a246459',
  '88d86ba6-efd0-4f57-89d5-04c11f552e51',
  '610ca0ca-cf18-4da2-8f02-88257d317e02',
  '637ece73-1c41-43ee-8595-74379d3840d3',
  'ec918b80-ae4d-4318-9c2f-0d2c3fc3bf7a',
  'cfda6947-d232-4b34-9ec4-83aa727f0706',
  'bd338d53-4961-4ab6-a5b0-5aea10856e42',
  '3064ee29-33c9-412c-858b-e21cf3b4f65b',
  '60a1f3cc-083d-4289-b379-6b43c8a5dfaa',
  'd7c3826f-2902-422f-b399-c0aa990263b8'
);