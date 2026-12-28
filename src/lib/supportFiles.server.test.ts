import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({
  file: null as { file_url: string } | null,
  filters: [] as [string, unknown][],
  sign: vi.fn(),
}));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from: () => {
      const query = {
        select: () => query,
        eq: (key: string, value: unknown) => {
          mocks.filters.push([key, value]);
          return query;
        },
        maybeSingle: async () => ({ data: mocks.file, error: null }),
      };
      return query;
    },
    storage: { from: () => ({ createSignedUrl: mocks.sign }) },
  },
}));
import { publishedSupportFile } from "./supportFiles.server";
describe("published-only support file signing", () => {
  beforeEach(() => {
    mocks.file = null;
    mocks.filters = [];
    mocks.sign.mockReset();
  });
  it("does not sign a hidden or missing document", async () => {
    expect(
      await publishedSupportFile("11111111-1111-4111-8111-111111111111"),
    ).toBeNull();
    expect(mocks.filters).toContainEqual(["status", "published"]);
    expect(mocks.sign).not.toHaveBeenCalled();
  });
  it("signs only the stored file of a published document", async () => {
    mocks.file = {
      file_url: `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/support-documents/form.txt`,
    };
    mocks.sign.mockResolvedValue({
      data: { signedUrl: "https://example.invalid/signed-file" },
      error: null,
    });
    expect(
      await publishedSupportFile("11111111-1111-4111-8111-111111111111"),
    ).toBe("https://example.invalid/signed-file");
    expect(mocks.sign).toHaveBeenCalledWith("form.txt", 60);
  });
});
