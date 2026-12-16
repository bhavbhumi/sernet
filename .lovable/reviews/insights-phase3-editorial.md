# Insights Phase 3: editorial quality and series completion

## Scope completed in preview

- Added the staff-only editorial review workflow: review states, reader question, five checklist confirmations, private notes, reviewer/date, filters, row badges and side-by-side article comparison. Approval requires genuine reviewer identity and every required confirmation; AI-assisted audits cannot self-approve.
- Cleaned verified recurring series without deleting or merging articles. Final published membership: SIF Investor Playbook 15; Weekly Market Triggers 34; Weekly Market Impact 40; Monthly Market Review 6; IPO Basket 185.
- Added published-parent navigation on member articles, including course Part X of Y and ascending previous/next lesson links. Public article loading now shares the same publication predicate across discovery, detail and homepage paths.

## Thirty-four-article editorial queue

All 34 existing articles were reviewed and improved in place. Their titles, URLs, editorial dates, categories, authors, sources, tags, publication statuses and collection assignments match the saved originals. Existing covers and embedded media were not replaced. Estimated reading times recalculated automatically where body length changed; this explains the initial preservation-hash difference.

- Batch 1 — Employee Benefits, Portfolio Management, Bonds & Fixed Income: 17 articles; one in review, 16 need follow-up.
- Batch 2 — Credit Counselling, Loans Against Assets, Life Insurance, Derivatives: 12 articles; three in review, nine need follow-up.
- Batch 3 — AIF, Bank Deposits, Budgeting & Money Management, Fraud & Safety, Insurance Industry: five articles; all five need follow-up.

Private review notes preserve unresolved evidence, legal/tax, headline, contract-specification and visual-verification issues. No AI-assisted record is approved. Live text hashes matched the locally validated finals for the 25 compact patches; the other nine were verified through their exact replacement anchors. All three Golden Debt images remain present.

## Unpublished cornerstone drafts

Three distinct drafts were added with new bright editorial covers and private in-review records:

1. AIFs in India: eligibility, capital calls and checks before committing.
2. Savings account, FD or RD? Match liquidity needs and understand deposit insurance.
3. An unknown loan on your credit report: verify, dispute and report safely.

All three have draft status, null publication/item dates, no Editor’s Pick flag and no collection membership. They are excluded from public article pages, direct search and the sitemap, while their covers and review records render in authorised Posts review. The overlap audit favoured improving the existing bancassurance guide rather than adding a near-duplicate insurance-rights draft; no new Budgeting draft was created.

## Verification

- Full regression suite: 29 files, 202 tests passed.
- Latest platform build: OK; no runtime errors reported.
- Public browser: five parent collections/courses, 754 ordinary standalone articles, Weekly Market Impact 40, parent links, ordered course navigation, sitemap and mobile overflow checks passed with no page errors.
- Draft public-exclusion checks passed for all three direct URLs, searches and sitemap entries.
- Authorised Content Studio checks passed for all three draft previews, covers and private review records without changing content. The separate review-dialog final position is fully inside the viewport after its opening animation.
- Database totals: 1,037 published, three drafts, 169 archived; 754 ordinary standalone articles. Editorial reviews: seven in review (including the three new drafts), 30 need follow-up, zero AI approvals.
- Temporary admin role grants used for testing were removed. The pre-existing newsletter hydration warning remains outside this update.

## Remaining

Publish the checked Phase 1–3 changes only when management requests deployment. Staff must resolve the recorded follow-ups and approve drafts individually before any draft becomes public.
