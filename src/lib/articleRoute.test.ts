import { beforeEach, describe, expect, it, vi } from "vitest";
import { QueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { articleQueryOptions, loadArticleForRoute } from "./articleRoute";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: vi.fn() },
}));
const id = "c7a4d9f2-82e1-4a65-b3d8-6f0b1c9e2026";
function response(data: object | null, error: object | null = null) {
  const chain = { select: vi.fn(), eq: vi.fn(), maybeSingle: vi.fn() };
  chain.select.mockReturnValue(chain);
  chain.eq.mockReturnValue(chain);
  chain.maybeSingle.mockResolvedValue({ data, error });
  vi.mocked(supabase.from).mockReturnValue(chain as never);
  return chain;
}

describe("published article lookup", () => {
  beforeEach(() => vi.clearAllMocks());
  it("returns not found when a published record does not exist and never reads drafts", async () => {
    const chain = response(null);
    await expect(articleQueryOptions(id).queryFn()).rejects.toMatchObject({
      isNotFound: true,
    });
    expect(chain.eq).toHaveBeenCalledWith("status", "published");
    expect(chain.eq).toHaveBeenCalledWith("id", id);
  });
  it("preserves temporary service errors rather than reporting a missing article", async () => {
    const error = new Error("Temporary outage");
    response(null, error);
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    await expect(loadArticleForRoute(client, id)).rejects.toBe(error);
    client.clear();
  });
  it("rejects malformed IDs before querying", async () => {
    const client = new QueryClient();
    await expect(
      loadArticleForRoute(client, "not-an-id"),
    ).rejects.toMatchObject({ isNotFound: true });
    expect(supabase.from).not.toHaveBeenCalled();
    client.clear();
  });
});
