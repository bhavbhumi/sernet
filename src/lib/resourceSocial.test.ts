import { describe, expect, it } from "vitest";
import familyToolkitSocialAsset from "@/assets/social/family-financial-emergency-kit-social.jpg.asset.json";
import toolkitPdfSocialAsset from "@/assets/social/toolkit-pdf-social.jpg.asset.json";
import toolkitSpreadsheetSocialAsset from "@/assets/social/toolkit-spreadsheet-social.jpg.asset.json";
import annualCalendarSocialAsset from "@/assets/social/money-calendar-2027-annual-social.jpg.asset.json";
import januaryCalendarSocialAsset from "@/assets/social/money-calendar-2027-january-social.jpg.asset.json";
import { pageHead } from "./routeHead";
import {
  collectionSocialImage,
  moneyCalendarSocialImage,
  toolkitSocialDocumentType,
  toolkitSocialImage,
  withResourceSocialImage,
} from "./resourceSocial";

describe("resource social metadata", () => {
  it("uses the committed Family Kit card instead of a runtime renderer", () => {
    const image = toolkitSocialImage({
      slug: "family-financial-emergency-kit",
      title: "Family Financial Emergency Kit",
      documentType: "Fillable PDF",
      coverUrl: null,
    });
    expect(image).toMatchObject({
      url: `https://sernetindia.com${familyToolkitSocialAsset.url}`,
      width: 1200,
      height: 630,
      type: "image/jpeg",
    });
    expect(image.alt).toContain("Fillable PDF");
    expect(image.url).not.toContain("/api/public/social/");
  });

  it("uses a published custom cover when one is available", () => {
    const image = toolkitSocialImage({
      slug: "future-toolkit",
      title: "Future Toolkit",
      documentType: "PDF",
      coverUrl: "/api/toolkits/future-toolkit/file?cover=1",
    });
    expect(image.url).toBe(
      "https://sernetindia.com/api/toolkits/future-toolkit/file?cover=1",
    );
    expect(image.width).toBeUndefined();
    expect(image.height).toBeUndefined();
  });

  it("uses static type-specific fallbacks for future published Toolkits", () => {
    const pdf = toolkitSocialImage({
      slug: "future-pdf",
      title: "Future PDF",
      documentType: "PDF",
      coverUrl: null,
    });
    const spreadsheet = toolkitSocialImage({
      slug: "future-sheet",
      title: "Future Spreadsheet",
      documentType: "XLSX",
      coverUrl: null,
    });
    expect(pdf.url).toBe(`https://sernetindia.com${toolkitPdfSocialAsset.url}`);
    expect(spreadsheet.url).toBe(
      `https://sernetindia.com${toolkitSpreadsheetSocialAsset.url}`,
    );
    expect(pdf.width).toBe(1200);
    expect(spreadsheet.height).toBe(630);
  });

  it("uses published file metadata for Toolkit document types", () => {
    expect(
      toolkitSocialDocumentType(
        "family-financial-emergency-kit",
        "application/pdf",
      ),
    ).toBe("Fillable PDF");
    expect(toolkitSocialDocumentType("future-toolkit", "application/pdf")).toBe(
      "PDF",
    );
    expect(
      toolkitSocialDocumentType(
        "future-toolkit",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      ),
    ).toBe("XLSX");
  });

  it("uses actual calendar cards and safe future-calendar artwork fallback", () => {
    const annual = moneyCalendarSocialImage({
      splat: "2027",
      title: "2027 Annual Money Calendar",
      sha256:
        "2d58dd467c1d4c5674f589bea6a3c8b12bbb3e189153ad2f05fccb5f22579951",
    });
    const january = moneyCalendarSocialImage({
      splat: "2027/january",
      title: "January 2027 Money Calendar",
      sha256:
        "11e92e8a7b168a2cf6a479ea68f08cc35b444258b8111110e1a49758d9ca1596",
    });
    expect(annual.url).toBe(
      `https://sernetindia.com${annualCalendarSocialAsset.url}`,
    );
    expect(january.url).toBe(
      `https://sernetindia.com${januaryCalendarSocialAsset.url}`,
    );
    const future = moneyCalendarSocialImage({
      splat: "2027/february",
      title: "February 2027 Money Calendar",
      sha256: "future-calendar-sha256",
      imageUrl: "/__l5e/assets-v1/future-calendar.png",
      width: 1080,
      height: 1920,
    });
    expect(future).toMatchObject({
      url: "https://sernetindia.com/__l5e/assets-v1/future-calendar.png",
      width: 1080,
      height: 1920,
      type: "image/png",
    });
  });

  it("gives each collection a distinct immutable public image", () => {
    const images = [
      collectionSocialImage("toolkits"),
      collectionSocialImage("calendars"),
      collectionSocialImage("money-calendars"),
    ];
    expect(new Set(images.map((image) => image.url)).size).toBe(3);
    for (const image of images) {
      expect(image.url).toMatch(
        /^https:\/\/sernetindia\.com\/__l5e\/assets-v1\//,
      );
      expect(image.width).toBe(1200);
      expect(image.height).toBe(630);
    }
  });

  it("adds one complete Open Graph and Twitter image set", () => {
    const image = collectionSocialImage("calendars");
    const head = withResourceSocialImage(
      pageHead({
        title: "Market Calendars",
        description: "Market dates and events.",
        path: "/calendars",
      }),
      image,
    );
    expect(
      head.meta.filter(
        (tag) => "property" in tag && tag.property === "og:image",
      ),
    ).toHaveLength(1);
    expect(head.meta).toContainEqual({
      property: "og:image:type",
      content: "image/jpeg",
    });
    expect(head.meta).toContainEqual({
      property: "og:image:width",
      content: "1200",
    });
    expect(head.meta).toContainEqual({
      property: "og:image:height",
      content: "630",
    });
    expect(head.meta).toContainEqual({
      name: "twitter:image",
      content: image.url,
    });
    expect(head.links).toContainEqual({
      rel: "canonical",
      href: "https://sernetindia.com/calendars",
    });
  });
});
