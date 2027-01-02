import { describe, expect, it } from "vitest";
import { buildSocialCardSvg, wrapSocialText } from "./socialCardSvg";

describe("social card SVG", () => {
  it("keeps titles readable and bounded", () => {
    expect(wrapSocialText("Family Financial Emergency Kit", 24, 3)).toEqual([
      "Family Financial",
      "Emergency Kit",
    ]);
    expect(
      wrapSocialText("one two three four five six", 8, 2).at(-1),
    ).toContain("…");
  });

  it("renders a landscape card with logo, type, detail and real preview", () => {
    const svg = buildSocialCardSvg({
      eyebrow: "SERNET FINANCIAL TOOLKIT",
      title: "Family Financial Emergency Kit",
      description: "Contacts & payments",
      documentType: "Fillable PDF",
      detail: "6 pages",
      logoDataUrl: "data:image/png;base64,logo",
      preview: { dataUrl: "data:image/png;base64,preview" },
      illustration: "document",
    });
    expect(svg).toContain('width="1200" height="630"');
    expect(svg).toContain("Family Financial");
    expect(svg).toContain("Fillable PDF");
    expect(svg).toContain("6 pages");
    expect(svg).toContain("data:image/png;base64,preview");
    expect(svg).toContain("Contacts &amp; payments");
  });
});
