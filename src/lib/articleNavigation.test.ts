import { describe, expect, it } from "vitest";
import {
  courseNavigationFor,
  type ArticleCollectionLesson,
} from "./articleNavigation";

const lessons: ArticleCollectionLesson[] = [
  { id: "part-1", title: "First", content_type: "article", collection_part: 1 },
  {
    id: "part-2",
    title: "Second",
    content_type: "article",
    collection_part: 2,
  },
  { id: "part-3", title: "Third", content_type: "article", collection_part: 3 },
];

describe("course article navigation", () => {
  it("keeps previous and next links in ascending educational order", () => {
    const navigation = courseNavigationFor("part-2", lessons);
    expect(navigation.previous?.id).toBe("part-1");
    expect(navigation.next?.id).toBe("part-3");
    expect(navigation.currentPart).toBe(2);
    expect(navigation.totalParts).toBe(3);
  });

  it("does not create links beyond the first or last lesson", () => {
    expect(courseNavigationFor("part-1", lessons).previous).toBeNull();
    expect(courseNavigationFor("part-3", lessons).next).toBeNull();
  });

  it("does not invent course navigation for an article outside the supplied members", () => {
    expect(courseNavigationFor("other", lessons)).toEqual({
      currentPart: null,
      position: null,
      totalParts: 3,
      previous: null,
      next: null,
    });
  });
});
