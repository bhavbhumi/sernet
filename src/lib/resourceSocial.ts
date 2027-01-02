import { pageHead } from "./routeHead";

const SITE_URL = "https://sernetindia.com";
export const RESOURCE_SOCIAL_WIDTH = 1200;
export const RESOURCE_SOCIAL_HEIGHT = 630;

export type ResourceSocialImage = {
  url: string;
  alt: string;
  width: typeof RESOURCE_SOCIAL_WIDTH;
  height: typeof RESOURCE_SOCIAL_HEIGHT;
  type: "image/jpeg";
};

export type ResourceSocialCollection =
  "toolkits" | "calendars" | "money-calendars";

const toolkitFileTypes: Record<string, string> = {
  "application/pdf": "PDF",
  "application/vnd.ms-excel": "XLS",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "XLSX",
};

export function toolkitSocialDocumentType(slug: string, fileType: string) {
  if (
    slug === "family-financial-emergency-kit" &&
    fileType === "application/pdf"
  )
    return "Fillable PDF";
  return toolkitFileTypes[fileType] ?? "Document";
}

export function toolkitSocialImage({
  slug,
  title,
  documentType,
  versionId,
  updatedAt,
}: {
  slug: string;
  title: string;
  documentType: string;
  versionId: string;
  updatedAt: string;
}): ResourceSocialImage {
  const updated = Date.parse(updatedAt);
  const updatedStamp = Number.isFinite(updated) ? String(updated) : "0";
  return {
    url: `${SITE_URL}/api/public/social/toolkits/${encodeURIComponent(slug)}/${encodeURIComponent(versionId)}.${updatedStamp}.jpg`,
    alt: `${title} — ${documentType} financial toolkit from SERNET Financial Services.`,
    width: RESOURCE_SOCIAL_WIDTH,
    height: RESOURCE_SOCIAL_HEIGHT,
    type: "image/jpeg",
  };
}

export function moneyCalendarSocialImage({
  splat,
  title,
  sha256,
}: {
  splat: string;
  title: string;
  sha256: string;
}): ResourceSocialImage {
  const encodedSplat = splat.split("/").map(encodeURIComponent).join("/");
  return {
    url: `${SITE_URL}/api/public/social/money-calendars/${encodedSplat}/${sha256.slice(0, 16)}.jpg`,
    alt: `${title} — PNG money calendar from SERNET Financial Services.`,
    width: RESOURCE_SOCIAL_WIDTH,
    height: RESOURCE_SOCIAL_HEIGHT,
    type: "image/jpeg",
  };
}

export function collectionSocialImage(
  collection: ResourceSocialCollection,
  version = "v1",
): ResourceSocialImage {
  const labels: Record<ResourceSocialCollection, string> = {
    toolkits: "SERNET Financial Toolkits — practical financial resources.",
    calendars:
      "SERNET Market Calendars — holidays, trading hours and economic events.",
    "money-calendars":
      "SERNET Money Calendars — annual and monthly PNG calendars.",
  };
  return {
    url: `${SITE_URL}/api/public/social/collections/${collection}/${version}.jpg`,
    alt: labels[collection],
    width: RESOURCE_SOCIAL_WIDTH,
    height: RESOURCE_SOCIAL_HEIGHT,
    type: "image/jpeg",
  };
}

export function withResourceSocialImage(
  base: ReturnType<typeof pageHead>,
  image: ResourceSocialImage,
  type: "website" | "article" = "website",
) {
  return {
    ...base,
    meta: [
      ...base.meta,
      { property: "og:type", content: type },
      { property: "og:site_name", content: "SERNET Financial Services" },
      { property: "og:image", content: image.url },
      { property: "og:image:type", content: image.type },
      { property: "og:image:width", content: String(image.width) },
      { property: "og:image:height", content: String(image.height) },
      { property: "og:image:alt", content: image.alt },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: image.url },
      { name: "twitter:image:alt", content: image.alt },
    ],
  };
}
