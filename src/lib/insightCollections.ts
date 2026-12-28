import {
  MEDIA_GROUPS,
  categoriesFor,
  mediaGroupOf,
  subCategoriesFor,
  type MediaGroup,
} from "@/lib/insightsTaxonomy";

export type CollectionKind = "course" | "collection" | "series";
export const publicationLabel = (kind: CollectionKind | "article") =>
  ({
    course: "Course",
    collection: "Collection",
    series: "Series",
    article: "Article",
  })[kind];
export const isOrderedPublication = (kind: CollectionKind) => kind !== "series";

export type CollectionFormat = MediaGroup | "Mixed";

export interface CollectionClassification {
  id: string;
  kind: CollectionKind;
  post_type: string | null;
  category: string | null;
  sub_category: string | null;
}

export function formatFromGroups(
  availableFormats: MediaGroup[],
): CollectionFormat | null {
  return availableFormats.length === 0
    ? null
    : availableFormats.length === 1
      ? (availableFormats[0] ?? null)
      : "Mixed";
}

export function summariseCollectionFormats(mediaKinds: Array<string | null>): {
  format: CollectionFormat | null;
  availableFormats: MediaGroup[];
} {
  const present = new Set(mediaKinds.map(mediaGroupOf));
  const availableFormats = MEDIA_GROUPS.filter((group) => present.has(group));
  return { format: formatFromGroups(availableFormats), availableFormats };
}

/** Collections may cover one subcategory or the whole valid parent category. */
export function isValidCollectionClassification(
  type: string,
  category: string,
  subCategory?: string | null,
): boolean {
  if (!type) return !category && !subCategory;
  if (!categoriesFor(type).includes(category)) return false;
  return !subCategory || subCategoriesFor(type, category).includes(subCategory);
}

export function collectionMatchesPost(
  collection: CollectionClassification,
  post: {
    post_type: string | null;
    category: string;
    sub_category: string | null;
  },
): boolean {
  return (
    (!collection.post_type || collection.post_type === post.post_type) &&
    (!collection.category || collection.category === post.category) &&
    (!collection.sub_category || collection.sub_category === post.sub_category)
  );
}

export function collectionMembershipError(
  collection: CollectionClassification | null,
  part: number | null,
): string | null {
  if (!collection)
    return part === null
      ? null
      : "A part number requires a parent course or collection.";
  if (
    collection.kind === "course" &&
    (!Number.isSafeInteger(part) || (part ?? 0) < 1)
  ) {
    return "Course members need a positive whole-number part.";
  }
  if (part !== null && (!Number.isSafeInteger(part) || part < 1)) {
    return "Part numbers must be positive whole numbers.";
  }
  return null;
}

export function hasDuplicateCollectionPart(
  posts: Array<{
    id: string;
    collection_id: string | null;
    collection_part: number | null;
  }>,
  collectionId: string,
  part: number | null,
  excludeId?: string,
): boolean {
  if (part === null) return false;
  return posts.some(
    (post) =>
      post.id !== excludeId &&
      post.collection_id === collectionId &&
      post.collection_part === part,
  );
}

export function collectionSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Course hierarchy: Course → Topic (numbered in the course) → Lesson (numbered in its topic) → Sections (inside the lesson). */
export interface CourseLessonPosition {
  topic_number?: number | null;
  topic_title?: string | null;
  lesson_number?: number | null;
  collection_part: number | null;
}

export function topicLabel(
  topicNumber?: number | null,
  topicTitle?: string | null,
): string {
  const title = topicTitle?.trim();
  if (!topicNumber) return title || "Topic not assigned";
  return title ? `Topic ${topicNumber} · ${title}` : `Topic ${topicNumber}`;
}

/** "Lesson 2.1" once a topic is assigned; a course without topics falls back to its course-wide position. */
export function lessonLabel(lesson: CourseLessonPosition): string | null {
  if (lesson.topic_number && lesson.lesson_number)
    return `Lesson ${lesson.topic_number}.${lesson.lesson_number}`;
  return lesson.collection_part
    ? `Lesson ${String(lesson.collection_part).padStart(2, "0")}`
    : null;
}

/** A course that already uses topics needs every lesson placed in a numbered, named topic. */
export function courseTopicError(
  topicNumber: number | null,
  topicTitle: string,
  courseUsesTopics: boolean,
): string | null {
  if (topicNumber === null && !topicTitle.trim())
    return courseUsesTopics
      ? "Choose the numbered Topic this lesson belongs to."
      : null;
  if (
    topicNumber === null ||
    !Number.isSafeInteger(topicNumber) ||
    topicNumber < 1
  )
    return "Topic numbers must be positive whole numbers.";
  if (!topicTitle.trim()) return "Enter the Topic title for this Topic number.";
  return null;
}

type OrderedMember = {
  title: string;
  collection_part: number | null;
  topic_number?: number | null;
  item_date?: string | null;
  published_at?: string | null;
};

/** Numbered chapters read ascending; dated editions and unnumbered libraries read newest first. Course lessons stay inside their topic. */
export function comparePublicationMembers(
  kind: CollectionKind,
  a: OrderedMember,
  b: OrderedMember,
): number {
  if (kind === "course") {
    const topicDifference =
      (a.topic_number ?? Number.MAX_SAFE_INTEGER) -
      (b.topic_number ?? Number.MAX_SAFE_INTEGER);
    if (topicDifference) return topicDifference;
  }
  if (
    isOrderedPublication(kind) &&
    (a.collection_part !== null || b.collection_part !== null)
  ) {
    const difference =
      (a.collection_part ?? Number.MAX_SAFE_INTEGER) -
      (b.collection_part ?? Number.MAX_SAFE_INTEGER);
    if (difference) return difference;
  }
  const dateDifference = (b.item_date || b.published_at || "").localeCompare(
    a.item_date || a.published_at || "",
  );
  return dateDifference || a.title.localeCompare(b.title);
}

/** Topics are explicit editorial metadata: numbered under the course, with lessons numbered under each topic. */
export function courseTopics<
  T extends CourseLessonPosition & { title: string },
>(lessons: T[]) {
  const groups = new Map<
    string,
    { number: number | null; title: string | null; lessons: T[] }
  >();
  for (const lesson of [...lessons].sort((a, b) =>
    comparePublicationMembers("course", a, b),
  )) {
    const number = lesson.topic_number ?? null;
    const title = lesson.topic_title?.trim() || null;
    const key = number ? `n:${number}` : `t:${title ?? ""}`;
    const group = groups.get(key) ?? { number, title, lessons: [] };
    group.title ??= title;
    group.lessons.push(lesson);
    groups.set(key, group);
  }
  return [...groups.values()].map((group) => ({
    ...group,
    label: topicLabel(group.number, group.title),
  }));
}
