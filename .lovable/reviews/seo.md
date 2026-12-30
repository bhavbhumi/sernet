# Insights SEO and AI-discovery review

Reviewed 30 December 2026 against the published website, current article records and Bhavesh's Google Search Console.

**2 stored findings are failing.** All stored scanners are stale; their states below are not fresh verdicts. Live checks confirm that the homepage title has already been corrected. Generic link labels remain in the listed source files.

| Finding | Level | State |
| --- | --- | --- |
| Links use generic "Learn more" or "Read more" text | mid | failing |
| Homepage title is too generic | low | failing |
| Home page is reachable | low | passing |
| AI assistants can see your site as markdown | low | passing |
| Search engines see your fully-rendered pages | low | passing |
| Crawler rules look good | low | passing |
| Sitemap looks good | low | passing |
| Page basics are set | low | passing |
| Site icon is set up for search | low | passing |
| Home page search metadata is set | low | passing |
| Social preview basics are set | low | passing |

## Current Insights metadata coverage

There are **1,086 published** and **319 archived** posts. Every published post has an excerpt and cover reference. Assigned cover references are not proof that all images load.

- **77 published posts lack saved SEO titles and descriptions.** The shared helper supplies title/excerpt fallbacks, so these are not 77 pages with missing rendered metadata.
- **239 saved titles exceed 60 characters**, and **6 saved descriptions exceed 160**. The shared helper bounds their rendered versions. These lengths are editorial presentation guidelines, not hard Google indexing limits.
- There are **no exact duplicate nonblank saved titles**. Truncation can still make different long titles appear identical: the new reverse-mortgage article and its video currently render the same shortened title.
- The reverse-mortgage article and video have working self-canonicals, social images and initial-response Article structured data. The video has a nested VideoObject in the shared schema helper.
- The helper currently labels every named author as a Person, including organisational bylines such as Research Desk and SERNET Insights.
- It declares 600×315 social-image dimensions even for unchanged CDN images; the reverse-mortgage image is actually 1792×1008.

## Recommended correction scope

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

No app code or article records have been changed in this review. The approval below covers the correction scope above.
