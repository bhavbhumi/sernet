import { describe, expect, it } from "vitest";
import { selectHomeStories } from "./homeInsights";

const story = (
  id: string,
  subject: string,
  featured = false,
  date = "2026-12-28",
) => ({
  id,
  post_type: subject,
  is_featured: featured,
  story_published_at: date,
});

describe("homepage story selection", () => {
  it("prioritises Editor’s Picks over newer ordinary stories", () => {
    expect(
      selectHomeStories([
        story("new", "Investment"),
        story("pick", "Trading", true, "2026-12-01"),
      ]).map((s) => s.id),
    ).toEqual(["pick", "new"]);
  });
  it("shows at most three distinct editorial subjects, newest first within priority", () => {
    expect(
      selectHomeStories([
        story("old", "Investment", false, "2026-12-01"),
        story("new", "Investment"),
        story("b", "Trading"),
        story("c", "Credit"),
        story("d", "Insurance"),
      ]).map((s) => s.id),
    ).toEqual(["b", "c", "d"]);
  });
  it("keeps an explicitly grouped story intact, without requiring a companion", () => {
    const grouped = {
      ...story("a", "Investment"),
      companions: [{ id: "image" }],
    };
    expect(
      selectHomeStories([
        grouped,
        { ...story("b", "Trading"), companions: [] },
      ]),
    ).toEqual([grouped, { ...story("b", "Trading"), companions: [] }]);
  });
});
