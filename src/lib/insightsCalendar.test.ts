import { describe, it, expect } from "vitest";
import {
  calendarDays,
  nextInsightsDate,
  shiftCalendarMonth,
  validInsightsDate,
} from "./insightsCalendar";
describe("Publication calendar", () => {
  it("rejects impossible dates and accepts leap days only in leap years", () => {
    expect(validInsightsDate("2026-02-30")).toBe(false);
    expect(validInsightsDate("2026-02-29")).toBe(false);
    expect(validInsightsDate("2028-02-29")).toBe(true);
    expect(validInsightsDate("2026-12-17")).toBe(true);
  });
  it("uses the next day across year and month boundaries", () => {
    expect(nextInsightsDate("2026-12-31")).toBe("2027-01-01");
    expect(nextInsightsDate("2028-02-28")).toBe("2028-02-29");
  });
  it("places dates in Sunday-first weeks and includes all days", () => {
    const days = calendarDays("2026-12");
    expect(days.slice(0, 3)).toEqual([null, null, "2026-12-01"]);
    expect(days.filter(Boolean)).toHaveLength(31);
    expect(days.at(-1)).toBe("2026-12-31");
  });
  it("moves across year boundaries without changing the selected day", () => {
    expect(shiftCalendarMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftCalendarMonth("2027-01", -1)).toBe("2026-12");
  });
});
