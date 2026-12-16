# Insights collections foundation — Phase 1

Completed 16 December 2026.

## Structure
- Added reusable published/draft/archived collection records with Course or Collection presentation.
- Added explicit article membership and numeric part ordering instead of inferring ordinary browsing behaviour from titles or tags.
- Assigned the existing 15 published SIF Investor Playbook lessons to one course, parts 01–15.

## Reader behaviour
- The unfiltered Insights page shows Courses & Collections first, followed by standalone articles.
- Category overviews use the same rule; the SIF category remains one vertical course card.
- Ordinary browsing and homepage article cards exclude collection lessons. Direct title search can still surface a specific lesson with course and part identification.
- `/insights/collections/sif-investor-playbook` lists all 15 lessons, Part 15 through Part 01, with a Start with Part 01 action.
- The former `/insights?tag=SIF+Investor+Playbook` link redirects to the dedicated course page.
- Published collections are included in the sitemap; unknown collections return not found.

## Preservation
- No article body, cover, category, status, item date, publication timestamp or original lesson URL was changed.
- The initial membership update automatically refreshed `updated_at`; all 15 values were restored to the exact prior timestamp `2026-12-15 13:01:53.810474+00` (15 December 2026, 6:31 pm IST), and the timestamp trigger was verified enabled again.
- The overall page reports 1,022 standalone published articles plus one 15-part collection: 1,037 published articles in total.

## Verification
- 179 tests passed across 26 test files, including collection membership, standalone counts, direct search, course loading and ordering.
- Desktop browser checks passed for the overall listing, SIF category, course page, old-tag redirect, direct lesson URL, direct lesson search, standalone pagination and homepage exclusion.
- Phone checks at 390px passed for both the overall listing and course page without horizontal overflow.
- Server-rendered course title returned successfully; the sitemap contains the course URL; an unknown collection returned HTTP 404.
- Latest application validation reported build OK.

Publication was not requested as part of Phase 1; these checks cover the running preview.
