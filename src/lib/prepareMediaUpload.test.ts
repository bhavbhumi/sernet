import { afterEach, describe, expect, it, vi } from "vitest";
import { prepareMediaUpload } from "./prepareMediaUpload";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
describe("automatic non-AI image compression", () => {
  it("preserves an animated PNG even when its MIME says image/png", async () => {
    const bytes = new Uint8Array(28);
    const view = new DataView(bytes.buffer);
    view.setUint32(0, 0x89504e47);
    view.setUint32(4, 0x0d0a1a0a);
    view.setUint32(8, 8);
    view.setUint32(12, 0x6163544c);
    const source = new File([bytes], "animated.png", { type: "image/png" });
    expect((await prepareMediaUpload(source)).file).toBe(source);
  });
  it("preserves animated/vector formats without flattening them", async () => {
    for (const type of [
      "image/gif",
      "image/apng",
      "image/svg+xml",
      "image/webp",
    ]) {
      const source = new File(["test"], "image", { type });
      expect((await prepareMediaUpload(source)).file).toBe(source);
    }
  });
  it("keeps exact image dimensions, encodes at 80% and closes decoded resources", async () => {
    const close = vi.fn();
    vi.stubGlobal(
      "createImageBitmap",
      vi.fn().mockResolvedValue({ width: 1440, height: 3600, close }),
    );
    const canvas = document.createElement("canvas");
    const drawImage = vi.fn();
    vi.spyOn(document, "createElement").mockReturnValue(canvas);
    vi.spyOn(canvas, "getContext").mockReturnValue({
      drawImage,
    } as unknown as CanvasRenderingContext2D);
    const encode = vi
      .spyOn(canvas, "toBlob")
      .mockImplementation((callback) =>
        callback(new Blob(["small"], { type: "image/webp" })),
      );
    const source = new File(["larger-source-image"], "chart.png", {
      type: "image/png",
    });
    const result = await prepareMediaUpload(source);
    expect([canvas.width, canvas.height]).toEqual([1440, 3600]);
    expect(encode).toHaveBeenCalledWith(
      expect.any(Function),
      "image/webp",
      0.8,
    );
    expect(result.file.name).toBe("chart.webp");
    expect(result.file.size).toBeLessThan(source.size);
    expect(result.error).toBeNull();
    expect(close).toHaveBeenCalledOnce();
    vi.unstubAllGlobals();
  });
  it("rejects undecodable images rather than uploading broken files", async () => {
    vi.stubGlobal(
      "createImageBitmap",
      vi.fn().mockRejectedValue(new Error("invalid image")),
    );
    expect(
      (
        await prepareMediaUpload(
          new File(["bad"], "bad.png", { type: "image/png" }),
        )
      ).error,
    ).toContain("decoded safely");
    vi.unstubAllGlobals();
  });
});
