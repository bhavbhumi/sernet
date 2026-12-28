import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ createUser: vi.fn(), role: "admin" }));
vi.mock("./env.server", () => ({
  serverEnv: (key: string) =>
    key === "SUPABASE_URL" ? "https://example.invalid" : "test-private-key",
}));
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    auth: {
      getUser: async () => ({ data: { user: { id: "caller" } }, error: null }),
      admin: { createUser: mocks.createUser },
    },
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({
            data: { role: mocks.role },
            error: null,
          }),
        }),
      }),
    }),
  }),
}));
import { handle } from "./manageUsers.server";

describe("privileged account creation handler", () => {
  beforeEach(() => {
    mocks.createUser.mockReset();
    mocks.role = "admin";
  });
  it("rejects an admin creating a super admin before creating any account", async () => {
    const response = await handle(
      new Request("https://example.invalid", {
        method: "POST",
        headers: {
          authorization: "Bearer user-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ action: "create_user", role: "super_admin" }),
      }),
    );
    expect(response.status).toBe(403);
    expect(mocks.createUser).not.toHaveBeenCalled();
  });
  it("rejects invalid roles before creating an account even for the owner", async () => {
    mocks.role = "super_admin";
    const response = await handle(
      new Request("https://example.invalid", {
        method: "POST",
        headers: {
          authorization: "Bearer user-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ action: "create_user", role: "invalid" }),
      }),
    );
    expect(response.status).toBe(400);
    expect(mocks.createUser).not.toHaveBeenCalled();
  });
});
