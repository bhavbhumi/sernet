import { describe, expect, it, vi } from "vitest";
const query = {
  select: vi.fn(),
  eq: vi.fn(),
  or: vi.fn(),
  order: vi.fn(),
  limit: vi.fn(),
};
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => query },
}));
import { articleVersionsQueryOptions } from "./articleVersions";

describe("published story choices", () => {
  it("loads only the explicit root and its published versions", async () => {
    const root = "e11e2026-1228-4a10-a101-000000000006";
    query.select.mockReturnValue(query);
    query.eq.mockReturnValue(query);
    query.or.mockReturnValue(query);
    query.order.mockReturnValue(query);
    query.limit.mockResolvedValue({ data: [{ id: root }], error: null });
    expect(await articleVersionsQueryOptions(root).queryFn()).toEqual([
      { id: root },
    ]);
    expect(query.eq).toHaveBeenCalledWith("status", "published");
    expect(query.or).toHaveBeenCalledWith(
      `id.eq.${root},companion_of.eq.${root}`,
    );
  });
  it("does not turn a failed read into an empty set of available formats", async () => {
    query.limit.mockResolvedValue({
      data: null,
      error: new Error("Unavailable"),
    });
    await expect(
      articleVersionsQueryOptions(
        "e11e2026-1228-4a10-a101-000000000006",
      ).queryFn(),
    ).rejects.toThrow("Unavailable");
  });
});
