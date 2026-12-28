/** Delivery budgets, not security checks: Storage still enforces its own limits. */
export function mediaUploadIssue(file: {
  type: string;
  size: number;
}): string | null {
  const mb = 1024 * 1024;
  const limit = file.type.startsWith("image/")
    ? 1
    : file.type.startsWith("video/")
      ? 60
      : file.type.startsWith("audio/")
        ? 20
        : 5;
  if (file.size <= limit * mb) return null;
  if (file.type.startsWith("image/"))
    return "Image exceeds 1MB. Optimise with Squoosh (WebP, around 80% quality), retaining readable infographic text and original proportions, then upload again.";
  return `File exceeds ${limit}MB. Export a smaller internet-ready copy before uploading; keep the original separately.`;
}

export function mediaNeedsOptimisation(file: {
  size?: number;
  mimetype?: string;
}): boolean {
  return (
    file.size !== undefined &&
    mediaUploadIssue({ size: file.size, type: file.mimetype ?? "" }) !== null
  );
}
