import { describe, expect, it } from "vitest";
import { mediaNeedsOptimisation, mediaUploadIssue } from "./mediaUploadPolicy";

describe("internet media upload budgets", () => {
  it("accepts a 1MB image and rejects oversized images with non-AI optimisation guidance", () => {
    expect(mediaUploadIssue({ type: "image/webp", size: 1048576 })).toBeNull();
    expect(mediaUploadIssue({ type: "image/png", size: 1048577 })).toContain(
      "Squoosh",
    );
  });
  it("allows the approved 56MB video but requires a smaller export above 60MB", () => {
    expect(mediaUploadIssue({ type: "video/mp4", size: 56272724 })).toBeNull();
    expect(
      mediaUploadIssue({ type: "video/mp4", size: 60 * 1048576 + 1 }),
    ).toContain("60MB");
  });
  it("limits audio to 20MB and documents to 5MB", () => {
    expect(
      mediaUploadIssue({ type: "audio/mpeg", size: 20 * 1048576 + 1 }),
    ).toContain("20MB");
    expect(
      mediaUploadIssue({ type: "application/pdf", size: 5 * 1048576 + 1 }),
    ).toContain("5MB");
  });
  it("flags stored oversized images but never invents missing metadata", () => {
    expect(
      mediaNeedsOptimisation({ size: 2000000, mimetype: "image/png" }),
    ).toBe(true);
    expect(mediaNeedsOptimisation({ mimetype: "image/png" })).toBe(false);
  });
});
