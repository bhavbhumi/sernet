import { describe, expect, it } from "vitest";
import {
  companionVersions,
  formatAction,
  formatLabel,
  groupStaffStories,
  storyFormats,
  storyVersions,
} from "./insightsCompanions";

const article = {
  id: "article",
  title: "A story",
  content_type: "article",
  media_kind: "text",
};
const graphic = {
  id: "graphic",
  title: "The infographic",
  content_type: "article",
  media_kind: "image",
};

describe("explicit companion formats", () => {
  it.each([
    ["text", "Read article"],
    ["image_text", "Read article"],
    ["video", "Watch video"],
    ["image", "View infographic"],
    ["gif", "View animation"],
    ["audio", "Listen to audio"],
  ])("labels %s by the actual consumption action", (kind, action) => {
    expect(formatAction(kind)).toBe(action);
  });
  it("keeps standalone content independent with only its actual format", () => {
    expect(storyVersions(graphic)).toEqual([graphic]);
    expect(storyFormats(graphic)).toEqual(["Watch"]);
    expect(formatLabel("image")).toBe("Watch · Infographic");
  });
  it("uses only explicit companions and retains distinct URLs through their IDs", () => {
    expect(storyVersions({ ...article, companions: [graphic] })).toEqual([
      expect.objectContaining(article),
      graphic,
    ]);
    expect(storyFormats({ ...article, companions: [graphic] })).toEqual([
      "Read",
      "Watch",
    ]);
    expect(
      storyVersions({ ...article, companions: [graphic] }, "Watch"),
    ).toEqual([graphic]);
    expect(companionVersions([{ title: "Similar title" }, null])).toEqual([]);
  });
  it("groups staff versions before pagination without grouping similar titles", () => {
    const items = [
      { ...article, companion_of: null },
      { ...graphic, companion_of: "article" },
      { ...article, id: "unrelated", companion_of: null },
    ];
    const groups = groupStaffStories(items, items);
    expect(groups).toHaveLength(2);
    expect(groups[0]?.versions.map((post) => post.id)).toEqual([
      "article",
      "graphic",
    ]);
    expect(groups[1]?.versions.map((post) => post.id)).toEqual(["unrelated"]);
  });
  it("does not restore filtered-out staff versions as editable rows", () => {
    const items = [
      { ...article, companion_of: null },
      { ...graphic, companion_of: "article" },
    ];
    const groups = groupStaffStories([items[1]!], items);
    expect(groups[0]?.primary.id).toBe("article");
    expect(groups[0]?.versions.map((post) => post.id)).toEqual(["graphic"]);
  });
});
