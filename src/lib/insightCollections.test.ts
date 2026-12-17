import { describe, expect, it } from 'vitest';
import {
  comparePublicationMembers,
  courseTopics,
  isOrderedPublication,
  publicationLabel,
  collectionMatchesPost,
  collectionMembershipError,
  collectionSlug,
  hasDuplicateCollectionPart,
  isValidCollectionClassification,
  summariseCollectionFormats,
  type CollectionClassification,
} from './insightCollections';

const course: CollectionClassification = {
  id: 'course-1', kind: 'course', post_type: 'Investment', category: 'Specialized Investment Funds (SIF)', sub_category: null,
};

describe('Insights collection formats and membership', () => {
  it('keeps a single member format', () => {
    expect(summariseCollectionFormats(['text', 'image_text', null])).toEqual({ format: 'Read', availableFormats: ['Read'] });
  });

  it('derives Mixed only when members span format groups', () => {
    expect(summariseCollectionFormats(['text', 'video', 'audio', 'gif'])).toEqual({ format: 'Mixed', availableFormats: ['Read', 'Watch', 'Listen'] });
  });

  it('does not invent a format for an empty collection', () => {
    expect(summariseCollectionFormats([])).toEqual({ format: null, availableFormats: [] });
  });

  it('requires a positive whole-number part for courses', () => {
    expect(collectionMembershipError(course, null)).toMatch('positive whole-number');
    expect(collectionMembershipError(course, 0)).toMatch('positive whole-number');
    expect(collectionMembershipError(course, 1.5)).toMatch('positive whole-number');
    expect(collectionMembershipError(course, 1)).toBeNull();
  });

  it('allows unnumbered collection members but not orphan parts', () => {
    expect(collectionMembershipError({ ...course, kind: 'collection' }, null)).toBeNull();
    expect(collectionMembershipError(null, 2)).toMatch('requires a parent');
  });

  it('allows category-wide courses while rejecting invalid classifications', () => {
    expect(isValidCollectionClassification('Investment', 'Mutual Funds', null)).toBe(true);
    expect(isValidCollectionClassification('Investment', 'Mutual Funds', 'Equity')).toBe(true);
    expect(isValidCollectionClassification('Investment', 'Mutual Funds', 'Stocks')).toBe(false);
    expect(isValidCollectionClassification('Macro & Markets', 'Mutual Funds', null)).toBe(false);
  });

  it('keeps classification boundaries when assigning articles', () => {
    const post = { post_type: 'Investment', category: 'Specialized Investment Funds (SIF)', sub_category: null };
    expect(collectionMatchesPost(course, post)).toBe(true);
    expect(collectionMatchesPost(course, { ...post, category: 'Mutual Funds' })).toBe(false);
  });

  it('detects duplicate parts within one parent only', () => {
    const posts = [{ id: 'a', collection_id: 'course-1', collection_part: 1 }, { id: 'b', collection_id: 'course-2', collection_part: 1 }];
    expect(hasDuplicateCollectionPart(posts, 'course-1', 1)).toBe(true);
    expect(hasDuplicateCollectionPart(posts, 'course-1', 1, 'a')).toBe(false);
    expect(hasDuplicateCollectionPart(posts, 'course-3', 1)).toBe(false);
  });

  it('creates stable readable slugs', () => {
    expect(collectionSlug('Weekly Market Triggers & Outlook')).toBe('weekly-market-triggers-and-outlook');
  });
});

describe('Publication structure', () => {
  it('keeps Courses and Collections ordered, but Series chronological', () => {
    expect(isOrderedPublication('course')).toBe(true);
    expect(isOrderedPublication('collection')).toBe(true);
    expect(isOrderedPublication('series')).toBe(false);
  });
  it('allows cross-subject learning without pretending a specific topic', () => {
    expect(isValidCollectionClassification('', '', null)).toBe(true);
    expect(isValidCollectionClassification('', 'Mutual Funds', null)).toBe(false);
    expect(collectionMatchesPost({ id: 'broad', kind: 'course', post_type: null, category: null, sub_category: null }, { post_type: 'Trading', category: 'Stocks', sub_category: null })).toBe(true);
  });
  it('allows unnumbered dated series editions and labels all four publication types', () => {
    expect(collectionMembershipError({ ...course, kind: 'series' }, null)).toBeNull();
    expect(['course', 'collection', 'series', 'article'].map(kind => publicationLabel(kind as Parameters<typeof publicationLabel>[0]))).toEqual(['Course', 'Collection', 'Series', 'Article']);
  });
});

describe('Admin and preview member order', () => {
  const older = { title: 'Z', collection_part: 1, item_date: '2026-01-01' };
  const newer = { title: 'A', collection_part: 2, item_date: '2026-12-01' };
  it('keeps numbered Collection chapters ascending for staff reading', () => {
    expect([newer, older].sort((a, b) => comparePublicationMembers('collection', a, b))).toEqual([older, newer]);
  });
  it('uses edition dates rather than title or part numbers for Series', () => {
    expect([older, newer].sort((a, b) => comparePublicationMembers('series', a, b))).toEqual([newer, older]);
  });
  it('uses first-publication time only when an article date is absent', () => {
    expect(comparePublicationMembers('series', { title: 'A', collection_part: null, item_date: null, published_at: '2026-12-17' }, { title: 'B', collection_part: null, item_date: '2026-12-16' })).toBeLessThan(0);
  });
});

describe('Explicit course topic hierarchy', () => {
  it('groups lessons by saved topic while preserving course order', () => {
    const topics = courseTopics([
      { title: 'Costs', topic_title: 'Topic 02 · Implementation', collection_part: 3 },
      { title: 'ETF access', topic_title: 'Topic 01 · Exposure', collection_part: 2 },
      { title: 'Index', topic_title: 'Topic 01 · Exposure', collection_part: 1 },
    ]);
    expect(topics.map(topic => topic.title)).toEqual(['Topic 01 · Exposure', 'Topic 02 · Implementation']);
    expect(topics[0]?.lessons.map(lesson => lesson.title)).toEqual(['Index', 'ETF access']);
  });
  it('does not invent topic membership from a lesson title', () => {
    expect(courseTopics([{ title: 'Topic 01: Legacy lesson', collection_part: 1 }])[0]?.title).toBe('Topic not assigned');
  });
});
