/** Identified historical daily-news series; never infer archival status from age alone. */
export const DAILY_NEWS_TITLE_PATTERN = 'Daily Market News Update%';

export function isDailyNewsArchive(title: string): boolean {
  return /^Daily Market News Update/i.test(title);
}

export function insightsCollection(value?: string): 'library' | 'archive' {
  return value === 'archive' ? 'archive' : 'library';
}

type EditorialPost = { title: string; status: string };

/** Public news-archive membership is separate from the hidden archived status. */
export function matchesAdminPostFilter(post: EditorialPost, filter: string): boolean {
  if (filter === 'news_archive') return post.status === 'published' && isDailyNewsArchive(post.title);
  return filter === 'all' || post.status === filter;
}

export function adminPostCounts(posts: readonly EditorialPost[]) {
  return {
    all: posts.length,
    published: posts.filter(post => matchesAdminPostFilter(post, 'published')).length,
    draft: posts.filter(post => matchesAdminPostFilter(post, 'draft')).length,
    archived: posts.filter(post => matchesAdminPostFilter(post, 'archived')).length,
    news_archive: posts.filter(post => matchesAdminPostFilter(post, 'news_archive')).length,
  };
}