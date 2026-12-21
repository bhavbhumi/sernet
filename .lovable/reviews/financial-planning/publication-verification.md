# Financial Planning publication — 21 December 2026

Management explicitly approved publication of the complete Financial Planning course and both paths.

## Scope

- Parent: `f1a62100-2026-4c21-a101-000000000000`
- Public overview: https://sernetindia.com/insights/collections/financial-planning-basic-advanced
- Basic: Topics 1–5, fifteen lessons.
- Advanced: Topics 6–10, fifteen lessons.
- Published all thirty lessons and parent together, setting actual first-publication timestamps.
- Removed preparation-only notices and stale Basic references claiming Advanced was unavailable; retained educational/suitability limitations, examples, artwork and corrected reading estimates.
- Public presentation remains the existing continuous ten-Topic outline. Basic/Advanced are identified in learning metadata, not separate path-selection controls.

## Confirmed checks

- Database: thirty published lessons with publication timestamps, ten Topics and thirty distinct covers; no obsolete draft/unavailable notices matched the release checks.
- All thirty editorial reviews remain `in_review`, with no invented named reviewer. Publication does not approve those records.
- All 122 Financial Planning calculation checks passed.
- All 228 regression tests passed.

## Public reading verification

- All thirty public lesson pages passed on localhost and sernetindia.com: successful page responses, reading estimates, Section Index, separate cover plus two decoded teaching images, previous/next destinations and no article overflow.
- The course Start link opens Lesson 1.1; the final lesson returns to the course.
- Parent and all thirty lessons appear in both sitemaps.
- Mobile public overview and lessons 1, 15, 16 and 30 passed, including opening the collapsed Section Index and checking article overflow.
- The initial mobile assertion failed because it tried to inspect navigation inside a closed disclosure; opening the actual Section Index resolved the check without any application changes.
- Browser scripts and outputs: `/tmp/browser/financial-publish/` and `/tmp/browser/financial-publish-mobile/`.
