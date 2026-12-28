import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({
  cached: false,
  hidden: false,
  filters: [] as [string, unknown][],
  fetch: vi.fn(),
}));
vi.mock("./env.server", () => ({ serverEnv: () => "test-config" }));
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    from: (table: string) => {
      const query = {
        select: () => query,
        eq: (key: string, value: unknown) => {
          mocks.filters.push([key, value]);
          return query;
        },
        maybeSingle: async () => ({
          data:
            table === "articles"
              ? mocks.hidden
                ? null
                : {
                    title: "Published article",
                    body: "A complete stored article",
                  }
              : mocks.cached
                ? {
                    tldr: "Saved summary",
                    key_points: [],
                    sentiment: "neutral",
                    read_time: "1 min",
                  }
                : null,
        }),
      };
      return query;
    },
  }),
}));
import { handle } from "./summarizeContent.server";
describe("summary generation authority", () => {
  beforeEach(() => {
    mocks.cached = false;
    mocks.hidden = false;
    mocks.filters = [];
    mocks.fetch.mockReset();
    vi.stubGlobal("fetch", mocks.fetch);
  });
  it("rejects an anonymous cache miss before any metered request", async () => {
    const response = await handle(
      new Request("https://example.invalid", {
        method: "POST",
        body: JSON.stringify({
          contentId: "11111111-1111-4111-8111-111111111111",
        }),
      }),
    );
    expect(response.status).toBe(401);
    expect(mocks.fetch).not.toHaveBeenCalled();
  });
  it("keeps a published cached summary available to visitors at no generation cost", async () => {
    mocks.cached = true;
    const response = await handle(
      new Request("https://example.invalid", {
        method: "POST",
        body: JSON.stringify({
          contentId: "11111111-1111-4111-8111-111111111111",
        }),
      }),
    );
    expect(response.status).toBe(200);
    expect((await response.json()).cached).toBe(true);
    expect(mocks.fetch).not.toHaveBeenCalled();
    expect(mocks.filters).toContainEqual(["status", "published"]);
  });
  it("never returns a cached summary for an unpublished article", async () => {
    mocks.hidden = true;
    mocks.cached = true;
    const response = await handle(
      new Request("https://example.invalid", {
        method: "POST",
        body: JSON.stringify({
          contentId: "11111111-1111-4111-8111-111111111111",
        }),
      }),
    );
    expect(response.status).toBe(404);
    expect(mocks.fetch).not.toHaveBeenCalled();
  });
});
