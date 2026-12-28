import { describe, expect, it } from "vitest";
import { htmlTableToMarkdown, tabTextToMarkdown } from "./tableUtils";

describe("clipboard table serialization", () => {
  it("preserves HTML escaping and pads uneven rows", () => {
    expect(
      htmlTableToMarkdown(
        "<table><tr><th>A|B</th><th>C</th></tr><tr><td>1</td></tr></table>",
      ),
    ).toBe("| A\\|B | C |\n| --- | --- |\n| 1 |  |");
  });
  it("serializes tab-separated rows with the same escaping", () => {
    expect(tabTextToMarkdown("A|B\tC\n1\t2")).toBe(
      "| A\\|B | C |\n| --- | --- |\n| 1 | 2 |",
    );
  });
  it("leaves non-table input unchanged", () => {
    expect(htmlTableToMarkdown("<p>Text</p>")).toBeNull();
    expect(tabTextToMarkdown("one\ntwo")).toBeNull();
  });
});
