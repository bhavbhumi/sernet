export const EDITORIAL_REVIEW_STATUSES = [
  "not_reviewed",
  "in_review",
  "needs_follow_up",
  "approved",
] as const;

export type EditorialReviewStatus = (typeof EDITORIAL_REVIEW_STATUSES)[number];
export type EditorialReviewFilter = "all" | "pending" | EditorialReviewStatus;

export const EDITORIAL_REVIEW_STATUS_LABELS: Record<
  EditorialReviewStatus,
  string
> = {
  not_reviewed: "Not reviewed",
  in_review: "In review",
  needs_follow_up: "Needs follow-up",
  approved: "Approved",
};

export const EDITORIAL_CHECKLIST_ITEMS = [
  { key: "evidence", label: "Evidence, sources and currency checked" },
  { key: "calculations", label: "Calculations checked, or none are used" },
  { key: "practical_value", label: "Practical reader value and scope checked" },
  { key: "overlap", label: "Overlap and series placement checked" },
  { key: "cta_disclaimer", label: "CTA and disclaimer match SERNET’s scope" },
] as const;

export type EditorialChecklistKey =
  (typeof EDITORIAL_CHECKLIST_ITEMS)[number]["key"];
export type EditorialChecklist = Record<EditorialChecklistKey, boolean>;

export interface EditorialReviewRecord {
  article_id: string;
  status: string;
  reader_question: string | null;
  checklist: unknown;
  notes: string | null;
  reviewed_by: string | null;
  reviewer_name: string | null;
  reviewed_at: string | null;
  created_at?: string;
  updated_at?: string;
}

export function emptyEditorialChecklist(): EditorialChecklist {
  return {
    evidence: false,
    calculations: false,
    practical_value: false,
    overlap: false,
    cta_disclaimer: false,
  };
}

export function normaliseEditorialChecklist(
  value: unknown,
): EditorialChecklist {
  const checklist = emptyEditorialChecklist();
  if (!value || typeof value !== "object" || Array.isArray(value))
    return checklist;
  const input = value as Record<string, unknown>;
  for (const { key } of EDITORIAL_CHECKLIST_ITEMS)
    checklist[key] = input[key] === true;
  return checklist;
}

export function editorialReviewStatusOf(
  articleId: string,
  reviews: EditorialReviewRecord[],
): EditorialReviewStatus {
  const status = reviews.find(
    (review) => review.article_id === articleId,
  )?.status;
  return EDITORIAL_REVIEW_STATUSES.includes(status as EditorialReviewStatus)
    ? (status as EditorialReviewStatus)
    : "not_reviewed";
}

export function matchesEditorialReviewFilter(
  articleId: string,
  filter: EditorialReviewFilter,
  reviews: EditorialReviewRecord[],
): boolean {
  if (filter === "all") return true;
  const status = editorialReviewStatusOf(articleId, reviews);
  return filter === "pending"
    ? isOpenEditorialReview(status)
    : status === filter;
}

function isOpenEditorialReview(status: EditorialReviewStatus): boolean {
  return status === "in_review" || status === "needs_follow_up";
}

export function editorialReviewCounts(
  articleIds: string[],
  reviews: EditorialReviewRecord[],
): Record<EditorialReviewStatus | "pending", number> {
  const counts: Record<EditorialReviewStatus | "pending", number> = {
    not_reviewed: 0,
    in_review: 0,
    needs_follow_up: 0,
    approved: 0,
    pending: 0,
  };
  for (const articleId of articleIds) {
    const status = editorialReviewStatusOf(articleId, reviews);
    counts[status] += 1;
    if (isOpenEditorialReview(status)) counts.pending += 1;
  }
  return counts;
}

export function editorialReviewValidation(
  status: EditorialReviewStatus,
  readerQuestion: string,
  checklist: EditorialChecklist,
): string | null {
  if (status !== "approved") return null;
  if (!readerQuestion.trim())
    return "State the reader question before approving this article.";
  const missing = EDITORIAL_CHECKLIST_ITEMS.filter(
    ({ key }) => !checklist[key],
  ).map(({ label }) => label);
  return missing.length
    ? `Complete the review checklist before approval: ${missing.join("; ")}.`
    : null;
}
