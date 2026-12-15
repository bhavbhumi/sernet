/** Identified historical daily-news series; visibility is controlled only by status. */
export function isDailyNewsArchive(title: string): boolean {
  return /^Daily Market News Update/i.test(title);
}

type EditorialPost = { title: string; status: string };

export function matchesAdminPostFilter(post: EditorialPost, filter: string): boolean {
  return filter === 'all' || post.status === filter;
}

export function adminPostCounts(posts: readonly EditorialPost[]) {
  return {
    all: posts.length,
    published: posts.filter(post => matchesAdminPostFilter(post, 'published')).length,
    draft: posts.filter(post => matchesAdminPostFilter(post, 'draft')).length,
    archived: posts.filter(post => matchesAdminPostFilter(post, 'archived')).length,
  };
}
