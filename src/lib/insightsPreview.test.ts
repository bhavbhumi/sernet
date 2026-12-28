import { describe, expect, it } from "vitest";
import { insightsSectionSearch, isInsightsOverview } from "./insightsPreview";
import { insightsPagePath, validateInsightsSearch } from "./insightsPosts";

describe("Insights preview navigation", () => {
  it("uses previews only for overview browsing, preserving full filtered result lists", () => {
    expect(isInsightsOverview({ format: "Watch", category: "Markets" })).toBe(
      true,
    );
    for (const search of [
      { kind: "course" },
      { view: "picks" },
      { q: "bank" },
      { tag: "SIP" },
      { date: "2026-12-28" },
      { page: 2 },
    ])
      expect(isInsightsOverview(search)).toBe(false);
  });
  it("opens each complete section while retaining surrounding filters and resetting pagination", () => {
    for (const section of [
      "picks",
      "course",
      "collection",
      "series",
      "article",
    ] as const) {
      expect(
        insightsSectionSearch(
          {
            format: "Read",
            category: "Markets",
            sub: "Outlook",
            page: 2,
            kind: "series",
          },
          section,
        ),
      ).toEqual({
        format: "Read",
        category: "Markets",
        sub: "Outlook",
        ...(section === "picks" ? { view: "picks" } : { kind: section }),
      });
    }
  });
  it("retains the featured destination through validation and URL generation", () => {
    expect(validateInsightsSearch({ view: "picks", format: "Read" })).toEqual({
      view: "picks",
      format: "Read",
    });
    expect(insightsPagePath({ view: "picks", format: "Read" })).toBe(
      "/insights?format=Read&view=picks",
    );
    expect(validateInsightsSearch({ view: "unknown" })).toEqual({});
  });
});
