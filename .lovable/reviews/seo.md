# Insights SEO and bot-readiness review

Reviewed 14 December 2026 against https://sernetindia.com and the current content records. No article, website setting or publication status was changed.

## Current SEO foundations scan

**0 findings are failing.** All nine findings below come from current scanners; older SEO-tab findings are stale and are not current diagnoses.

| Finding | Level | State |
| --- | --- | --- |
| Home page is reachable | low | passing |
| AI assistants can see your site as markdown | low | passing |
| Search engines see your fully-rendered pages | low | passing |
| Crawler rules look good | low | passing |
| Sitemap looks good | low | passing |
| Page basics are set | low | passing |
| Site icon is set up for search | low | passing |
| Home page search metadata is set | low | passing |
| Social preview basics are set | low | passing |

## Insights-specific evidence

These manual checks go beyond the foundation scan. They are not scanner finding IDs.

- There are **1,176 published content records**, with no drafts returned by the current status query. Every record has a title, excerpt, category, publication timestamp and an assigned cover URL. An assigned URL is not proof that every image loads.
- The live sitemap contains **1,176 Insights URLs**: 504 under `/insights/articles/` and 672 under `/insights/analysis/`, plus 34 other public URLs. It has no duplicate URLs. Both the CAS guide and Golden Debt Trap guide are currently publicly accessible and included.
- Eight sampled articles returned HTTP 200, their own canonical URL, title, description, social-image tag and readable article content in the first response. They had no robots exclusion. This was a sample, not a successful crawl of all 1,176 pages or all reference links/images.

## Corrections recommended before calling everything fully optimised

| Priority | Issue and verified evidence | Proposed correction |
| --- | --- | --- |
| High | Five published report records have no article body and link to placeholder `example.com` PDFs. The sampled Monthly Market Outlook – Feb 2026 page exposes that placeholder download. | Review all five; replace the PDFs and add useful content from real supplied material, or withdraw them from publication after approval. Do not invent replacement reports. |
| Medium | The shared article search tags use the article title/excerpt, ignoring the dedicated SEO title/description. Both initial responses and browser titles confirm this for the CAS guide, even though it has a shorter SEO title and complete SEO description saved. | Use the dedicated SEO fields when present, with title/excerpt fallbacks; keep initial response and browser navigation consistent. |
| Medium | Article structured data is inserted only after browser execution. No Article JSON-LD was present in the first response for any of the eight sampled articles; the CAS browser check confirmed it appears later. | Include Article structured data in the initial article response, with real author, dates, image and page identity. Existing valid markup should remain consistent rather than duplicated. |
| Medium | The initial `/insights` response contains no article links, while the browser-loaded catalogue displays posts and links. Its Next/Prev controls are buttons, not crawlable pagination links. | Supply the first page of posts in the initial response and make pagination discoverable through real page links, retaining the existing filters and design. |
| Medium | A nonexistent article ID returned HTTP 200 without a noindex tag; the shared loader catches errors and returns null. | Return a proper not-found response for nonexistent/unpublished IDs, with appropriate exclusion metadata; preserve distinct handling for temporary service failures. |
| Low | 86 records lack dedicated SEO title/description fields; 680 lack tags. There are also 233 saved SEO titles longer than 60 characters and two saved descriptions longer than 160. | Review dedicated metadata selectively, especially evergreen guides. Tags improve the site's filtering but are not a Google meta-keyword requirement. Long text is an editorial/display consideration, not an automatic indexing failure. |
| Low | The existing AI summary does not link to Insights or representative guides and includes a 94.5% retention claim whose evidence was not checked here. | If approved, update the AI summary with useful public Insights links and retain only verified business claims. `/llms.txt` support is not standardised and does not guarantee AI citations. |

### Published reports needing review

- Monthly Market Outlook – Feb 2026
- Monthly Derivatives Outlook – Jan 2026
- Special Report: Budget Impact Analysis FY27
- Annual Wealth Creation Study 2025
- Q3 FY26 Earnings Review

## Google indexing and limits

Bhavesh's Google Search Console is linked and accessible. Google returned verified ownership of both the root URL-prefix property and the SERNET domain property. No indexing or sitemap-status calls were made because those two properties both cover this site and selecting one requires a choice. Connection and ownership do not establish which articles Google has indexed.

This review does not confirm Google rankings, AI citations, indexing of every article, device-specific performance, all images/reference links, or the factual accuracy of all article claims. It does not verify the active Cloudflare protection rules or access from every individual bot.

## Recommendation

The public content is accessible, but **not every item is fully SEO/bot optimised yet**. Correct the shared article/discovery issues first, then review the five incomplete reports and selectively improve metadata. Keep existing article text, approved covers and publication status unchanged unless a specific content correction is approved. Complete a wider live-page/image/link crawl and Google indexing inspection before claiming all-content readiness.
