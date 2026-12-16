# Insights Phase 2: discovery and editorial curation

## Public result
- Insights now shows a separate Editor’s Picks section with three substantial evergreen guides: property due diligence, portfolio health checks, and bonds/NCDs.
- Editor’s Picks do not repeat in ordinary article browsing. Direct title, summary or tag searches still include them and display their badge.
- The ordinary standalone count is now 815; three picks plus 219 published collection members account for the remaining published library.
- Format choices are derived from published content. Only Read currently appears because there are no published Watch or Listen items.
- Search uses a database-maintained title, excerpt and tag field with case-insensitive partial matching and escaped wildcard characters.
- Homepage Insights prefers Editor’s Picks while retaining one card per editorial subject.

## Administration and data integrity
- Posts shows a global Editor’s Picks count and filter, row badges, and Feature/Unfeature actions.
- Staff can add up to six active picks through the admin interface. Only published standalone articles are eligible.
- Unpublishing, archiving or assigning a post to a collection clears its pick flag in the same write. A backend trigger enforces this rule across other write paths too.
- Admin Posts search now covers titles, excerpts and tags, and its pagination clamps after filtered results shrink.
- Existing article text, classifications, covers, publication dates, URLs and collection memberships were not changed by the initial curation.

## Verification
- Full regression suite: 27 files and 194 tests passed.
- Public Playwright checks passed for three distinct picks, 815 ordinary articles, Read-only formats, partial tag search, summary-only search, featured direct search, mobile overflow and homepage subject variety. No page errors occurred.
- Signed-in Playwright checks passed for the three-pick filter, draft ineligibility, temporary post creation, featuring, unfeaturing, automatic removal on unpublish, tag search and deletion. No page errors occurred.
- Database verification confirms three eligible picks, zero ineligible picks and zero temporary verification records.
- Latest platform build check is OK.

## Deferred
- Phase 1–2 changes are verified in preview but have not been published in this turn.
- The pre-existing newsletter checkbox hydration warning remains outside this update; no new public or admin page errors were accepted.
