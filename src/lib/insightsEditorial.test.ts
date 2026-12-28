import { describe, expect, it } from "vitest";
import {
  activeEditorPickCount,
  adminCounterFilters,
  adminPostCounts,
  editorPickRejection,
  isDailyNewsArchive,
  isEditorPickEligible,
  matchesAdminPostFilter,
  matchesAdminPostSearch,
  MAX_EDITOR_PICKS,
} from "./insightsEditorial";

describe("Daily-news archive identity", () => {
  it("identifies the historical daily-market series without deciding its visibility", () => {
    expect(
      isDailyNewsArchive("Daily Market News Update — 13th-14th December 2026"),
    ).toBe(true);
  });
  it("does not identify unrelated daily references or considered weekly analysis", () => {
    expect(
      isDailyNewsArchive(
        "Re: Announcing Daily Movers and Shakers - By Email and WhatsApp",
      ),
    ).toBe(false);
    expect(isDailyNewsArchive("Weekly Market Impact")).toBe(false);
  });
});

describe("Admin discovery and Editor’s Picks", () => {
  const eligible = {
    id: "pick",
    title: "Bond guide",
    status: "published",
    is_featured: true,
    collection_id: null,
  };

  it("opens each counter as a complete list without inherited search or filters", () => {
    expect(adminCounterFilters("picks")).toEqual({
      search: "",
      status: "all",
      category: "all",
      format: "all",
      postType: "all",
      editorPicksOnly: true,
      editorialReview: "all",
      page: 1,
    });
    expect(adminCounterFilters("reviews")).toEqual({
      search: "",
      status: "all",
      category: "all",
      format: "all",
      postType: "all",
      editorPicksOnly: false,
      editorialReview: "pending",
      page: 1,
    });
    expect(adminCounterFilters("archived")).toEqual({
      search: "",
      status: "archived",
      category: "all",
      format: "all",
      postType: "all",
      editorPicksOnly: false,
      editorialReview: "all",
      page: 1,
    });
    expect(adminCounterFilters("all").status).toBe("all");
  });

  it("searches trimmed titles, summaries and tags without relying on title wording", () => {
    expect(
      matchesAdminPostSearch(
        {
          title: "Portfolio review",
          excerpt: "Understand your CAS",
          tags: ["KFintech"],
          status: "published",
        },
        "  cas  ",
      ),
    ).toBe(true);
    expect(
      matchesAdminPostSearch(
        {
          title: "Portfolio review",
          excerpt: null,
          tags: ["KFintech"],
          status: "published",
        },
        "fintech",
      ),
    ).toBe(true);
    expect(
      matchesAdminPostSearch(
        {
          title: "Portfolio review",
          excerpt: null,
          tags: [],
          status: "published",
        },
        "bonds",
      ),
    ).toBe(false);
  });

  it("allows only published standalone articles as active Editor’s Picks", () => {
    expect(isEditorPickEligible(eligible)).toBe(true);
    expect(isEditorPickEligible({ ...eligible, status: "draft" })).toBe(false);
    expect(isEditorPickEligible({ ...eligible, collection_id: "course" })).toBe(
      false,
    );
  });

  it("counts only visible picks and blocks a seventh without blocking removal", () => {
    const picks = Array.from({ length: MAX_EDITOR_PICKS }, (_, index) => ({
      ...eligible,
      id: String(index),
    }));
    expect(
      activeEditorPickCount([...picks, { ...eligible, status: "draft" }]),
    ).toBe(MAX_EDITOR_PICKS);
    expect(
      editorPickRejection(
        { ...eligible, id: "new", is_featured: false },
        picks,
      ),
    ).toContain("maximum 6");
    expect(
      editorPickRejection(
        { ...eligible, is_featured: false, status: "draft" },
        [],
      ),
    ).toContain("published standalone");
    expect(editorPickRejection(eligible, picks)).toBeNull();
  });
});

describe("Admin archive visibility", () => {
  const posts = [
    { title: "Daily Market News Update — December 2026", status: "archived" },
    { title: "Investment guide", status: "published" },
    { title: "Daily Market News Update — unpublished", status: "draft" },
    { title: "Daily Market News Update — republished", status: "published" },
  ];
  it("counts daily editions in their actual status, including the hidden archive", () => {
    expect(adminPostCounts(posts)).toEqual({
      all: 4,
      published: 2,
      draft: 1,
      archived: 1,
    });
  });
  it("shows archived daily editions in the real Archived filter", () => {
    expect(
      posts.filter((post) => matchesAdminPostFilter(post, "archived")),
    ).toEqual([posts[0]]);
  });
  it("returns republished daily editions to the Published filter", () => {
    expect(
      posts.filter((post) => matchesAdminPostFilter(post, "published")),
    ).toEqual([posts[1], posts[3]]);
  });
});

it("finds course lessons by their explicit topic or lesson title", () => {
  const lesson = {
    title: "Legacy headline",
    status: "draft",
    topic_title: "Understand the exposure",
    lesson_title: "Choose your benchmark",
  };
  expect(matchesAdminPostSearch(lesson, "exposure")).toBe(true);
  expect(matchesAdminPostSearch(lesson, "benchmark")).toBe(true);
  expect(matchesAdminPostSearch(lesson, "taxation")).toBe(false);
});
