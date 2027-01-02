import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ToolkitAdminPreview } from "./ToolkitAdminPreview";
import type { Toolkit } from "@/lib/toolkits";

const auth = vi.hoisted(() => ({ getSession: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth } }));
vi.mock("./ToolkitDetailContent", () => ({
  ToolkitDetailContent: () => <div>Toolkit metadata</div>,
}));
const toolkit: Toolkit = {
  id: "kit-id",
  slug: "family-financial-emergency-kit",
  title: "Family Financial Emergency Kit",
  short_description: "Blank checklist",
  intended_audience: "Indian households and caregivers",
  cover_url: null,
  category: { id: "category", name: "Family Finance", slug: "family-finance" },
  status: "draft",
  is_featured: false,
  published_at: null,
  updated_at: "2027-01-02T00:00:00Z",
  version: {
    id: "a0000000-0000-4000-8000-000000000001",
    version_number: "1.1",
    file_type: "application/pdf",
    file_name: "original.pdf",
    file_size_bytes: 203310,
  },
};
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Private Toolkit administrator preview", () => {
  it("requires a session and never requests the public file endpoint for a draft", async () => {
    auth.getSession.mockResolvedValue({ data: { session: null } });
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    render(
      <ToolkitAdminPreview toolkit={toolkit} versions={[toolkit.version]} />,
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Sign in as an authorized administrator",
    );
    expect(fetcher).not.toHaveBeenCalled();
    expect(
      screen.queryByRole("link", { name: "Download original" }),
    ).not.toBeInTheDocument();
  });
  it("prepares bearer-authenticated original downloads and revokes local links on close", async () => {
    auth.getSession.mockResolvedValue({
      data: { session: { access_token: "test-session-not-real" } },
    });
    const create = vi.fn(() => "blob:private-preview");
    const revoke = vi.fn();
    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      value: create,
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      value: revoke,
    });
    const blob = new Blob([new Uint8Array([37, 80, 68, 70, 255])], {
      type: "application/pdf",
    });
    const fetcher = vi.fn(async (_url: string, _options: RequestInit) => ({
      ok: true,
      blob: async () => blob,
    }));
    vi.stubGlobal("fetch", fetcher);
    const view = render(
      <ToolkitAdminPreview toolkit={toolkit} versions={[toolkit.version]} />,
    );
    const link = await screen.findByRole("link", { name: "Download original" });
    expect(link).toHaveAttribute("download", "original.pdf");
    expect(link).toHaveAttribute("href", "blob:private-preview");
    expect(fetcher.mock.calls[0]?.[0]).toBe(
      `/api/toolkits/${toolkit.slug}/admin-file?version=${toolkit.version.id}`,
    );
    expect(create).toHaveBeenCalledWith(blob);
    view.unmount();
    await waitFor(() =>
      expect(revoke).toHaveBeenCalledWith("blob:private-preview"),
    );
  });
});
