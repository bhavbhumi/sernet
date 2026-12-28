import type { QueryClient } from "@tanstack/react-query";
import { notFound } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import {
  articleSeo,
  articleStructuredData,
  type ArticleMetadataRow,
} from "@/lib/articleMetadata";
import { articleCollectionNavigationQueryOptions } from "@/lib/articleNavigation";
import { publishedArticles } from "@/lib/publicArticles";
import { articleVersionsQueryOptions } from "@/lib/articleVersions";

/** Same query ArticleDetail uses, so server-rendered pages hydrate with identical data. */
export function articleQueryOptions(id: string) {
  return {
    queryKey: ["article", id],
    queryFn: async () => {
      const { data, error } = await publishedArticles(
        supabase.from("articles").select("*"),
      )
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      if (!data) throw notFound();
      return data;
    },
  };
}

/** Prefetch the article and return only the fields needed for sharing metadata. */
export async function loadArticleForRoute(
  queryClient: QueryClient,
  id: string,
): Promise<ArticleMetadataRow> {
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  )
    throw notFound();
  const article = await queryClient.ensureQueryData(articleQueryOptions(id));
  await queryClient.ensureQueryData(
    articleCollectionNavigationQueryOptions(article.collection_id),
  );
  await queryClient.ensureQueryData(
    articleVersionsQueryOptions(article.companion_of ?? article.id),
  );
  return {
    id: article.id,
    title: article.title,
    excerpt: article.excerpt,
    thumbnail_url: article.thumbnail_url,
    media_url: article.media_url,
    content_type: article.content_type,
    media_kind: article.media_kind,
    meta_title: article.meta_title,
    meta_description: article.meta_description,
    author: article.author,
    item_date: article.item_date,
    published_at: article.published_at,
    updated_at: article.updated_at,
  };
}

/** Per-article title, description, canonical and share image, rendered in the first HTML response. */
export function articleHead(article: ArticleMetadataRow | null | undefined): {
  meta: Array<Record<string, string>>;
  links?: Array<{ rel: string; href: string }>;
  scripts?: Array<{ type: string; children: string }>;
} {
  if (!article)
    return {
      meta: [
        { title: "Article unavailable | SERNET" },
        { name: "robots", content: "noindex, follow" },
      ],
    };
  const { title, description, url, image } = articleSeo(article);
  const meta: Array<Record<string, string>> = [
    { title },
    { name: "description", content: description },
    { property: "og:type", content: "article" },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
  ];
  if (image) {
    meta.push(
      { property: "og:image", content: image },
      { property: "og:image:width", content: "600" },
      { property: "og:image:height", content: "315" },
      { name: "twitter:image", content: image },
    );
  }
  return {
    meta,
    links: [{ rel: "canonical", href: url }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(articleStructuredData(article)).replace(
          /</g,
          "\\u003c",
        ),
      },
    ],
  };
}
