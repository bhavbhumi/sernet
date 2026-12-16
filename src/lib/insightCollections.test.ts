import { describe, expect, it } from 'vitest';
import {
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
