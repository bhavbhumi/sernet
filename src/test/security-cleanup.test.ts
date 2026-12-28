import { describe, expect, it } from "vitest";
import { removeLeadingToc } from "../../supabase/functions/_shared/contentLeadingToc";

describe("leading table of contents cleanup", () => {
  it("removes a short opening index and preserves the article", () => {
    expect(
      removeLeadingToc("\n- One\n\n- Two\n- Three\n\n## Article\nBody"),
    ).toBe("## Article\nBody");
  });
  it("preserves a single list item followed by a very large blank run", () => {
    const input = "- One\n" + "\n".repeat(100000) + "Body";
    expect(removeLeadingToc(input)).toBe(input);
  });
  it("preserves reader lists later in the article and substantial opening lists", () => {
    const input = "Body\n- One\n- Two\n- Three";
    expect(removeLeadingToc(input)).toBe(input);
    const long = "- " + "a".repeat(100) + "\n- Two\n- Three\nBody";
    expect(removeLeadingToc(long)).toBe(long);
  });
});
