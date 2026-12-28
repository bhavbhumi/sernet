import { describe, expect, it } from "vitest";
import { parseWatchChapters, watchCaptionUrl } from "./watchChapters";

describe("Watch chapters", () => {
  it("reads only the chapter list and converts timestamps to seconds", () => {
    const body =
      "## Chapters\n- 00:00 Opening balance\n- 03:58 Questions for your lender\n\n## Sources\n- 09:59 Not a chapter";
    expect(parseWatchChapters(body)).toEqual([
      { seconds: 0, timestamp: "00:00", title: "Opening balance" },
      { seconds: 238, timestamp: "03:58", title: "Questions for your lender" },
    ]);
  });

  it("supports hours and rejects invalid timestamps", () => {
    expect(
      parseWatchChapters("## Chapters\n- 01:02:03 Later\n- 00:99 Invalid"),
    ).toEqual([{ seconds: 3723, timestamp: "01:02:03", title: "Later" }]);
  });

  it("finds the sibling English caption file for MP4 videos", () => {
    expect(watchCaptionUrl("https://example.com/lesson.mp4")).toBe(
      "https://example.com/lesson.en.vtt",
    );
    expect(watchCaptionUrl("https://example.com/lesson.webm")).toBeNull();
  });
});
