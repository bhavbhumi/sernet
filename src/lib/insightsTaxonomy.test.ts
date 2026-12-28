import { describe, it, expect } from "vitest";
import { typeSlug, typeFromSlug, postPath } from "./insightsTaxonomy";

describe("insights taxonomy", () => {
  it("slugs Macro & Markets", () =>
    expect(typeSlug("Macro & Markets")).toBe("macro-and-markets"));
  it("round-trips type slugs", () =>
    expect(typeFromSlug("personal-finance")).toBe("Personal Finance"));
  it("unknown slug falls back to All", () =>
    expect(typeFromSlug("xyz")).toBe("All"));
  it("analysis posts keep analysis URL", () =>
    expect(postPath({ id: "a", content_type: "analysis" })).toBe(
      "/insights/analysis/a",
    ));
  it("other posts keep article URL", () =>
    expect(postPath({ id: "b", content_type: "article" })).toBe(
      "/insights/articles/b",
    ));
});

import {
  categoriesFor,
  subCategoriesFor,
  mediaGroupOf,
  kindsFor,
  isValidPostClassification,
} from "./insightsTaxonomy";
describe("approved structure", () => {
  it("keeps Taxation under Personal Finance with the six approved verticals", () => {
    expect(categoriesFor("Personal Finance")).toContain("Taxation");
    expect(subCategoriesFor("Personal Finance", "Taxation")).toEqual([
      "Tax Foundations & Compliance",
      "Trading",
      "Investments",
      "Insurance",
      "Credit & Borrowing",
      "Gifts & Estate Planning",
    ]);
    for (const vertical of subCategoriesFor("Personal Finance", "Taxation")) {
      expect(
        isValidPostClassification("Personal Finance", "Taxation", vertical),
      ).toBe(true);
    }
    expect(
      isValidPostClassification("Investment", "Taxation", "Investments"),
    ).toBe(false);
    expect(
      isValidPostClassification("Personal Finance", "Taxation", "Resident"),
    ).toBe(false);
    expect(
      isValidPostClassification("Personal Finance", "Taxation", "FD"),
    ).toBe(false);
    expect(
      isValidPostClassification("Personal Finance", "Taxation", null),
    ).toBe(false);
  });
  it("gives the foundational investor course a distinct Personal Finance home", () => {
    expect(
      isValidPostClassification(
        "Personal Finance",
        "Investor Foundations",
        null,
      ),
    ).toBe(true);
    expect(
      isValidPostClassification("Trading", "Investor Foundations", null),
    ).toBe(false);
    expect(
      isValidPostClassification(
        "Personal Finance",
        "Investor Foundations",
        "Stocks",
      ),
    ).toBe(false);
  });
  it("Personal Finance includes gratuity under Employee Benefits", () => {
    expect(categoriesFor("Personal Finance")).toContain("Employee Benefits");
    expect(subCategoriesFor("Personal Finance", "Employee Benefits")).toEqual([
      "Gratuity",
    ]);
  });
  it("Trading has Stocks, IPO, Industry, Sector and Derivatives", () =>
    expect(categoriesFor("Trading")).toEqual([
      "Stocks",
      "IPO",
      "Industry",
      "Sector",
      "Derivatives",
    ]));
  it("Markets sub categories", () =>
    expect(subCategoriesFor("Macro & Markets", "Markets")).toEqual([
      "Updates",
      "Market Impact",
      "Triggers",
      "Outlook",
    ]));
  it("Watch holds image, gif, video", () =>
    expect(kindsFor("Watch").map((k) => k.value)).toEqual([
      "image",
      "gif",
      "video",
    ]));
  it("Listen is audio", () => expect(mediaGroupOf("audio")).toBe("Listen"));
  it("Image + Text is Read", () =>
    expect(mediaGroupOf("image_text")).toBe("Read"));
  it("rejects a mutual fund category under Macro & Markets", () => {
    expect(
      isValidPostClassification("Macro & Markets", "Mutual Funds", "Equity"),
    ).toBe(false);
    expect(
      isValidPostClassification("Investment", "Mutual Funds", "Equity"),
    ).toBe(true);
  });
  it("rejects an insurance category under Investment", () => {
    expect(
      isValidPostClassification("Investment", "Life Insurance", "Traditional"),
    ).toBe(false);
    expect(
      isValidPostClassification("Insurance", "Life Insurance", "Traditional"),
    ).toBe(true);
  });
  it("requires a valid declared subcategory", () => {
    expect(
      isValidPostClassification("Investment", "Mutual Funds", "Stocks"),
    ).toBe(false);
    expect(isValidPostClassification("Investment", "Mutual Funds", null)).toBe(
      false,
    );
  });
  it("keeps IPO reviews independent of issuer industry and rejects stray subcategories", () => {
    expect(isValidPostClassification("Trading", "IPO", null)).toBe(true);
    expect(isValidPostClassification("Trading", "Stocks", "Stocks")).toBe(
      false,
    );
    expect(isValidPostClassification("", "Stocks", null)).toBe(false);
  });
  it("gives deposits and AIFs distinct Investment homes", () => {
    expect(isValidPostClassification("Investment", "Bank Deposits", null)).toBe(
      true,
    );
    expect(
      isValidPostClassification(
        "Investment",
        "Alternative Investment Funds (AIF)",
        null,
      ),
    ).toBe(true);
  });
  it("supports mixed-metal and cross-policy insurance articles without false narrow labels", () => {
    expect(
      isValidPostClassification(
        "Investment",
        "Precious Metals",
        "Gold & Silver",
      ),
    ).toBe(true);
    expect(
      isValidPostClassification("Insurance", "Insurance Industry", null),
    ).toBe(true);
    expect(isValidPostClassification("Trading", "Derivatives", null)).toBe(
      true,
    );
  });
});
