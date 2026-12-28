import { describe, expect, it } from "vitest";
import {
  isSifReadingOrder,
  orderAdminPosts,
  sifPartNumber,
  sifUpdateLabel,
} from "./sifPlaybook";

const post = (part: string, created_at: string) => ({
  id: part,
  title: `SIF Investor Playbook — Part ${part}: Lesson`,
  created_at,
});
describe("SIF course presentation", () => {
  it("keeps all fifteen parts together from Part 15 to Part 01 in the unfiltered admin list", () => {
    const course = Array.from({ length: 15 }, (_, i) =>
      post(String(i + 1).padStart(2, "0"), i % 2 ? "2026-12-15" : "2026-02-20"),
    );
    const other = {
      id: "other",
      title: "Other article",
      created_at: "2026-12-14",
    };
    const result = orderAdminPosts([other, ...course.reverse()]);
    expect(result.slice(0, 15).map((p) => p.id)).toEqual(
      Array.from({ length: 15 }, (_, i) => String(15 - i).padStart(2, "0")),
    );
    expect(result[15]).toEqual(other);
  });
  it("preserves newer unrelated posts and does not mutate the input", () => {
    const input = [
      post("02", "2026-12-15"),
      { id: "new", title: "New article", created_at: "2026-12-16" },
      post("01", "2025-12-01"),
    ];
    expect(orderAdminPosts(input).map((p) => p.id)).toEqual([
      "new",
      "02",
      "01",
    ]);
    expect(input.map((p) => p.id)).toEqual(["02", "new", "01"]);
  });
  it("derives the visible course badge only from numbered Playbook lessons", () => {
    expect(sifPartNumber(post("15", "").title)).toBe(15);
    expect(sifPartNumber(post("01", "").title)).toBe(1);
    expect(sifPartNumber("Other article")).toBeNull();
  });
  it("recognises category, series tag and series search but not unrelated searches", () => {
    expect(
      isSifReadingOrder({ category: "Specialized Investment Funds (SIF)" }),
    ).toBe(true);
    expect(isSifReadingOrder({ tag: "SIF Investor Playbook" })).toBe(true);
    expect(isSifReadingOrder({ q: "SIF Playbook" })).toBe(true);
    expect(isSifReadingOrder({ q: "Mutual Funds" })).toBe(false);
  });
  it("shows the real update timestamp in IST, not a fabricated publication time", () => {
    const label = sifUpdateLabel(
      post("01", "").title,
      "2026-12-15T12:47:33.785175Z",
    );
    expect(label).toContain("15 Dec 2026");
    expect(label).toMatch(/6:17 pm IST$/);
    expect(sifUpdateLabel("Other article", "2026-12-15T12:47:33Z")).toBeNull();
    expect(sifUpdateLabel(post("01", "").title, "bad")).toBeNull();
  });
});
