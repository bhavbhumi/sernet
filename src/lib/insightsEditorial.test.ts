import { describe, expect, it } from 'vitest';
import { isDailyNewsArchive, adminPostCounts, matchesAdminPostFilter } from './insightsEditorial';

describe('Daily-news archive identity', () => {
  it('identifies the historical daily-market series without deciding its visibility', () => {
    expect(isDailyNewsArchive('Daily Market News Update — 13th-14th December 2026')).toBe(true);
  });
  it('does not identify unrelated daily references or considered weekly analysis', () => {
    expect(isDailyNewsArchive('Re: Announcing Daily Movers and Shakers - By Email and WhatsApp')).toBe(false);
    expect(isDailyNewsArchive('Weekly Market Impact')).toBe(false);
  });
});

describe('Admin archive visibility', () => {
  const posts = [
    { title: 'Daily Market News Update — December 2026', status: 'archived' },
    { title: 'Investment guide', status: 'published' },
    { title: 'Daily Market News Update — unpublished', status: 'draft' },
    { title: 'Daily Market News Update — republished', status: 'published' },
  ];
  it('counts daily editions in their actual status, including the hidden archive', () => {
    expect(adminPostCounts(posts)).toEqual({ all: 4, published: 2, draft: 1, archived: 1 });
  });
  it('shows archived daily editions in the real Archived filter', () => {
    expect(posts.filter(post => matchesAdminPostFilter(post, 'archived'))).toEqual([posts[0]]);
  });
  it('returns republished daily editions to the Published filter', () => {
    expect(posts.filter(post => matchesAdminPostFilter(post, 'published'))).toEqual([posts[1], posts[3]]);
  });
});
