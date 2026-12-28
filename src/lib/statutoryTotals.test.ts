import { describe, expect, it } from "vitest";
import { sumStatutoryTaxes } from "./statutoryTotals";
describe("recorded statutory taxes", () => {
  it("sums professional tax and TDS separately without inventing run fields", () => {
    expect(
      sumStatutoryTaxes([
        { professional_tax: 200, tds: 1000 },
        { professional_tax: 300, tds: 1500 },
      ]),
    ).toEqual({ pt: 500, tds: 2500 });
  });
});
