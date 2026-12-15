import { describe, expect, it } from 'vitest';
import { isDailyNewsArchive, insightsCollection, adminPostCounts, matchesAdminPostFilter } from './insightsEditorial';

describe('Daily-news archive identity', () => {
  it('archives the identified daily-market series', () => {
    expect(isDailyNewsArchive('Daily Market News Update — 13th-14th December 2026')).toBe(true);
  });
  it('does not archive unrelated daily references or considered weekly analysis', () => {
    expect(isDailyNewsArchive('Re: Announcing Daily Movers and Shakers - By Email and WhatsApp')).toBe(false);
    expect(isDailyNewsArchive('Weekly Market Impact')).toBe(false);
  });
  it('defaults to the reading library unless the archive is requested', () => {
    expect(insightsCollection()).toBe('library');
    expect(insightsCollection('archive')).toBe('archive');
    expect(insightsCollection('unknown')).toBe('library');
  });
});

describe('Admin archive visibility', () => {
  const posts = [
    { title: 'Daily Market News Update — December 2026', status: 'published' },
    { title: 'Investment guide', status: 'published' },
    { title: 'Daily Market News Update — unpublished', status: 'draft' },
    { title: 'Daily Market News Update — hidden', status: 'archived' },
  ];
  it('counts public news editions separately without removing them from Published', () => {
    expect(adminPostCounts(posts)).toEqual({ all: 4, published: 2, draft: 1, archived: 1, news_archive: 1 });
  });
  it('shows only publicly accessible daily editions in the News archive filter', () => {
    expect(posts.filter(post => matchesAdminPostFilter(post, 'news_archive'))).toEqual([posts[0]]);
  });
  it('retains the hidden archive status filter and total list', () => {
    expect(posts.filter(post => matchesAdminPostFilter(post, 'archived'))).toEqual([posts[3]]);
    expect(posts.filter(post => matchesAdminPostFilter(post, 'all'))).toHaveLength(4);
  });
});