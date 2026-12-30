import { describe, expect, it } from "vitest";
import {
  articlePath,
  articleShareImage,
  articleSeo,
  articleStructuredData,
  shortenSeoText,
  articleSeoTitle,
} from "./articleMetadata";
import { articleHead } from "./articleRoute";

describe("article sharing metadata", () => {
  it("uses the registered article route", () => {
    expect(articlePath("b413f885-3827-5c6d-a5e3-77b0b5f6ae08")).toBe(
      "/insights/articles/b413f885-3827-5c6d-a5e3-77b0b5f6ae08",
    );
  });
  it("uses the analysis route for analysis posts", () => {
    expect(articlePath("x", "analysis")).toBe("/insights/analysis/x");
  });
  it("uses the same article image in a sized sharing rendition", () => {
    const image = articleShareImage(
      "https://example.com/storage/v1/object/public/cms-media/cover.png",
    );
    expect(image).toBe(
      "https://example.com/storage/v1/render/image/public/cms-media/cover.png?width=600&height=315&resize=cover&quality=60",
    );
  });
  it("builds per-article head tags with a self-referencing canonical and share image", () => {
    const head = articleHead({
      id: "abc",
      title: "Funds & growth",
      excerpt: "Original report",
      thumbnail_url: "/cover.webp",
      media_url: null,
      content_type: "article",
    });
    const meta = head.meta ?? [];
    const prop = (p: string) =>
      meta.find((m) => m["property"] === p)?.["content"];
    expect(meta.find((m) => "title" in m)?.["title"]).toBe(
      "Funds & growth | SERNET Financial Services",
    );
    expect(prop("og:url")).toBe(
      "https://sernetindia.com/insights/articles/abc",
    );
    expect(prop("og:image")).toBe("https://sernetindia.com/cover.webp");
    expect(head.links).toEqual([
      {
        rel: "canonical",
        href: "https://sernetindia.com/insights/articles/abc",
      },
    ]);
  });
  it("excludes missing articles from indexing", () => {
    expect(articleHead(null).meta).toContainEqual({
      name: "robots",
      content: "noindex, follow",
    });
  });
  it("uses dedicated SEO fields without changing the displayed article title", () => {
    const article = {
      id: "cas",
      title: "Full CAS client guide",
      excerpt: "Long introduction",
      thumbnail_url: null,
      media_url: null,
      content_type: "article",
      meta_title: "Your CAS, Made Simple",
      meta_description: "Choose your CAS.",
    };
    expect(articleSeo(article).title).toBe("Your CAS, Made Simple");
    expect(articleSeo(article).description).toBe("Choose your CAS.");
    expect(articleStructuredData(article).headline).toBe(
      "Full CAS client guide",
    );
  });
  it("falls back for blank SEO fields and bounds search text", () => {
    const seo = articleSeo({
      id: "abc",
      title: "A".repeat(80),
      excerpt: "<p>" + "B".repeat(200) + "</p>",
      thumbnail_url: null,
      media_url: null,
      content_type: "article",
      meta_title: " ",
      meta_description: " ",
    });
    expect(seo.title).toHaveLength(60);
    expect(seo.description).toBe("B".repeat(159) + "…");
  });
  it("preserves words at snippet boundaries", () => {
    expect(shortenSeoText("Retirement income planning", 20)).toBe(
      "Retirement income…",
    );
  });
  it("keeps companion formats distinct before truncating long titles", () => {
    const title =
      "Reverse Mortgage in India: Can Your Home Support Your Retirement Without Selling It?";
    expect(articleSeoTitle(title)).not.toBe(
      articleSeoTitle(title + " — SERNET Video", "video"),
    );
    expect(articleSeoTitle(title, "video")).toMatch(/^Video: /);
    expect(articleSeoTitle(articleSeoTitle(title, "video"), "video")).toBe(
      articleSeoTitle(title, "video"),
    );
    expect(articleSeoTitle(title, "image")).toMatch(/^Infographic: /);
    expect(articleSeoTitle(title, "audio")).toMatch(/^Audio: /);
    expect(articleSeoTitle(title, "video").length).toBeLessThanOrEqual(60);
  });
  it("ignores malformed and non-HTTPS share images", () => {
    expect(articleShareImage("https://[broken")).toBeUndefined();
    expect(articleShareImage("javascript:alert(1)")).toBeUndefined();
    expect(articleShareImage("http://example.com/cover.png")).toBeUndefined();
  });
  it("does not claim dimensions for an unmeasured cover", () => {
    const head = articleHead({
      id: "a",
      title: "Report",
      excerpt: "Original",
      thumbnail_url: "/cover.webp",
      media_url: null,
      content_type: "article",
    });
    expect(
      head.meta.some(
        (m) =>
          m["property"] === "og:image:width" ||
          m["property"] === "og:image:height",
      ),
    ).toBe(false);
  });
  it("classifies editorial bylines as organisations and named writers as people", () => {
    const row = {
      id: "a",
      title: "Report",
      excerpt: "Original",
      thumbnail_url: null,
      media_url: null,
      content_type: "article",
    };
    for (const author of [
      "Research Desk",
      "SERNET Insights",
      "SERNET Editorial",
      "Indistock Securities Ltd (Research)",
    ]) {
      expect(articleStructuredData({ ...row, author }).author["@type"]).toBe(
        "Organization",
      );
    }
    expect(
      articleStructuredData({ ...row, author: "Bhavesh Shah" }).author["@type"],
    ).toBe("Person");
  });
  it("adds a playable VideoObject for Watch posts", () => {
    const schema = articleStructuredData({
      id: "emi",
      title: "EMI explainer",
      excerpt: "See the interest and principal split.",
      thumbnail_url: "https://example.com/poster.png",
      media_url: "https://example.com/emi.mp4",
      content_type: "article",
      media_kind: "video",
      published_at: "2026-12-22T12:00:00Z",
    });
    expect(schema.video).toMatchObject({
      "@type": "VideoObject",
      contentUrl: "https://example.com/emi.mp4",
      uploadDate: "2026-12-22T12:00:00.000Z",
    });
  });
  it("includes safe Article structured data in the initial head", () => {
    const head = articleHead({
      id: "abc",
      title: "</script> Original title",
      excerpt: "Report",
      thumbnail_url: "/cover.webp",
      media_url: null,
      content_type: "analysis",
      author: "SERNET Editorial",
      published_at: "2026-12-14T05:00:00Z",
      updated_at: "2026-12-14T06:00:00Z",
    });
    const script = head.scripts?.[0]?.children;
    expect(script).not.toContain("</script>");
    const schema = JSON.parse(script ?? "{}");
    expect(schema["@type"]).toBe("Article");
    expect(schema.datePublished).toBe("2026-12-14T05:00:00.000Z");
    expect(schema.mainEntityOfPage["@id"]).toBe(
      "https://sernetindia.com/insights/analysis/abc",
    );
    expect(schema.image).toEqual(["https://sernetindia.com/cover.webp"]);
  });
});
