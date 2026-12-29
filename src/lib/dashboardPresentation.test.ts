import { describe, expect, it } from "vitest";
import {
  dashboardValue,
  dashboardTicks,
  dashboardPeriodLabel,
  dashboardDirectionClass,
  dashboardDirectionColor,
} from "./dashboardPresentation";

describe("Dashboard direction colours", () => {
  it("uses green for positive indicators and signed bars", () => {
    expect(dashboardDirectionClass(1)).toBe("text-dashboard-positive");
    expect(dashboardDirectionColor(1)).toBe("hsl(var(--dashboard-positive))");
  });
  it("uses red for negative indicators and signed bars", () => {
    expect(dashboardDirectionClass(-1)).toBe("text-dashboard-negative");
    expect(dashboardDirectionColor(-1)).toBe("hsl(var(--dashboard-negative))");
  });
  it("keeps unchanged indicators grey", () => {
    expect(dashboardDirectionClass(0)).toBe("text-muted-foreground");
    expect(dashboardDirectionColor(0)).toBe("hsl(var(--muted-foreground))");
  });
});

describe("Dashboard financial presentation", () => {
  it("places a true minus before currency and rounds crore amounts without paise", () => {
    expect(dashboardValue(-33.54, "US$ bn")).toBe("−$33.54 bn");
    expect(dashboardValue(-178007.7, "₹ crore")).toBe("−₹1.78 lakh crore");
    expect(dashboardValue(6929.26, "₹ crore")).toBe("₹6,929 crore");
    expect(dashboardValue(8.00001, "bp")).toBe("8 bp");
    expect(dashboardValue(7.21, "%")).toBe("7.21%");
  });
  it("keeps units and readable dates alongside values", () => {
    expect(dashboardValue(87.2, "US$/barrel")).toBe("$87.20 /barrel");
    expect(dashboardPeriodLabel("2026-12-29 derived cross")).toBe(
      "29 Dec 2026 derived cross",
    );
    expect(dashboardPeriodLabel("Q2 FY2026–27")).toBe("Q2 FY2026–27");
  });
  it("uses rounded steps within the real plotted domain", () => {
    expect(dashboardTicks(22072, 26272)).toEqual([23000, 24000, 25000, 26000]);
    expect(dashboardTicks(3.975, 4.275)).toEqual([4, 4.1, 4.2]);
    expect(dashboardTicks(1, 1)).toEqual([]);
  });
});
