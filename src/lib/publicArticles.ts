export const PUBLIC_ARTICLE_STATUS = "published" as const;

/** Apply the same public visibility rule to browser, server and discovery queries. */
export function publishedArticles<
  Q extends { eq(column: string, value: unknown): Q },
>(query: Q): Q {
  return query.eq("status", PUBLIC_ARTICLE_STATUS);
}
