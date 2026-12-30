# Insights SEO and AI-discovery review

Reviewed 30 December 2026 against the published website, current article records and Bhavesh's Google Search Console.

**0 stored findings are failing.** The two approved failures are now marked fixed, awaiting scanner verification. All stored scanners remain stale, so these states are not fresh scanner verdicts.

| Finding | Level | State |
| --- | --- | --- |
| Links use generic "Learn more" or "Read more" text | mid | fixed |
| Homepage title is too generic | low | fixed |
| Social preview titles are generic | low | fixed |
| Structured data is missing on content pages | low | fixed |
| Google Search Console isn't fully set up | mid | fixed |
| Home page is reachable | low | passing |
| AI assistants can see your site as markdown | low | passing |
| Search engines see your fully-rendered pages | low | passing |
| Crawler rules look good | low | passing |
| Sitemap looks good | low | passing |
| Page basics are set | low | passing |
| Site icon is set up for search | low | passing |
| Home page search metadata is set | low | passing |
| Social preview basics are set | low | passing |

## Insights metadata coverage before correction

There are **1,086 published** and **319 archived** posts. Every published post has an excerpt and cover reference. Assigned cover references are not proof that all images load.

- **77 published posts lack saved SEO titles and descriptions.** The shared helper supplies title/excerpt fallbacks, so these are not 77 pages with missing rendered metadata.
- **239 saved titles exceed 60 characters**, and **6 saved descriptions exceed 160**. The shared helper bounds their rendered versions. These lengths are editorial presentation guidelines, not hard Google indexing limits.
- There are **no exact duplicate nonblank saved titles**. Truncation can still make different long titles appear identical: the new reverse-mortgage article and its video currently render the same shortened title.
- The reverse-mortgage article and video have working self-canonicals, social images and initial-response Article structured data. The video has a nested VideoObject in the shared schema helper.
- The helper currently labels every named author as a Person, including organisational bylines such as Research Desk and SERNET Insights.
- It declares 600×315 social-image dimensions even for unchanged CDN images; the reverse-mortgage image is actually 1792×1008.

## Approved correction scope

Preserve article wording, covers, URLs, dates and publication statuses.

1. Replace generic action labels with descriptive, article-specific accessible names; retain compact visible controls.
2. Reconcile the stale homepage finding with the already-correct live title. Do not replace it with wealth-management claims.
3. Fill missing saved metadata from existing article titles/excerpts and shorten oversized fields at word boundaries; distinguish video/infographic/audio companions before truncation. Do not invent facts or use an AI service for this housekeeping.
4. Correct organisational author classification, stop declaring unsupported image dimensions, and safely ignore malformed share-image URLs rather than failing an article response. Add focused regression tests.
5. Recheck representative Insights article/video pages in the preview and initial HTML. Source changes require publication; changes to stored article fields reach the shared live content immediately.

## Measured search performance

Google Search Console, **30 November–27 December 2026**, compared with **2–29 November 2026**:

| Metric | Latest 28 days | Previous 28 days |
| --- | ---: | ---: |
| Clicks | 193 | 161 |
| Impressions | 40,372 | 22,841 |
| Click-through rate | 0.48% | 0.70% |
| Average position | 8.87 | 8.88 |

Clicks rose **19.9%** and impressions **76.8%**; average position is essentially unchanged. Visibility is growing faster than clicks. These averages are across different queries/pages, not a guarantee of page-one ranking for every post.

The snapshot reports **53 clicks and 8,302 impressions** from **AI Overviews and AI Mode combined**, already included in the totals above. This is evidence of Google AI-search exposure, not a measurement of ChatGPT, Claude, Perplexity or other assistants.

Google's stored homepage inspection says **Submitted and indexed**, with successful fetching, allowed indexing and the primary domain selected as canonical; last crawl was **30 December 2026 at 17:04:33 UTC**. This does not establish indexing of every Insights post, particularly articles published today.

## Live checks and limits

- The live sitemap returns valid XML with **1,142 URLs**, all on the primary domain, and no invented last-modified dates.
- Crawler instructions do not block the whole site; a nonexistent page returns 404.
- Fifteen public pages plus the new reverse-mortgage article and video were checked. Insights and both new posts expose substantial readable text and links without JavaScript. Their Markdown views are available too.
- This was not an exhaustive crawl of all 1,086 published posts, all external citations or every image.
- Individual AI-model citations, model training inclusion, every article's indexing and the causal effect of any one SEO change remain unverified.

## Corrections completed after approval

- Updated SEO fields on **351 published posts**. All **1,086 published posts** now have nonblank saved titles/descriptions, within the 60/160-character editorial bounds, with no exact duplicate saved titles. Archived records were left unchanged.
- The pre/post protected-content fingerprint is identical: `4c5ac32794b740d28cdec190e647d39f`. Article bodies, covers, publication dates, item dates and publication states were preserved. Normal record modification timestamps may change when metadata is saved.
- Video/audio/infographic/animation labels survive shortening. Four fund-flow SEO titles retain August/September 2026 to avoid collisions; full display titles are unchanged.
- Named editorial desks and company bylines are organisations, while individual writers remain people. Invalid share-image URLs are omitted safely. Unsupported dimensions were removed from article, collection and inherited root tags.
- Network action labels are descriptive; legacy Insights and internal/external News and Circular links have content-specific accessible names.
- The live homepage already has the descriptive SERNET title; its stale finding is reconciled without inventing wealth-management claims.
- **410 tests pass**, changed-file lint passes, and current platform validation reports build OK. Desktop 1280×1800 and phone 402×725 preview checks pass for article/video metadata, distinct titles, self-canonicals, author schema, inherited image tags and Network links. Article/video initial HTML also contains the corrected metadata before JavaScript.
- Stored metadata changes reach shared live content immediately. App-source corrections remain in preview until the next publication. Marked-fixed findings await scanner verification.

The measured search figures above are the previously verified snapshot, not evidence of a ranking change caused by this correction. ChatGPT/Claude/Perplexity citations and individual-post indexing remain unverified.
