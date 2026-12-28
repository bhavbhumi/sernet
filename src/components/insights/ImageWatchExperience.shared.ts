import { normalizeBody } from "@/components/shared/ArticleBodyRenderer";
export function imageWatchBody(body: string, imageUrl: string): string {
  return normalizeBody(body)
    .split("\n")
    .filter((line) => {
      const image = line.trim().match(/^!\[[^\]]*\]\(([^)]+)\)$/);
      return image?.[1] !== imageUrl;
    })
    .join("\n");
}
