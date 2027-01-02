import { describe, expect, it } from "vitest";
import { pageHead } from "./routeHead";
import {
  collectionSocialImage,
  moneyCalendarSocialImage,
  toolkitSocialDocumentType,
  toolkitSocialImage,
  withResourceSocialImage,
} from "./resourceSocial";

describe("resource social metadata", () => {
  it("builds a current-version, update-versioned Toolkit JPEG URL", () => {
    const updatedAt = "2027-01-01T00:00:00Z";
    const image = toolkitSocialImage({
      slug: "family-financial-emergency-kit",
      title: "Family Financial Emergency Kit",
      documentType: "Fillable PDF",
      versionId: "version-1",
      updatedAt,
    });
    expect(image).toMatchObject({
      url: `https://sernetindia.com/api/public/social/toolkits/family-financial-emergency-kit/version-1.${Date.parse(updatedAt)}.jpg`,
      width: 1200,
      height: 630,
      type: "image/jpeg",
    });
    expect(image.alt).toContain("Fillable PDF");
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

  it("gives each calendar and collection a distinct versioned image", () => {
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
      "https://sernetindia.com/api/public/social/money-calendars/2027/2d58dd467c1d4c56.jpg",
    );
    expect(january.url).toBe(
      "https://sernetindia.com/api/public/social/money-calendars/2027/january/11e92e8a7b168a2c.jpg",
    );
    expect(
      new Set([
        collectionSocialImage("toolkits").url,
        collectionSocialImage("calendars").url,
        collectionSocialImage("money-calendars").url,
      ]).size,
    ).toBe(3);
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
