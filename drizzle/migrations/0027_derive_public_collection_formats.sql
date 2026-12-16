CREATE OR REPLACE VIEW public.content_collection_public_stats
WITH (security_invoker = on) AS
SELECT
  a.collection_id,
  count(*) AS parts,
  bool_or(CASE WHEN a.media_kind IS NULL OR a.media_kind NOT IN ('image','gif','video','audio') THEN true ELSE false END) AS has_read,
  bool_or(a.media_kind IN ('image','gif','video')) AS has_watch,
  bool_or(a.media_kind = 'audio') AS has_listen
FROM public.articles a
WHERE a.status = 'published' AND a.collection_id IS NOT NULL
GROUP BY a.collection_id;

GRANT SELECT ON public.content_collection_public_stats TO anon, authenticated;
GRANT ALL ON public.content_collection_public_stats TO service_role;

COMMENT ON VIEW public.content_collection_public_stats IS
  'Published member counts and available formats for public collection cards; security-invoker access preserves article visibility.';