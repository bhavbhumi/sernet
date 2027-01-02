import { Buffer } from "node:buffer";
import { initWasm, Resvg } from "@resvg/resvg-wasm";
import wasmUrl from "@resvg/resvg-wasm/index_bg.wasm?url";
import { encode as encodeJpeg } from "jpeg-js";
import familyPageAsset from "@/assets/social/family-financial-emergency-kit-page-1.png.asset.json";
import logoAsset from "@/assets/social/sernet-logo-social.png.asset.json";
import boldFontAsset from "@/assets/social/social-font-bold.ttf.asset.json";
import regularFontAsset from "@/assets/social/social-font-regular.ttf.asset.json";
import { moneyCalendarFromSplat, moneyCalendars } from "./moneyCalendars";
import { toolkitSocialDocumentType } from "./resourceSocial";
import { buildSocialCardSvg } from "./socialCardSvg";
import { readPublicToolkits } from "./toolkits.server";

const MAX_ASSET_BYTES = 5_000_000;
let wasmReady = false;

type SocialCardInput = {
  eyebrow: string;
  title: string;
  description: string;
  documentType: string;
  detail: string;
  illustration: "document" | "calendar";
  previewUrl: string | null;
};

type FetchedAsset = {
  bytes: Uint8Array;
  contentType: string;
  dataUrl: string;
};

async function fetchAsset(
  request: Request,
  value: string,
  kind: "image" | "font",
): Promise<FetchedAsset> {
  const url = new URL(value, request.url);
  if (url.protocol !== "https:" && url.protocol !== "http:")
    throw new Error("Unsupported asset protocol");
  const response = await fetch(url, {
    headers: { Accept: kind === "image" ? "image/*" : "font/ttf" },
  });
  if (!response.ok) throw new Error("Asset unavailable");
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (!bytes.length || bytes.length > MAX_ASSET_BYTES)
    throw new Error("Asset size is not supported");
  const contentType =
    response.headers.get("content-type")?.split(";")[0]?.trim() ??
    (kind === "image" ? "image/png" : "font/ttf");
  if (kind === "image" && !contentType.startsWith("image/"))
    throw new Error("Asset is not an image");
  return {
    bytes,
    contentType,
    dataUrl: `data:${contentType};base64,${Buffer.from(bytes).toString("base64")}`,
  };
}

async function ensureWasm(request: Request) {
  if (wasmReady) return;
  const response = await fetch(new URL(wasmUrl, request.url));
  if (!response.ok) throw new Error("Social renderer unavailable");
  try {
    await initWasm(response);
  } catch (error) {
    if (
      !(error instanceof Error) ||
      !error.message.includes("Already initialized")
    )
      throw error;
  }
  wasmReady = true;
}

async function renderJpeg(request: Request, input: SocialCardInput) {
  await ensureWasm(request);
  const [logo, regularFont, boldFont] = await Promise.all([
    fetchAsset(request, logoAsset.url, "image"),
    fetchAsset(request, regularFontAsset.url, "font"),
    fetchAsset(request, boldFontAsset.url, "font"),
  ]);
  let preview: FetchedAsset | undefined;
  if (input.previewUrl) {
    try {
      preview = await fetchAsset(request, input.previewUrl, "image");
    } catch {
      // A missing or invalid custom cover falls back to the document illustration.
    }
  }
  const svg = buildSocialCardSvg({
    eyebrow: input.eyebrow,
    title: input.title,
    description: input.description,
    documentType: input.documentType,
    detail: input.detail,
    illustration: input.illustration,
    logoDataUrl: logo.dataUrl,
    ...(preview ? { preview: { dataUrl: preview.dataUrl } } : {}),
  });
  const resvg = new Resvg(svg, {
    font: {
      fontBuffers: [regularFont.bytes, boldFont.bytes],
      defaultFontFamily: "DejaVu Sans",
      sansSerifFamily: "DejaVu Sans",
    },
    fitTo: { mode: "width", value: 1200 },
    background: "#F4F8FF",
  });
  const rendered = resvg.render();
  try {
    const encoded = encodeJpeg(
      {
        data: rendered.pixels,
        width: rendered.width,
        height: rendered.height,
      },
      82,
    );
    return new Uint8Array(encoded.data);
  } finally {
    rendered.free();
    resvg.free();
  }
}

function safeDecode(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return "";
  }
}

async function renderToolkit(request: Request, splat: string) {
  const parts = splat.split("/");
  if (parts.length !== 3 || parts[0] !== "toolkits") return null;
  const slug = safeDecode(parts[1] ?? "");
  const versionToken = parts[2]?.replace(/\.jpg$/, "") ?? "";
  const [version, updatedStamp] = versionToken.split(".");
  if (!slug || !version || !updatedStamp || !/^\d+$/.test(updatedStamp))
    return null;
  const [toolkit] = await readPublicToolkits(slug);
  if (
    !toolkit ||
    toolkit.version.id !== version ||
    String(Date.parse(toolkit.updated_at)) !== updatedStamp
  )
    return null;
  const isFamilyKit = toolkit.slug === "family-financial-emergency-kit";
  return renderJpeg(request, {
    eyebrow: "SERNET FINANCIAL TOOLKIT",
    title: toolkit.title,
    description: toolkit.short_description,
    documentType: toolkitSocialDocumentType(
      toolkit.slug,
      toolkit.version.file_type,
    ),
    detail: isFamilyKit
      ? "6 pages"
      : `Version ${toolkit.version.version_number}`,
    illustration: "document",
    previewUrl: toolkit.cover_url ?? (isFamilyKit ? familyPageAsset.url : null),
  });
}

async function renderMoneyCalendar(request: Request, splat: string) {
  const parts = splat.split("/");
  if (parts.length < 3 || parts[0] !== "money-calendars") return null;
  const version = parts[parts.length - 1]?.replace(/\.jpg$/, "") ?? "";
  const calendarSplat = parts.slice(1, -1).join("/");
  const calendar = moneyCalendarFromSplat(calendarSplat);
  if (!calendar || version !== calendar.sha256.slice(0, 16)) return null;
  return renderJpeg(request, {
    eyebrow: "SERNET MONEY CALENDAR",
    title: calendar.title,
    description: calendar.description,
    documentType: "PNG",
    detail:
      calendar.kind === "annual"
        ? `${calendar.year} · Annual edition`
        : `${calendar.month ?? ""} ${calendar.year} · Monthly edition`,
    illustration: "calendar",
    previewUrl: calendar.imageUrl,
  });
}

function renderCollection(request: Request, splat: string) {
  const moneyPreview = moneyCalendars[0]?.imageUrl ?? null;
  const moneyVersion = moneyCalendars[0]?.sha256.slice(0, 16) ?? "v1";
  if (splat === "collections/toolkits/v1.jpg") {
    return renderJpeg(request, {
      eyebrow: "SERNET RESOURCES",
      title: "Financial Toolkits",
      description: "Practical tools for everyday financial decisions.",
      documentType: "Practical resources",
      detail: "Free downloads · No registration required",
      illustration: "document",
      previewUrl: null,
    });
  }
  if (splat === "collections/calendars/v1.jpg") {
    return renderJpeg(request, {
      eyebrow: "SERNET RESOURCES",
      title: "Market Calendars",
      description:
        "Market holidays, trading hours and economic events in one place.",
      documentType: "Market & money dates",
      detail: "Holidays · Trading hours · Economic events",
      illustration: "calendar",
      previewUrl: null,
    });
  }
  if (
    splat === "collections/money-calendars/v1.jpg" ||
    splat === `collections/money-calendars/${moneyVersion}.jpg`
  ) {
    return renderJpeg(request, {
      eyebrow: "SERNET RESOURCES",
      title: "Money Calendars",
      description:
        "Annual and monthly calendars for market holidays, releases and money dates.",
      documentType: "PNG calendars",
      detail: "Annual & monthly editions",
      illustration: "calendar",
      previewUrl: moneyPreview,
    });
  }
  return null;
}

/** Generates only public collection cards, current published Toolkit cards and manifest-backed calendars. */
export async function renderResourceSocialImage(
  request: Request,
  splat: string,
) {
  if (splat.startsWith("toolkits/")) return renderToolkit(request, splat);
  if (splat.startsWith("money-calendars/"))
    return renderMoneyCalendar(request, splat);
  if (splat.startsWith("collections/")) return renderCollection(request, splat);
  return null;
}
