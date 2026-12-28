import { beforeEach, describe, expect, it, vi } from "vitest";
import { supabase } from "@/integrations/supabase/client";
import {
  insightsCalendarQueryOptions,
  insightsCollectionQueryOptions,
  insightsPageNumber,
  insightsPagePath,
  insightsQueryOptions,
  validateInsightsSearch,
} from "./insightsPosts";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: vi.fn(), rpc: vi.fn() },
}));

function builder(result: {
  data?: unknown;
  count?: number | null;
  error?: unknown;
}) {
  const chain: Record<string, ReturnType<typeof vi.fn>> = {};
  for (const method of [
    "select",
    "eq",
    "in",
    "is",
    "not",
    "or",
    "contains",
    "overlaps",
    "ilike",
    "order",
    "range",
    "limit",
  ])
    chain[method] = vi.fn().mockReturnValue(chain);
  chain["maybeSingle"] = vi.fn(() => Promise.resolve(result));
  chain["then"] = vi.fn((resolve) => Promise.resolve(result).then(resolve));
  return chain;
}

const collectionRow = {
  id: "collection-1",
  slug: "sif-investor-playbook",
  title: "SIF Investor Playbook",
  description:
    "A practical investor guide to SIF structures, strategies, risks and decisions.",
  kind: "course",
  post_type: "Investment",
  category: "Specialized Investment Funds (SIF)",
  sub_category: null,
  cover_url: "https://example.com/sif-cover.webp",
};

const collectionStatsRow = {
  parts: 15,
  has_read: true,
  has_watch: false,
  has_listen: false,
};
const readStats = { parts: 15, format: "Read", availableFormats: ["Read"] };

function mockFrom(...builders: ReturnType<typeof builder>[]) {
  const mocked = vi.mocked(supabase.from).mockReset();
  for (const item of builders) mocked.mockReturnValueOnce(item as never);
}

describe("Insights public pagination and collections", () => {
  beforeEach(() => vi.clearAllMocks());

  it("paginates story rows rather than independently paging companion versions", async () => {
    const cards = builder({
      data: [
        {
          id: "primary",
          title: "Story",
          companions: [{ id: "image", media_kind: "image" }],
        },
      ],
      count: 13,
      error: null,
    });
    const facets = builder({ data: [], error: null });
    mockFrom(cards, facets);
    const result = await insightsQueryOptions({
      page: 2,
      kind: "article",
    }).queryFn();
    expect(supabase.from).toHaveBeenCalledWith("insights_story_posts");
    expect(cards["range"]).toHaveBeenCalledWith(12, 23);
    expect(result.posts).toHaveLength(1);
    expect(result.posts[0]?.companions).toHaveLength(1);
    expect(result.total).toBe(13);
  });

  it.each([
    ["Watch", ["image", "gif", "video"]],
    ["Listen", ["audio"]],
    ["Read", ["text", "image_text"]],
  ])(
    "matches %s across all published story versions",
    async (format, kinds) => {
      const cards = builder({ data: [], count: 0, error: null });
      const facets = builder({ data: [], error: null });
      mockFrom(cards, facets);
      await insightsQueryOptions({
        q: "story",
        format: format as string,
      }).queryFn();
      expect(cards["overlaps"]).toHaveBeenCalledWith("story_kinds", kinds);
    },
  );

  it("keeps topic, category, tag and query in crawlable page links", () => {
    expect(
      insightsPagePath(
        { tab: "investment", category: "Mutual Funds", tag: "SIP", q: "Funds" },
        2,
      ),
    ).toBe(
      "/insights?tab=investment&category=Mutual+Funds&tag=SIP&q=Funds&page=2",
    );
  });

  it("normalises invalid pages and ignores unrecognised search fields", () => {
    expect(insightsPageNumber("NaN")).toBe(1);
    expect(insightsPageNumber("-2")).toBe(1);
    expect(insightsPageNumber("1.5")).toBe(1);
    expect(
      validateInsightsSearch({ page: 2, tab: "investment", private: "hidden" }),
    ).toEqual({ page: 2, tab: "investment" });
    expect(validateInsightsSearch({ page: "2" }).page).toBe(2);
  });

  it("reads one page, uses exact totals and preserves direct tag discovery", async () => {
    const cards = builder({ data: [], count: 30, error: null });
    const facets = builder({
      data: [
        {
          category: "Mutual Funds",
          sub_category: "Equity",
          media_kind: "text",
        },
      ],
      error: null,
    });
    mockFrom(cards, facets);
    const data = await insightsQueryOptions({
      page: "2",
      tab: "investment",
      category: "Mutual Funds",
      tag: "SIP",
    }).queryFn();
    expect(cards["range"]).toHaveBeenCalledWith(12, 23);
    expect(cards["eq"]).toHaveBeenCalledWith("status", "published");
    expect(cards["is"]).not.toHaveBeenCalled();
    expect(cards["eq"]).toHaveBeenCalledWith("post_type", "Investment");
    expect(cards["contains"]).toHaveBeenCalledWith("tags", ["SIP"]);
    expect(data.total).toBe(30);
    expect(data.collections).toEqual([]);
    expect(data.categories).toEqual(["Mutual Funds"]);
    expect(data.subcategories).toEqual({ "Mutual Funds": ["Equity"] });
    expect(data.availableFormats).toEqual(["Read"]);
  });

  it("shows a collection on the overall page while excluding its lessons from standalone articles", async () => {
    const cards = builder({ data: [], count: 22, error: null });
    const collections = builder({ data: [collectionRow], error: null });
    const parts = builder({ data: collectionStatsRow, error: null });
    const facets = builder({ data: [], error: null });
    mockFrom(
      cards,
      collections,
      builder({ data: [], error: null }),
      parts,
      facets,
    );
    const data = await insightsQueryOptions({}).queryFn();
    expect(cards["is"]).toHaveBeenCalledWith("collection_id", null);
    expect(cards["eq"]).toHaveBeenCalledWith("is_featured", false);
    expect(cards["range"]).toHaveBeenCalledWith(0, 11);
    expect(parts["eq"]).toHaveBeenCalledWith("collection_id", "collection-1");
    expect(data.total).toBe(22);
    expect(data.collections).toEqual([{ ...collectionRow, ...readStats }]);
  });

  it("loads Editor’s Picks separately with the same category and format boundaries", async () => {
    const cards = builder({ data: [], count: 8, error: null });
    const collections = builder({ data: [], error: null });
    const picks = builder({
      data: [{ id: "featured-1", is_featured: true }],
      error: null,
    });
    const facets = builder({
      data: [
        {
          category: "Mutual Funds",
          sub_category: "Equity",
          media_kind: "video",
        },
      ],
      error: null,
    });
    mockFrom(cards, collections, picks, facets);
    const data = await insightsQueryOptions({
      category: "Mutual Funds",
      sub: "Equity",
      format: "Watch",
    }).queryFn();
    expect(picks["eq"]).toHaveBeenCalledWith("is_featured", true);
    expect(picks["eq"]).toHaveBeenCalledWith("category", "Mutual Funds");
    expect(picks["eq"]).toHaveBeenCalledWith("sub_category", "Equity");
    expect(picks["overlaps"]).toHaveBeenCalledWith("story_kinds", [
      "image",
      "gif",
      "video",
    ]);
    expect(data.editorPicks).toHaveLength(1);
    expect(data.availableFormats).toEqual(["Watch"]);
  });

  it("searches the maintained title, summary and tag text with literal wildcards escaped", async () => {
    const cards = builder({ data: [], count: 1, error: null });
    const facets = builder({ data: [], error: null });
    mockFrom(cards, facets);
    await insightsQueryOptions({ q: "  CAS_100%  " }).queryFn();
    expect(cards["ilike"]).toHaveBeenCalledWith(
      "search_text",
      "%CAS\\_100\\%%",
    );
    expect(cards["is"]).not.toHaveBeenCalledWith("collection_id", null);
    expect(cards["eq"]).not.toHaveBeenCalledWith("is_featured", false);
  });

  it("keeps relevant collections visible within a selected subcategory", async () => {
    const cards = builder({ data: [], count: 0, error: null });
    const collections = builder({
      data: [
        { ...collectionRow, category: "Markets", sub_category: "Triggers" },
      ],
      error: null,
    });
    const parts = builder({ data: collectionStatsRow, error: null });
    const facets = builder({ data: [], error: null });
    mockFrom(
      cards,
      collections,
      builder({ data: [], error: null }),
      parts,
      facets,
    );
    await insightsQueryOptions({
      category: "Markets",
      sub: "Triggers",
    }).queryFn();
    expect(collections["or"]).toHaveBeenCalledWith(
      'sub_category.eq."Triggers",sub_category.is.null',
    );
  });

  it("uses the same collection behaviour within the SIF category", async () => {
    const cards = builder({ data: [], count: 0, error: null });
    const collections = builder({ data: [collectionRow], error: null });
    const parts = builder({ data: collectionStatsRow, error: null });
    const facets = builder({ data: [], error: null });
    mockFrom(
      cards,
      collections,
      builder({ data: [], error: null }),
      parts,
      facets,
    );
    const data = await insightsQueryOptions({
      category: "Specialized Investment Funds (SIF)",
    }).queryFn();
    expect(cards["is"]).toHaveBeenCalledWith("collection_id", null);
    expect(collections["or"]).toHaveBeenCalledWith(
      'category.eq."Specialized Investment Funds (SIF)",category.is.null',
    );
    expect(data.total).toBe(0);
    expect(data.collections).toHaveLength(1);
  });

  it("keeps other category listings in publication chronology", async () => {
    const cards = builder({ data: [], count: 1, error: null });
    const collections = builder({ data: [], error: null });
    const facets = builder({ data: [], error: null });
    mockFrom(cards, collections, builder({ data: [], error: null }), facets);
    await insightsQueryOptions({ category: "Mutual Funds" }).queryFn();
    expect(cards["order"]).toHaveBeenNthCalledWith(1, "story_published_at", {
      ascending: false,
      nullsFirst: false,
    });
  });

  it.each([{ tag: "SIF Investor Playbook" }, { q: "SIF Investor Playbook" }])(
    "allows direct series discovery in descending part order: %j",
    async (search) => {
      const cards = builder({ data: [], count: 15, error: null });
      const facets = builder({ data: [], error: null });
      mockFrom(cards, facets);
      await insightsQueryOptions({ ...search, page: 2 }).queryFn();
      expect(cards["is"]).not.toHaveBeenCalled();
      expect(cards["order"]).toHaveBeenNthCalledWith(1, "title", {
        ascending: false,
      });
      expect(cards["range"]).toHaveBeenCalledWith(12, 23);
    },
  );

  it("does not turn query failures into an empty catalogue", async () => {
    const failed = builder({
      data: null,
      count: null,
      error: new Error("Service unavailable"),
    });
    mockFrom(failed);
    await expect(insightsQueryOptions({}).queryFn()).rejects.toThrow(
      "Service unavailable",
    );
  });

  it("keeps publication status as the visibility boundary without title exclusions", async () => {
    const cards = builder({ data: [], count: 1, error: null });
    const collections = builder({ data: [], error: null });
    const facets = builder({ data: [], error: null });
    mockFrom(cards, collections, builder({ data: [], error: null }), facets);
    await insightsQueryOptions({}).queryFn();
    expect(cards["ilike"]).not.toHaveBeenCalledWith(
      "title",
      "Daily Market News Update%",
    );
    expect(facets["ilike"]).not.toHaveBeenCalledWith(
      "title",
      "Daily Market News Update%",
    );
  });

  it("returns not found rather than an indexable empty page beyond the last page", async () => {
    const cards = builder({ data: [], count: 12, error: null });
    mockFrom(cards);
    await expect(
      insightsQueryOptions({ page: 2 }).queryFn(),
    ).rejects.toMatchObject({ isNotFound: true });
  });

  it("recognises an out-of-range response without swallowing other errors", async () => {
    const cards = builder({
      data: null,
      count: null,
      error: { code: "PGRST103", message: "Requested range not satisfiable" },
    });
    mockFrom(cards);
    await expect(
      insightsQueryOptions({ page: 99999 }).queryFn(),
    ).rejects.toMatchObject({ isNotFound: true });
  });

  it("loads a published collection with its explicitly numbered lessons", async () => {
    const collection = builder({ data: collectionRow, error: null });
    const lessons = builder({
      data: [{ id: "lesson-15", collection_part: 15 }],
      error: null,
    });
    mockFrom(collection, lessons);
    const data = await insightsCollectionQueryOptions(
      "sif-investor-playbook",
    ).queryFn();
    expect(lessons["eq"]).toHaveBeenCalledWith("collection_id", "collection-1");
    expect(lessons["order"]).toHaveBeenNthCalledWith(1, "collection_part", {
      ascending: false,
      nullsFirst: false,
    });
    expect(data.collection.parts).toBe(1);
    expect(data.lessons).toHaveLength(1);
  });

  it("lists series by edition date rather than part number", async () => {
    const collection = builder({
      data: { ...collectionRow, kind: "series" },
      error: null,
    });
    const lessons = builder({
      data: [{ id: "latest", media_kind: "video" }],
      error: null,
    });
    mockFrom(collection, lessons);
    const data = await insightsCollectionQueryOptions(
      "sif-investor-playbook",
    ).queryFn();
    expect(lessons["order"]).toHaveBeenNthCalledWith(1, "item_date", {
      ascending: false,
      nullsFirst: false,
    });
    expect(data.collection.format).toBe("Watch");
  });

  it("does not expose a missing or unpublished collection", async () => {
    const collection = builder({ data: null, error: null });
    mockFrom(collection);
    await expect(
      insightsCollectionQueryOptions("sif-investor-playbook").queryFn(),
    ).rejects.toMatchObject({ isNotFound: true });
  });
});

describe("Four publication types and calendar discovery", () => {
  beforeEach(() => vi.clearAllMocks());
  it("keeps publication type and valid dates in shareable links", () => {
    expect(
      insightsPagePath(
        { kind: "series", date: "2026-12-17", format: "Read" },
        2,
      ),
    ).toBe("/insights?format=Read&kind=series&date=2026-12-17&page=2");
    expect(
      validateInsightsSearch({ kind: "series", date: "2026-02-30" }),
    ).toEqual({ kind: "series" });
    expect(
      validateInsightsSearch({ kind: "unknown", date: "2026-12-17" }),
    ).toEqual({ date: "2026-12-17" });
  });
  it("shows only standalone articles when Article is selected, even in search", async () => {
    const cards = builder({ data: [], count: 0, error: null });
    const facets = builder({ data: [], error: null });
    mockFrom(cards, facets);
    const result = await insightsQueryOptions({
      kind: "article",
      q: "investor",
    }).queryFn();
    expect(cards["is"]).toHaveBeenCalledWith("collection_id", null);
    expect(result.collections).toEqual([]);
  });
  it("selects only Series parents and does not duplicate editions in ordinary browsing", async () => {
    const parents = builder({ data: [{ id: "series-1" }], error: null });
    const cards = builder({ data: [], count: 0, error: null });
    const collections = builder({ data: [], error: null });
    const facets = builder({ data: [], error: null });
    mockFrom(parents, cards, collections, facets);
    await insightsQueryOptions({ kind: "series" }).queryFn();
    expect(parents["eq"]).toHaveBeenCalledWith("kind", "series");
    expect(collections["eq"]).toHaveBeenCalledWith("kind", "series");
    expect(cards["in"]).toHaveBeenCalledWith("collection_id", [
      "00000000-0000-0000-0000-000000000000",
    ]);
    expect(facets["in"]).toHaveBeenCalledWith("collection_id", ["series-1"]);
  });
  it("uses saved dates with publication-time fallback and keeps featured articles on date results", async () => {
    const cards = builder({ data: [], count: 0, error: null });
    const facets = builder({ data: [], error: null });
    mockFrom(cards, facets);
    await insightsQueryOptions({
      kind: "article",
      date: "2026-12-31",
    }).queryFn();
    expect(cards["contains"]).toHaveBeenCalledWith("story_dates", [
      "2026-12-31",
    ]);
    expect(cards["eq"]).not.toHaveBeenCalledWith("is_featured", false);
  });
  it("sends all active filters to the database month aggregate, excluding pagination and selected date", async () => {
    vi.mocked(supabase.rpc).mockResolvedValue({
      data: [{ day: "2026-12-17", article_count: 18 }],
      error: null,
    } as never);
    const result = await insightsCalendarQueryOptions(
      {
        kind: "collection",
        format: "Read",
        category: "Mutual Funds",
        sub: "Equity",
        tag: "SIP",
        q: "cost",
        date: "2026-12-17",
        page: 3,
      },
      "2026-12",
    ).queryFn();
    expect(supabase.rpc).toHaveBeenCalledWith(
      "insights_story_calendar_entries",
      expect.objectContaining({
        _month: "2026-12-01",
        _kind: "collection",
        _format: "Read",
        _category: "Mutual Funds",
        _sub: "Equity",
        _tag: "SIP",
        _query: "cost",
      }),
    );
    expect(result[0]?.article_count).toBe(18);
  });
  it("keeps numbered Collection chapters in descending cards after reclassification", async () => {
    const collection = builder({
      data: { ...collectionRow, kind: "collection" },
      error: null,
    });
    const lessons = builder({
      data: [{ id: "chapter-18", collection_part: 18 }],
      error: null,
    });
    mockFrom(collection, lessons);
    await insightsCollectionQueryOptions(
      "mutual-fund-investor-playbook",
    ).queryFn();
    expect(lessons["order"]).toHaveBeenNthCalledWith(1, "collection_part", {
      ascending: false,
      nullsFirst: false,
    });
  });
});
