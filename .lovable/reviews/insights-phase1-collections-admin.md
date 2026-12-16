# Insights Phase 1: collections, formats and administration

## Public result
- Courses and Collections now have separate conditional sections on Insights; surrounding header, introduction, filters, newsletter and footer are unchanged.
- One course and three recurring collections are published: SIF Investor Playbook (15), Weekly Market Triggers (34), Monthly Market Review (6) and IPO Basket (164).
- Ordinary browsing and homepage selection exclude all 219 members; 818 standalone published articles remain. Direct search still finds member articles with parent identification.
- Collection pages support every existing article URL and media format. Parent format labels are derived from published members, including Mixed when formats differ.
- Category/subcategory filtering includes relevant collections. Recurring collections sort by publication chronology; courses retain descending part display and ascending reading order.

## Administration
- Content Studio includes an authorised Courses & Collections manager using the existing shared module permission.
- Staff can create/edit, classify by Type/Category/Subcategory, upload a cover, set draft/published/archived status, add/remove members and reorder course lessons.
- Existing collection slugs cannot be edited, and populated collections cannot change kind or classification while incompatible members remain.
- The shared Posts editor loads and saves parent collection and part fields. Courses require positive whole-number parts; duplicate parts are checked in the editor and protected by a unique database index.
- Course reordering uses an authenticated administrator-only database action that requires the complete current membership.

## Verified recurring-series boundaries
- Weekly Market Triggers includes 34 published, correctly classified members using exact tags or explicit title prefixes.
- Monthly Market Review includes six members with matching title prefix, tag and classification.
- IPO Basket includes 164 published Trading → IPO members with the exact series tag. Three cross-category tagged articles remain standalone pending editorial review.
- Weekly Market Impact / Weekly Capsule remain unchanged because their membership overlaps and naming is unresolved.
- Monthly Market Outlook and Mid Night News Update have no defensible published membership set. Gold and Silver Newsletter has only two candidates and remains ungrouped.

## Verification evidence
- Guarded data assignment checked exact target counts and compared every non-membership article field before and after; no article text, cover, classification, URL, status, item date, publication timestamp or update timestamp changed.
- Public Playwright checks passed for all four collection cards, all 164 IPO members, six monthly and 34 weekly members, subcategory filtering, direct search, mobile overflow and sitemap inclusion.
- Signed-in Playwright checks passed for manager counts, SIF/IPO membership views, course creation, adding two temporary articles, reordering them, removing one, and loading SIF membership in the Posts editor. Temporary verification rows were deleted and confirmed absent.
- Full regression suite: 27 files and 189 tests passed. Latest platform build check is OK.
- A pre-existing newsletter checkbox hydration warning appeared during public browser checks; it is outside the changed collection components and no new browser errors were accepted.

## Deferred / not published
- Ambiguous recurring series remain ordinary articles pending owner review.
- These changes are verified in preview but have not been published to the live website in this turn.
