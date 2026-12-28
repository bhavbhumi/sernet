/** Identified historical daily-news series; visibility is controlled only by status. */
export function isDailyNewsArchive(title: string): boolean {
  return /^Daily Market News Update/i.test(title);
}

type EditorialPost = {
  id?: string;
  title: string;
  excerpt?: string | null;
  tags?: string[] | null;
  status: string;
  is_featured?: boolean | null;
  collection_id?: string | null;
  topic_number?: number | null;
  topic_title?: string | null;
  lesson_number?: number | null;
  lesson_title?: string | null;
};

export const MAX_EDITOR_PICKS = 6;

export function adminCounterFilters(
  counter: "all" | "published" | "draft" | "archived" | "picks" | "reviews",
) {
  return {
    search: "",
    status: counter === "picks" || counter === "reviews" ? "all" : counter,
    category: "all",
    format: "all",
    postType: "all",
    editorPicksOnly: counter === "picks",
    editorialReview:
      counter === "reviews" ? ("pending" as const) : ("all" as const),
    page: 1,
  };
}

export function matchesAdminPostFilter(
  post: EditorialPost,
  filter: string,
): boolean {
  return filter === "all" || post.status === filter;
}

export function matchesAdminPostSearch(
  post: EditorialPost,
  search: string,
): boolean {
  const query = search.trim().toLowerCase();
  if (!query) return true;
  return [
    post.title,
    post.topic_number ? `Topic ${post.topic_number}` : "",
    post.topic_title ?? "",
    post.topic_number && post.lesson_number
      ? `Lesson ${post.topic_number}.${post.lesson_number}`
      : "",
    post.lesson_title ?? "",
    post.excerpt ?? "",
    ...(post.tags ?? []),
  ].some((value) => value.toLowerCase().includes(query));
}

export function isEditorPickEligible(
  post: Pick<EditorialPost, "status" | "collection_id">,
): boolean {
  return post.status === "published" && !post.collection_id;
}

export function activeEditorPickCount(posts: readonly EditorialPost[]): number {
  return posts.filter((post) => post.is_featured && isEditorPickEligible(post))
    .length;
}

export function editorPickRejection(
  post: EditorialPost,
  posts: readonly EditorialPost[],
): string | null {
  if (!isEditorPickEligible(post))
    return "Only published standalone articles can be Editor’s Picks.";
  if (!post.is_featured && activeEditorPickCount(posts) >= MAX_EDITOR_PICKS) {
    return `Remove an existing Editor’s Pick before adding another (maximum ${MAX_EDITOR_PICKS}).`;
  }
  return null;
}

export function adminPostCounts(posts: readonly EditorialPost[]) {
  return {
    all: posts.length,
    published: posts.filter((post) => matchesAdminPostFilter(post, "published"))
      .length,
    draft: posts.filter((post) => matchesAdminPostFilter(post, "draft")).length,
    archived: posts.filter((post) => matchesAdminPostFilter(post, "archived"))
      .length,
  };
}
