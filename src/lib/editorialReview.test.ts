import { describe, expect, it } from 'vitest';
import {
  editorialReviewCounts,
  editorialReviewStatusOf,
  editorialReviewValidation,
  emptyEditorialChecklist,
  matchesEditorialReviewFilter,
  normaliseEditorialChecklist,
} from './editorialReview';

const completeChecklist = {
  evidence: true,
  calculations: true,
  practical_value: true,
  overlap: true,
  cta_disclaimer: true,
};

describe('editorial review rules', () => {
  it('treats articles without a saved review as not reviewed and pending', () => {
    expect(editorialReviewStatusOf('article-1', [])).toBe('not_reviewed');
    expect(matchesEditorialReviewFilter('article-1', 'pending', [])).toBe(true);
    expect(matchesEditorialReviewFilter('article-1', 'approved', [])).toBe(false);
  });

  it('counts each review state and all unapproved work without double counting', () => {
    const reviews = [
      { article_id: 'approved', status: 'approved' },
      { article_id: 'follow-up', status: 'needs_follow_up' },
      { article_id: 'progress', status: 'in_review' },
    ].map(review => ({
      ...review,
      reader_question: null,
      checklist: null,
      notes: null,
      reviewed_by: null,
      reviewer_name: null,
      reviewed_at: null,
    }));
    expect(editorialReviewCounts(['approved', 'follow-up', 'progress', 'missing'], reviews)).toEqual({
      approved: 1,
      needs_follow_up: 1,
      in_review: 1,
      not_reviewed: 1,
      pending: 3,
    });
  });

  it('requires a reader question and every checklist item for approval', () => {
    expect(editorialReviewValidation('approved', '', completeChecklist)).toContain('reader question');
    expect(editorialReviewValidation('approved', 'How does this work?', emptyEditorialChecklist())).toContain('Complete the review checklist');
    expect(editorialReviewValidation('approved', 'How does this work?', completeChecklist)).toBeNull();
  });

  it('allows follow-up work to be saved before the checklist is complete', () => {
    expect(editorialReviewValidation('needs_follow_up', '', emptyEditorialChecklist())).toBeNull();
    expect(editorialReviewValidation('in_review', '', emptyEditorialChecklist())).toBeNull();
  });

  it('normalises stored checklist data and ignores unexpected or false values', () => {
    expect(normaliseEditorialChecklist({ evidence: true, calculations: 'yes', unexpected: true })).toEqual({
      ...emptyEditorialChecklist(),
      evidence: true,
    });
    expect(normaliseEditorialChecklist(null)).toEqual(emptyEditorialChecklist());
  });
});
