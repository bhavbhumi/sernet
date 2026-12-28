import { mediaUploadIssue } from "./mediaUploadPolicy";

function animatedPng(buffer: ArrayBuffer): boolean {
  const view = new DataView(buffer);
  if (
    view.byteLength < 8 ||
    view.getUint32(0) !== 0x89504e47 ||
    view.getUint32(4) !== 0x0d0a1a0a
  )
    return false;
  for (let offset = 8; offset + 12 <= view.byteLength;) {
    const length = view.getUint32(offset);
    if (view.getUint32(offset + 4) === 0x6163544c) return true; // acTL, even when MIME says image/png
    if (length > view.byteLength - offset - 12) break;
    offset += length + 12;
  }
  return false;
}

/** Called only from upload events. Never crop or rescale editorial illustrations. */
export async function prepareMediaUpload(
  source: File,
): Promise<{ file: File; error: string | null }> {
  if (!["image/png", "image/jpeg"].includes(source.type)) {
    // GIF, APNG, SVG and potentially animated WebP must retain animation/vector detail.
    return { file: source, error: mediaUploadIssue(source) };
  }
  if (source.size > 20 * 1024 * 1024) {
    return {
      file: source,
      error:
        "Image source exceeds 20MB. Export a smaller source before uploading.",
    };
  }
  let bitmap: ImageBitmap | undefined;
  try {
    if (source.type === "image/png") {
      const buffer = await new Promise<ArrayBuffer>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () =>
          reader.result instanceof ArrayBuffer
            ? resolve(reader.result)
            : reject(new Error("Unreadable image"));
        reader.onerror = () => reject(reader.error);
        reader.readAsArrayBuffer(source);
      });
      if (animatedPng(buffer))
        return { file: source, error: mediaUploadIssue(source) };
    }
    bitmap = await createImageBitmap(source);
    if (bitmap.width * bitmap.height > 24_000_000) {
      return {
        file: source,
        error:
          "Image exceeds 24 megapixels. Prepare a smaller internet edition without sacrificing readable text.",
      };
    }
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Image encoder unavailable");
    context.drawImage(bitmap, 0, 0);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", 0.8),
    );
    // Some browsers silently return PNG when a requested encoder is unsupported.
    const file =
      blob?.type === "image/webp" && blob.size < source.size
        ? new File([blob], `${source.name.replace(/\.[^.]+$/, "")}.webp`, {
            type: "image/webp",
            lastModified: source.lastModified,
          })
        : source;
    return { file, error: mediaUploadIssue(file) };
  } catch {
    return {
      file: source,
      error:
        "This image could not be decoded safely. Export a WebP copy and try again.",
    };
  } finally {
    bitmap?.close();
  }
}
