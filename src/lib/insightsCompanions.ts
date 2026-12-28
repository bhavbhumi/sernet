import { mediaGroupOf, type MediaGroup } from "./insightsTaxonomy";

export type CompanionVersion = {
  id: string;
  title: string;
  content_type: string;
  media_kind: string | null;
  media_url?: string | null;
  thumbnail_url?: string | null;
};

export function formatAction(kind: string | null | undefined): string {
  if (kind === "video") return "Watch video";
  if (kind === "image") return "View infographic";
  if (kind === "gif") return "View animation";
  if (kind === "audio") return "Listen to audio";
  return "Read article";
}

export function formatLabel(kind: string | null | undefined): string {
  const action = formatAction(kind);
  return `${mediaGroupOf(kind)} · ${action === "Read article" ? "Article" : action.replace(/^(Watch|View|Listen to) /, "").replace(/^./, (letter) => letter.toUpperCase())}`;
}

/** Only explicit, valid versions supplied by the published-only story view are eligible. */
export function companionVersions(value: unknown): CompanionVersion[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (item): item is CompanionVersion =>
      Boolean(item) &&
      typeof item === "object" &&
      typeof item.id === "string" &&
      typeof item.title === "string" &&
      typeof item.content_type === "string" &&
      (item.media_kind === null || typeof item.media_kind === "string"),
  );
}

export function storyVersions<T extends CompanionVersion>(
  post: T & { companions?: unknown },
  format?: string,
): CompanionVersion[] {
  const unique = new Map(
    [post, ...companionVersions(post.companions)].map((version) => [
      version.id,
      version,
    ]),
  );
  return [...unique.values()]
    .filter(
      (version) =>
        !format ||
        format === "All" ||
        mediaGroupOf(version.media_kind) === format,
    )
    .sort(
      (a, b) =>
        ["Read", "Watch", "Listen"].indexOf(mediaGroupOf(a.media_kind)) -
        ["Read", "Watch", "Listen"].indexOf(mediaGroupOf(b.media_kind)),
    );
}

export function storyFormats(
  post: CompanionVersion & { companions?: unknown },
): MediaGroup[] {
  const groups = new Set(
    storyVersions(post).map((version) => mediaGroupOf(version.media_kind)),
  );
  return (["Read", "Watch", "Listen"] as const).filter((group) =>
    groups.has(group),
  );
}

/** Group before staff pagination; filtered-out versions never reappear as editable rows. */
export function groupStaffStories<
  T extends { id: string; title: string; companion_of?: string | null },
>(matched: T[], all: T[]) {
  const groups = new Map<string, { id: string; primary: T; versions: T[] }>();
  for (const post of matched) {
    const id = post.companion_of ?? post.id;
    const group = groups.get(id) ?? {
      id,
      primary: all.find((item) => item.id === id) ?? post,
      versions: [],
    };
    group.versions.push(post);
    groups.set(id, group);
  }
  return [...groups.values()];
}
