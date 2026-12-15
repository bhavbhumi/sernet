import { describe, expect, it } from 'vitest';
import { isDailyNewsArchive, insightsCollection } from './insightsEditorial';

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