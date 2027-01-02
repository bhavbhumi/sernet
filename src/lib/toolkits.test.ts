import { describe, expect, it } from "vitest";
import {
  canPublishToolkit,
  filterToolkits,
  formatToolkitFileSize,
  toolkitFileUrl,
  toolkitUrl,
  type Toolkit,
} from "./toolkits";

const toolkit: Toolkit = {
  id: "1",
  slug: "family-emergency-kit",
  title: "Family Emergency Kit",
  short_description: "A practical checklist for family records.",
  cover_url: null,
  intended_audience: "First-time investors",
  status: "published",
  is_featured: false,
  published_at: "2027-01-01T00:00:00Z",
  updated_at: "2027-01-01T00:00:00Z",
  category: { id: "c1", name: "Family Planning", slug: "family-planning" },
  version: {
    id: "v1",
    version_number: "1.0",
    file_type: "application/pdf",
    file_name: "kit.pdf",
    file_size_bytes: 1024,
  },
};

describe("Financial Toolkits", () => {
  it("filters by category and searches the useful public fields", () => {
    expect(filterToolkits([toolkit], "first-time", "")).toHaveLength(1);
    expect(filterToolkits([toolkit], "missing", "")).toHaveLength(0);
    expect(filterToolkits([toolkit], "", "family-planning")).toHaveLength(1);
    expect(filterToolkits([toolkit], "", "retirement")).toHaveLength(0);
  });

  it("requires a current file version before publishing", () => {
    expect(canPublishToolkit({ current_version_id: null })).toBe(false);
    expect(canPublishToolkit({ current_version_id: "v1" })).toBe(true);
  });

  it("builds stable detail and same-origin file links", () => {
    expect(toolkitUrl("family-emergency-kit")).toBe(
      "https://sernetindia.com/toolkits/family-emergency-kit",
    );
    expect(toolkitFileUrl("family emergency kit", true)).toBe(
      "/api/toolkits/family%20emergency%20kit/file?download=1",
    );
  });

  it("formats file sizes for the library", () => {
    expect(formatToolkitFileSize(1024)).toBe("1 KB");
    expect(formatToolkitFileSize(1024 * 1024)).toBe("1.0 MB");
  });
});
