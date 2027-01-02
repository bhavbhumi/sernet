import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  deliverToolkitFile,
  type ToolkitDeliveryFile,
} from "./toolkitDelivery.server";
import {
  privateToolkitCover,
  privateToolkitCoverPath,
  toolkitCoverUrl,
  TOOLKIT_PRIVATE_BUCKET,
  validToolkitStoragePath,
} from "./toolkitStorage";

const id = "a0000000-0000-4000-8000-000000000001";
const oldId = "a0000000-0000-4000-8000-000000000002";
const slug = "family-financial-emergency-kit";
const state = vi.hoisted(() => ({
  rows: {} as Record<string, Record<string, unknown>[]>,
}));
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    from: (table: string) => {
      let rows = state.rows[table] ?? [];
      const query = {
        select: () => query,
        eq: (column: string, value: unknown) => {
          rows = rows.filter((row) => row[column] === value);
          return query;
        },
        maybeSingle: async () => ({ data: rows[0] ?? null, error: null }),
      };
      return query;
    },
  }),
}));
import { readPublishedToolkitFile } from "./toolkits.server";

const file: ToolkitDeliveryFile = {
  storage_bucket: TOOLKIT_PRIVATE_BUCKET,
  file_path: `toolkits/${slug}/versions/original.pdf`,
  file_name: "original.pdf",
  file_type: "application/pdf",
  file_size_bytes: 5,
};
const bytes = new Uint8Array([37, 80, 68, 70, 0, 255, 128, 13, 10]);

beforeEach(() => {
  vi.stubEnv("SUPABASE_URL", "https://backend.invalid");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "public-test-key");
  state.rows = {
    toolkits: [
      {
        id: "toolkit-id",
        slug,
        status: "published",
        current_version_id: id,
        cover_url: privateToolkitCover(`toolkits/${slug}/cover/cover.webp`),
      },
    ],
    toolkit_versions: [
      { ...file, id, toolkit_id: "toolkit-id" },
      { ...file, id: oldId, toolkit_id: "toolkit-id", file_name: "old.pdf" },
    ],
  };
});

function dependencies() {
  return {
    authorize: vi.fn(async () => null as Response | null),
    lookup: vi.fn((key: string, _version: string | null, cover: boolean) =>
      readPublishedToolkitFile(key, cover),
    ),
    upstream: vi.fn(async (_file: ToolkitDeliveryFile) => new Response(bytes)),
  };
}

describe("Toolkit private delivery", () => {
  it("denies anonymous admin access before looking up a draft or reading storage", async () => {
    const deps = dependencies();
    deps.authorize.mockResolvedValue(
      new Response("Unauthorized", { status: 401 }),
    );
    const response = await deliverToolkitFile(
      new Request(
        `https://app.invalid/api/toolkits/${slug}/admin-file?version=${id}`,
      ),
      slug,
      true,
      deps,
    );
    expect(response.status).toBe(401);
    expect(deps.lookup).not.toHaveBeenCalled();
    expect(deps.upstream).not.toHaveBeenCalled();
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  });
  it("denies signed-in non-administrators before querying files", async () => {
    const deps = dependencies();
    deps.authorize.mockResolvedValue(
      new Response("Forbidden", { status: 403 }),
    );
    const response = await deliverToolkitFile(
      new Request(`https://app.invalid/admin-file?version=${id}`),
      slug,
      true,
      deps,
    );
    expect(response.status).toBe(403);
    expect(deps.lookup).not.toHaveBeenCalled();
  });
  it.each(["draft", "archived"])(
    "excludes %s files and covers from public delivery",
    async (status) => {
      state.rows["toolkits"]![0]!["status"] = status;
      for (const query of ["", "?cover=1"]) {
        const deps = dependencies();
        const response = await deliverToolkitFile(
          new Request(`https://app.invalid/file${query}`),
          slug,
          false,
          deps,
        );
        expect(response.status).toBe(404);
        expect(deps.upstream).not.toHaveBeenCalled();
      }
    },
  );
  it("public delivery resolves only the current published version and rejects historical selection", async () => {
    const deps = dependencies();
    const response = await deliverToolkitFile(
      new Request("https://app.invalid/file?download=1"),
      slug,
      false,
      deps,
    );
    expect(response.status).toBe(200);
    expect(deps.upstream.mock.calls[0]?.[0]).toMatchObject({
      file_name: "original.pdf",
    });
    expect(response.headers.get("Content-Disposition")).toContain(
      "attachment;",
    );
    expect(new Uint8Array(await response.arrayBuffer())).toEqual(bytes);
    const denied = await deliverToolkitFile(
      new Request(`https://app.invalid/file?version=${oldId}`),
      slug,
      false,
      deps,
    );
    expect(denied.status).toBe(404);
    expect(deps.upstream).toHaveBeenCalledTimes(1);
  });
  it("allows authorized admin draft and historical downloads without changing original bytes", async () => {
    const deps = dependencies();
    deps.lookup.mockImplementation(async (_slug, version) =>
      version === oldId ? { ...file, file_name: "old.pdf" } : file,
    );
    const response = await deliverToolkitFile(
      new Request(`https://app.invalid/admin-file?version=${oldId}&download=1`),
      slug,
      true,
      deps,
    );
    expect(deps.authorize).toHaveBeenCalledOnce();
    expect(deps.lookup).toHaveBeenCalledWith(slug, oldId, false);
    expect(response.status).toBe(200);
    expect(new Uint8Array(await response.arrayBuffer())).toEqual(bytes);
    expect(response.headers.get("Content-Disposition")).toContain("old.pdf");
  });
  it("serves published covers through the same guarded delivery path", async () => {
    const deps = dependencies();
    const response = await deliverToolkitFile(
      new Request("https://app.invalid/file?cover=1"),
      slug,
      false,
      deps,
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("image/webp");
    expect(deps.upstream.mock.calls[0]?.[0]).toMatchObject({
      storage_bucket: TOOLKIT_PRIVATE_BUCKET,
      file_path: `toolkits/${slug}/cover/cover.webp`,
    });
  });
  it("rejects invalid version ownership, unrelated buckets and traversal paths", async () => {
    for (const entry of [
      null,
      { ...file, storage_bucket: "cms-resumes" },
      { ...file, file_path: `toolkits/${slug}/versions/../secret.pdf` },
      { ...file, file_path: "unrelated/other/versions/file.pdf" },
    ]) {
      const deps = dependencies();
      deps.lookup.mockResolvedValue(entry);
      const response = await deliverToolkitFile(
        new Request(`https://app.invalid/admin-file?version=${id}`),
        slug,
        true,
        deps,
      );
      expect(response.status).toBe(404);
      expect(deps.upstream).not.toHaveBeenCalled();
    }
  });
  it("keeps legacy current published CMS files readable without migrating them", async () => {
    state.rows["toolkit_versions"]![0]!["storage_bucket"] = "cms-media";
    const response = await deliverToolkitFile(
      new Request("https://app.invalid/file"),
      slug,
      false,
      dependencies(),
    );
    expect(response.status).toBe(200);
  });
  it("keeps owned originals readable after a toolkit slug changes", async () => {
    state.rows["toolkit_versions"]![0]!["file_path"] =
      "toolkits/previous-slug/versions/original.pdf";
    const response = await deliverToolkitFile(
      new Request("https://app.invalid/file"),
      slug,
      false,
      dependencies(),
    );
    expect(response.status).toBe(200);
    expect(new Uint8Array(await response.arrayBuffer())).toEqual(bytes);
  });

  it("retains private cover paths without leaking a raw public storage URL", () => {
    const path = `toolkits/${slug}/cover/image.webp`;
    expect(privateToolkitCoverPath(privateToolkitCover(path))).toBe(path);
    expect(toolkitCoverUrl(slug, privateToolkitCover(path))).toBe(
      `/api/toolkits/${slug}/file?cover=1`,
    );
    expect(validToolkitStoragePath(slug, path, false)).toBe(false);
  });
});
