export const ARTICLE_SITE = "https://sernetindia.com";

export function articlePath(id: string, contentType?: string | null): string {
  return contentType === "analysis"
    ? `/insights/analysis/${id}`
    : `/insights/articles/${id}`;
}

export function articleShareImage(image?: string | null): string | undefined {
  if (!image) return undefined;
  let url: URL;
  try {
    url = new URL(image, ARTICLE_SITE);
  } catch {
    return undefined;
  }
  if (url.protocol !== "https:") return undefined;
  if (url.pathname.includes("/storage/v1/object/public/")) {
    url.pathname = url.pathname.replace(
      "/storage/v1/object/public/",
      "/storage/v1/render/image/public/",
    );
    url.searchParams.set("width", "600");
    url.searchParams.set("height", "315");
    url.searchParams.set("resize", "cover");
    url.searchParams.set("quality", "60");
  }
  return url.href;
}

export type ArticleMetadataRow = {
  id: string;
  title: string;
  excerpt: string | null;
  thumbnail_url: string | null;
  media_url: string | null;
  content_type: string | null;
  media_kind?: string | null;
  meta_title?: string | null;
  meta_description?: string | null;
  author?: string | null;
  item_date?: string | null;
  published_at?: string | null;
  updated_at?: string | null;
};

const plainText = (value: string) =>
  value
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** Bound search snippets without splitting a word when a boundary is available. */
export function shortenSeoText(value: string, limit: number): string {
  const text = plainText(value);
  if (text.length <= limit) return text;
  const slice = text.slice(0, limit - 1);
  const boundary = slice.lastIndexOf(" ");
  return `${(boundary > 0 ? slice.slice(0, boundary) : slice).trimEnd()}…`;
}

export function articleSeoTitle(value: string, mediaKind?: string | null) {
  const label =
    mediaKind === "video"
      ? "Video"
      : mediaKind === "audio"
        ? "Audio"
        : mediaKind === "image"
          ? "Infographic"
          : mediaKind === "gif"
            ? "Animation"
            : null;
  const text = plainText(value);
  if (!label) return shortenSeoText(text, 60);
  const base = text
    .replace(/^(Video|Audio|Infographic|Animation):\s*/i, "")
    .replace(/\s*[—–-]\s*SERNET (Video|Audio|Infographic|Animation)$/i, "");
  return `${label}: ${shortenSeoText(base, 60 - label.length - 2)}`;
}

export function articleSeo(article: ArticleMetadataRow) {
  const rawTitle = plainText(
    article.meta_title?.trim() ||
      `${article.title} | SERNET Financial Services`,
  );
  const title = articleSeoTitle(rawTitle, article.media_kind);
  const description = shortenSeoText(
    article.meta_description?.trim() || article.excerpt || article.title,
    160,
  );
  const url = `${ARTICLE_SITE}${articlePath(article.id, article.content_type)}`;
  const rawImage =
    article.thumbnail_url ||
    (/\.(jpg|jpeg|png|gif|webp|svg)(\?|$)/i.test(article.media_url || "")
      ? article.media_url
      : null);
  return { title, description, url, image: articleShareImage(rawImage) };
}

export function articleStructuredData(article: ArticleMetadataRow) {
  const seo = articleSeo(article);
  const isoDate = (value?: string | null) => {
    if (!value) return undefined;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
  };
  const published = isoDate(article.item_date || article.published_at);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: seo.description,
    ...(seo.image ? { image: [seo.image] } : {}),
    ...(published ? { datePublished: published } : {}),
    ...(isoDate(article.updated_at) || published
      ? { dateModified: isoDate(article.updated_at) || published }
      : {}),
    author: article.author
      ? {
          "@type":
            /sernet|research desk|editorial|\bteam\b|\bltd\b|\blimited\b/i.test(
              article.author,
            )
              ? "Organization"
              : "Person",
          name: article.author,
        }
      : { "@type": "Organization", name: "SERNET Financial Services" },
    publisher: {
      "@type": "Organization",
      name: "SERNET Financial Services",
      logo: {
        "@type": "ImageObject",
        url: `${ARTICLE_SITE}/favicon-32x32.png`,
      },
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": seo.url },
    ...(article.media_kind === "video" && article.media_url
      ? {
          video: {
            "@type": "VideoObject",
            name: article.title,
            description: seo.description,
            contentUrl: article.media_url,
            ...(seo.image ? { thumbnailUrl: [seo.image] } : {}),
            ...(published ? { uploadDate: published } : {}),
          },
        }
      : {}),
  };
}
