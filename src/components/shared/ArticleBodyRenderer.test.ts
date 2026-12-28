import { describe, expect, it } from "vitest";
import {
  extractToc,
  normalizeBody,
  recoverCollapsedArticle,
} from "./ArticleBodyRenderer";

describe("collapsed article recovery", () => {
  it("preserves practical checklists rather than mistaking short bullets for a topic index", () => {
    const body =
      "## Before investing\n\n- Check fees\n- Read risks\n- Verify eligibility";
    expect(normalizeBody(body)).toBe(body);
  });
  it("preserves subsection hierarchy and generates unique anchors for repeated headings", () => {
    expect(extractToc("## Risks\n\n### Liquidity\n\n## Risks")).toEqual([
      { level: 2, text: "Risks", slug: "risks" },
      { level: 3, text: "Liquidity", slug: "liquidity" },
      { level: 2, text: "Risks", slug: "risks-2" },
    ]);
  });
  it("preserves subsection hierarchy in HTML imports", () => {
    expect(
      extractToc(
        "<h2>Risks</h2><p>Read carefully.</p><h3>Liquidity</h3><p>Exit timing.</p>",
      ).map((e) => e.level),
    ).toEqual([2, 3]);
  });
  it("promotes legacy H3-only sections without flattening genuine subsections", () => {
    expect(
      extractToc("### Main section\n\nText.\n\n### Next section").map(
        (e) => e.level,
      ),
    ).toEqual([2, 2]);
  });
  it("unwraps a legacy layout table and restores joined section headings", () => {
    const body =
      "| Fund growth |\n| --- |\n| A LONGER-TERM PERSPECTIVE OF EQUITY FUND GROWTHMutual fund growth has two measures.One captures AUM.RANKING ACTIVE EQUITY FUNDS ON A COMBINED SCOREActive funds were ranked. |";
    const result = normalizeBody(body);
    expect(result).toContain(
      "## A LONGER-TERM PERSPECTIVE OF EQUITY FUND GROWTH\n\nMutual fund growth",
    );
    expect(result).toContain("two measures.\n\nOne captures AUM.");
    expect(extractToc(body).map((entry) => entry.text)).toEqual([
      "Fund growth",
      "A LONGER-TERM PERSPECTIVE OF EQUITY FUND GROWTH",
      "RANKING ACTIVE EQUITY FUNDS ON A COMBINED SCORE",
    ]);
  });

  it("does not guess lost numeric table cells or change their values", () => {
    const body =
      "| Fund growth |\n| --- |\n| Equity FundCategorySep 2026AUM (₹ Cr)Multi-Cap Fund2,48,18893,75738.33% |";
    expect(recoverCollapsedArticle(body)).toContain(
      "Equity FundCategorySep 2026AUM (₹ Cr)Multi-Cap Fund2,48,18893,75738.33%",
    );
  });

  it("separates a source credit from the next section without creating numeric table headings", () => {
    const body =
      "| Fund growth |\n| --- |\n| CPI BASKET COMPONENTSCPI-SEP 2026CPI-AUG 2026Housing2.99Data Source: AMFIRANKING ACTIVE EQUITY FUNDS ON A COMBINED SCOREActive funds were ranked. |";
    const result = normalizeBody(body);
    expect(result).toContain(
      "Data Source: AMFI\n\n## RANKING ACTIVE EQUITY FUNDS ON A COMBINED SCORE",
    );
    expect(
      extractToc(body).some((entry) => entry.text.includes("CPI-SEP")),
    ).toBe(false);
  });

  it("leaves real multi-column tables and already formatted articles unchanged", () => {
    const table =
      "| Event | Date |\n| --- | --- |\n| Opens | 15 October 2026 |";
    const markdown =
      "## Company background\n\nA company overview.\n\n## Dates\n\n" + table;
    expect(recoverCollapsedArticle(table)).toBe(table);
    expect(normalizeBody(markdown)).toBe(markdown);
  });

  it("preserves appended account links while recovering the article wrapper", () => {
    const body =
      "| IPO overview |\n| --- |\n| COMPANY BACKGROUNDThis company operates globally. |\n\n---\n\n## Interested in applying for this IPO?\n\n[Log in](https://example.com/login)";
    expect(normalizeBody(body)).toContain(
      "[Log in](https://example.com/login)",
    );
    expect(extractToc(body).at(-1)?.text).toBe(
      "Interested in applying for this IPO?",
    );
  });
});
import { recoverCollapsedTriggers as rct } from "./ArticleBodyRenderer";
describe("collapsed weekly triggers", () => {
  it("splits a glued triggers row into list items", () => {
    const out = rct(
      "### Trigger for the WeekHow will it impact?Nifty -1% down for the week ending 02-OctEven as crude rose, Q1FY27 results loomWith 1.16X subscribed",
    );
    expect(out).toContain("- Nifty -1% down for the week ending 02-Oct");
    expect(out).toContain("- Even as crude rose,");
    expect(out).not.toContain("WeekHow");
  });
  it("leaves other bodies unchanged", () => {
    expect(rct("Hello")).toBe("Hello");
  });
});
