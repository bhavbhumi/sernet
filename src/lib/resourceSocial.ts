import toolkitsSocialAsset from "@/assets/social/toolkits-social.jpg.asset.json";
import familyToolkitSocialAsset from "@/assets/social/family-financial-emergency-kit-social.jpg.asset.json";
import calendarsSocialAsset from "@/assets/social/calendars-social.jpg.asset.json";
import moneyCalendarsSocialAsset from "@/assets/social/money-calendars-social.jpg.asset.json";
import annualCalendarSocialAsset from "@/assets/social/money-calendar-2027-annual-social.jpg.asset.json";
import januaryCalendarSocialAsset from "@/assets/social/money-calendar-2027-january-social.jpg.asset.json";
import toolkitPdfSocialAsset from "@/assets/social/toolkit-pdf-social.jpg.asset.json";
import toolkitSpreadsheetSocialAsset from "@/assets/social/toolkit-spreadsheet-social.jpg.asset.json";
import toolkitDocumentSocialAsset from "@/assets/social/toolkit-document-social.jpg.asset.json";
import { pageHead } from "./routeHead";

const SITE_URL = "https://sernetindia.com";
export const RESOURCE_SOCIAL_WIDTH = 1200;
export const RESOURCE_SOCIAL_HEIGHT = 630;

export type ResourceSocialImage = {
  url: string;
  alt: string;
  width?: number;
  height?: number;
  type?: "image/jpeg" | "image/png" | "image/webp";
};

export type ResourceSocialCollection =
  "toolkits" | "calendars" | "money-calendars";

const toolkitFileTypes: Record<string, string> = {
  "application/pdf": "PDF",
  "application/vnd.ms-excel": "XLS",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "XLSX",
};

type AssetPointer = { url: string };

function staticSocialImage(
  asset: AssetPointer,
  alt: string,
): ResourceSocialImage {
  return {
    url: `${SITE_URL}${asset.url}`,
    alt,
    width: RESOURCE_SOCIAL_WIDTH,
    height: RESOURCE_SOCIAL_HEIGHT,
    type: "image/jpeg",
  };
}

function publicResourceUrl(value: string | null | undefined) {
  if (!value) return null;
  if (value.startsWith("https://")) return value;
  if (
    value.startsWith("/__l5e/assets-v1/") ||
    value.startsWith("/api/toolkits/")
  )
    return `${SITE_URL}${value}`;
  return null;
}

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
  coverUrl,
}: {
  slug: string;
  title: string;
  documentType: string;
  coverUrl?: string | null;
}): ResourceSocialImage {
  const alt = `${title} — ${documentType} financial toolkit from SERNET Financial Services.`;
  if (slug === "family-financial-emergency-kit")
    return staticSocialImage(familyToolkitSocialAsset, alt);

  const cover = publicResourceUrl(coverUrl);
  if (cover) return { url: cover, alt };

  const fallback = documentType.includes("PDF")
    ? toolkitPdfSocialAsset
    : documentType === "XLS" || documentType === "XLSX"
      ? toolkitSpreadsheetSocialAsset
      : toolkitDocumentSocialAsset;
  return staticSocialImage(fallback, alt);
}

export function moneyCalendarSocialImage({
  splat,
  title,
  sha256,
  imageUrl,
  width,
  height,
}: {
  splat: string;
  title: string;
  sha256: string;
  imageUrl?: string;
  width?: number;
  height?: number;
}): ResourceSocialImage {
  const alt = `${title} — PNG money calendar from SERNET Financial Services.`;
  const key = `${splat}:${sha256.slice(0, 16)}`;
  const currentCards: Record<string, AssetPointer> = {
    "2027:2d58dd467c1d4c56": annualCalendarSocialAsset,
    "2027/january:11e92e8a7b168a2c": januaryCalendarSocialAsset,
  };
  const current = currentCards[key];
  if (current) return staticSocialImage(current, alt);

  const original = publicResourceUrl(imageUrl);
  if (original) return { url: original, alt, width, height, type: "image/png" };
  return staticSocialImage(moneyCalendarsSocialAsset, alt);
}

export function collectionSocialImage(
  collection: ResourceSocialCollection,
): ResourceSocialImage {
  const labels: Record<ResourceSocialCollection, string> = {
    toolkits: "SERNET Financial Toolkits — practical financial resources.",
    calendars:
      "SERNET Market Calendars — holidays, trading hours and economic events.",
    "money-calendars":
      "SERNET Money Calendars — annual and monthly PNG calendars.",
  };
  const assets: Record<ResourceSocialCollection, AssetPointer> = {
    toolkits: toolkitsSocialAsset,
    calendars: calendarsSocialAsset,
    "money-calendars": moneyCalendarsSocialAsset,
  };
  return staticSocialImage(assets[collection], labels[collection]);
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
      ...(image.type
        ? [{ property: "og:image:type", content: image.type }]
        : []),
      ...(image.width !== undefined
        ? [{ property: "og:image:width", content: String(image.width) }]
        : []),
      ...(image.height !== undefined
        ? [{ property: "og:image:height", content: String(image.height) }]
        : []),
      { property: "og:image:alt", content: image.alt },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: image.url },
      { name: "twitter:image:alt", content: image.alt },
    ],
  };
}
