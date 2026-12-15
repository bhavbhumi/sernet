/** Identified historical daily-news series; never infer archival status from age alone. */
export const DAILY_NEWS_TITLE_PATTERN = 'Daily Market News Update%';

export function isDailyNewsArchive(title: string): boolean {
  return /^Daily Market News Update/i.test(title);
}

export function insightsCollection(value?: string): 'library' | 'archive' {
  return value === 'archive' ? 'archive' : 'library';
}