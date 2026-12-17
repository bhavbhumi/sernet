import { MEDIA_GROUPS, categoriesFor, mediaGroupOf, subCategoriesFor, type MediaGroup } from '@/lib/insightsTaxonomy';

export type CollectionKind = 'course' | 'collection' | 'series';
export const publicationLabel = (kind: CollectionKind | 'article') => ({ course: 'Course', collection: 'Collection', series: 'Series', article: 'Article' })[kind];
export const isOrderedPublication = (kind: CollectionKind) => kind !== 'series';

export type CollectionFormat = MediaGroup | 'Mixed';

export interface CollectionClassification {
  id: string;
  kind: CollectionKind;
  post_type: string | null;
  category: string | null;
  sub_category: string | null;
}

export function formatFromGroups(availableFormats: MediaGroup[]): CollectionFormat | null {
  return availableFormats.length === 0 ? null : availableFormats.length === 1 ? availableFormats[0] ?? null : 'Mixed';
}

export function summariseCollectionFormats(mediaKinds: Array<string | null>): {
  format: CollectionFormat | null;
  availableFormats: MediaGroup[];
} {
  const present = new Set(mediaKinds.map(mediaGroupOf));
  const availableFormats = MEDIA_GROUPS.filter(group => present.has(group));
  return { format: formatFromGroups(availableFormats), availableFormats };
}

/** Collections may cover one subcategory or the whole valid parent category. */
export function isValidCollectionClassification(type: string, category: string, subCategory?: string | null): boolean {
  if (!type) return !category && !subCategory;
  if (!categoriesFor(type).includes(category)) return false;
  return !subCategory || subCategoriesFor(type, category).includes(subCategory);
}

export function collectionMatchesPost(
  collection: CollectionClassification,
  post: { post_type: string | null; category: string; sub_category: string | null },
): boolean {
  return (!collection.post_type || collection.post_type === post.post_type)
    && (!collection.category || collection.category === post.category)
    && (!collection.sub_category || collection.sub_category === post.sub_category);
}

export function collectionMembershipError(
  collection: CollectionClassification | null,
  part: number | null,
): string | null {
  if (!collection) return part === null ? null : 'A part number requires a parent course or collection.';
  if (collection.kind === 'course' && (!Number.isSafeInteger(part) || (part ?? 0) < 1)) {
    return 'Course members need a positive whole-number part.';
  }
  if (part !== null && (!Number.isSafeInteger(part) || part < 1)) {
    return 'Part numbers must be positive whole numbers.';
  }
  return null;
}

export function hasDuplicateCollectionPart(
  posts: Array<{ id: string; collection_id: string | null; collection_part: number | null }>,
  collectionId: string,
  part: number | null,
  excludeId?: string,
): boolean {
  if (part === null) return false;
  return posts.some(post => post.id !== excludeId && post.collection_id === collectionId && post.collection_part === part);
}

export function collectionSlug(title: string): string {
  return title.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/** Numbered chapters read ascending; dated editions and unnumbered libraries read newest first. */
export function comparePublicationMembers(kind: CollectionKind, a: { title: string; collection_part: number | null; item_date?: string | null; published_at?: string | null }, b: { title: string; collection_part: number | null; item_date?: string | null; published_at?: string | null }): number {
  if (isOrderedPublication(kind) && (a.collection_part !== null || b.collection_part !== null)) {
    const difference = (a.collection_part ?? Number.MAX_SAFE_INTEGER) - (b.collection_part ?? Number.MAX_SAFE_INTEGER);
    if (difference) return difference;
  }
  const dateDifference = (b.item_date || b.published_at || '').localeCompare(a.item_date || a.published_at || '');
  return dateDifference || a.title.localeCompare(b.title);
}

/** Topics are explicit editorial metadata; lesson order remains the saved course order. */
export function courseTopics<T extends { topic_title?: string | null; collection_part: number | null; title: string }>(lessons: T[]) {
  const groups = new Map<string, T[]>();
  for (const lesson of [...lessons].sort((a, b) => (a.collection_part ?? Number.MAX_SAFE_INTEGER) - (b.collection_part ?? Number.MAX_SAFE_INTEGER) || a.title.localeCompare(b.title))) {
    const topic = lesson.topic_title?.trim() || 'Topic not assigned';
    groups.set(topic, [...(groups.get(topic) ?? []), lesson]);
  }
  return [...groups].map(([title, members]) => ({ title, lessons: members }));
}
