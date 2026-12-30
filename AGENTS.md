# Architecture rules
- Review unpublished Posts inside the authorized admin screen using the shared article renderer; public article routes remain published-only so review never exposes drafts.
- Retire unused CMS tables with a deprecation comment and remove all application reads/writes; this avoids breaking the previously published app during feature removal.
- Generic CMS lists use declared table-specific sort/date fields; publication status must not imply a `published_at` column, and calendar public views show only CMS rows, never sample fallbacks, so admin and public records remain consistent.

- Article SEO prefers saved fields with title/excerpt fallbacks; shared route-head/browser helpers keep metadata consistent and route-managed JSON-LD available without JavaScript.
- Insights loaders share bounded card queries and validated URL filters with the page; linked pagination preserves discovery without holding the catalogue in server memory.
- Published-only article queries distinguish missing records from service failures; explicit route states prevent draft exposure and soft-404 indexing.
- Public pages set server-rendered titles/descriptions via route `head()` (`src/lib/routeHead.ts`); `SEOHead` only syncs the open document after navigation, so new public pages need both.
- Code rendered during SSR must not touch browser globals (window, localStorage, DOMParser) at render or module scope; guard them or move them into effects, otherwise the page silently falls back to client-only rendering.
- Keep article media/sidebar independent of heading count with a tablet/desktop two-column layout; short articles must not switch to full-width cover images.

- Recover collapsed single-column article layout imports in the shared body normalizer used by both content and topic indexes; preserve numeric strings rather than guessing lost table cells.

- Scope presentation motion to the public Layout and honor reduced-motion preferences through MotionConfig and CSS; administrative tools remain unaffected.
- Keep public surface washes and layered card elevation in shared theme tokens with opt-in presentation hooks; this preserves theme consistency without restyling administrative tools.
- Scope public dark-mode token refinements to `.dark .public-site`; inherited semantic tokens keep public pages consistent while preserving the administrative palette and light theme.

- Keep family-practice history and company incorporation in `src/lib/companyHistory.ts`, with locale date interpolation and metadata using the distinct incorporation date; this prevents age and origin claims drifting between pages.
- Use the CMS-backed About Press tab as the single public home for coverage, redirecting `/media` there; this preserves real article links without maintaining a second hardcoded list.

- Keep calculators deterministic and form-based, with locally generated proposals and no calculator AI services; this preserves useful planning tools without AI usage costs or chat dependencies.
- Funds calculators share a tested period-by-period engine with effective annual returns, beginning-period cash flows and annual instalment adjustments; this keeps SIP/STP/SWP projections consistent without double-counting internal transfers.

- Keep Legal & Compliance documents in the existing `legal_pages` CMS, with shared navigation metadata in `src/lib/legalConfig.ts`; this keeps public and administrative sections aligned without duplicating legal documents.
- Redirect legacy legal URLs to the corresponding unified `/legal?tab=` section, while keeping Investor Charter standalone; this prevents conflicting copies while preserving existing links.
- Render CMS legal HTML through the shared sanitized `LegalDocument` with generated section anchors; this preserves readable content while blocking executable HTML and keeping section navigation stable.
- Sanitize CMS rich-text at each insertion boundary through the shared `sanitizeRichText` allowlist, keeping legal section processing separate; this blocks stored script execution without changing ordinary formatting.
- Keep product empanelments and commission download links within the consolidated disclosures CMS document, using uploaded asset URLs; this allows administrators to maintain verified provider information without a second data source.
- Keep public IT and HR Policy text and their matching versioned PDF links within the Policies & Procedures CMS document; exclude internal review notes and operational secrets so each policy has one maintainable public edition.
- Group policy navigation using CMS heading `data-policy-group` metadata while preserving the numbered section anchors; this keeps titles and groups editable without breaking existing policy links.
- Give each topic one CMS home: Investor Charter for investor guidance, Disclosures for registrations/remuneration/product risks/provider responsibilities, Grievance Redressal for complaint procedures, Privacy for data practices, Terms for contractual website/service terms, and Policies for IT/HR; remove duplicate sections rather than retaining placeholder summaries.
- Preserve explicit numbered CMS heading IDs when removing or reordering legal sections, and redirect retired policy anchors to their native document; this keeps existing links working without empty navigation entries.- Keep SERNET's registrations, scope and limits in `src/lib/regulatoryIdentity.ts` and show them only via `RegulatoryIdentity` (including its localized homepage trust variant); one verified source prevents conflicting ARN/scope wording across pages (including Tick Funds Global).
- Compliance and product routes prefetch the same CMS queries their pages use in route loaders, so legal text is in the server-rendered HTML without a second editable copy; legal HTML is sanitised with string-based `sanitize-html` so server and browser output match.
- "Last reviewed" dates come from `legal_pages.last_reviewed_on` or `pageReviewDates`, set only after a genuine content review; both legal CMS editors expose an explicit date input, never derive dates from deploy or edit timestamps.
- Give each product one full home page (/tickfunds, /tushil, /choicefinx); Services tabs use the short `ServiceOverview` summary and Pricing shows only charges, linking to the product page; this prevents product copy drifting across pages.

- Fit Insights listing covers without cropping in stable image frames and wrap full article titles; embedded cover text must not be cut off at any breakpoint.
- Route all prospect onboarding through `/open-account` tabs using links and copy in `src/content/onboarding.ts`; SERNET only captures interest into `leads` (`lead_type: account_opening`) while KYC and account opening stay on provider pages.
- Model additional onboarding partners as ordered sections in the shared onboarding content with explicit interest keys; callback actions select those keys in the existing enquiry form without inventing provider signup URLs.
- Admin and background backend functions must call the shared `requireAdmin` check (admin sign-in or internal admin key); database-triggered functions authenticate with a secret kept in the locked `internal_config` table; this keeps privileged tools unreachable by the public.
- Ticket-closed email uses the fixed app-email template in the dedicated authorized closure action, with the recipient read from the stored ticket and an event-derived idempotency key; browsers never choose templates or recipients.

- Admin operational MIS refreshes through the shared mounted refresh coordinator on a bounded visible/online cycle; health diagnostics remain on-demand to avoid unnecessary traffic.
- MIS totals must use exact error-aware counts or stable paginated reads; never treat query failures as zero or derive full totals from capped lists.
- Serve `/sitemap.xml` from the server route `src/routes/sitemap[.]xml.ts` (static public paths plus paginated published articles, no lastmod); new posts appear automatically, so keep no static `public/sitemap.xml` that would shadow it.
- Admin SEO Health derives checklist status from live checks of the published site (`src/lib/seoLiveChecks.ts`) plus database counts; never hardcode pass/warn results, so the checklist stays accurate without manual edits.
- Public enquiry forms store `getAttribution()` in `leads.context.attribution`; Marketing reports read only that field.
- Public Downloads come only from `download_items`; `src/content/downloads.ts` holds labels/intros/section order only.
- Menu regrouping keeps existing `moduleKey` values, each once, so saved staff permissions keep working.
- Ticket ratings live in `ticket_feedback` (≤3 stars flags follow-up); portal reviews enter `reviews` as pending.
- Marketing and Sales share `leads`; database-guarded handoffs require qualification, contact permission and an owner, avoiding duplicate prospect records.
- Convert shared enquiries atomically through `convert_shared_lead`, matching prospect identity (not the referrer) and retaining `converted_contact_id`; database checks restrict acceptance/conversion to the assigned Sales owner or Sales supervisor.
- Keep pre-conversion follow-ups on `crm_activities.lead_id` and audience enquiries behind explicit interest/permission actions; subscription or attendance alone never promotes a person to Sales.
- Save campaign links and Insights distribution separately from article content; manual posting records retain platform URLs and dates, never implying automatic delivery.
- Preserve anonymous newsletter conflict no-ops; existing-address changes require verified staff handling, and database triggers record activation evidence and suppress unsubscribed recipients to prevent unauthorized reactivation.
- Store lead permission evidence separately from notes in context, with database-recorded actor/time and handoff enforcement; this prevents qualification from implying consent.

- Sales opportunity creation uses the shared master-product/existing-contact dialog and `create_sales_deal`; database triggers enforce initial states, authorised stage changes and atomic history, preventing inline duplicate contacts and bypassed transitions.

- Validate Posts hierarchy to prevent invalid saves.
- Use only the real `archived` status to hide historical daily news; public listings and homepage queries must not filter by title, so republishing restores normal listing, article and sitemap access without deleting history.
- Generate article heading anchors and the Topic Index with the same deterministic allocator; retain subsections and practical checklists so navigation cannot silently lose reader content.
- Admin Posts uses the actual Published, Draft and Archived statuses; archived daily news appears under Archived and returns to Published through the existing row action.
- Insights filters: Publication Type, Format, Category/Subcategory, calendar/search; preserve surrounding presentation.
- Insights separates Courses, Collections, Series and Articles by explicit membership; dates deduplicate parents and identify members.
- Courses need positive parts; numbered Collections keep descending cards/ascending links. Series use edition dates with publication fallback; shared ordering aligns previews.
- Show only available formats and search `articles.search_text`; Editor’s Picks are published standalone articles capped at six and database-cleared when ineligible.
- Keep editorial notes in admin-only `article_editorial_reviews`; approval needs a reader question, complete checklist and genuine reviewer identity, while AI-assisted audits remain in review or follow-up.
- Content Studio global counters reset unrelated list filters before selecting their scope, so the resulting list matches the displayed count.
- Prefetch published parent navigation: Courses/numbered Collections use ascending links; Series link to their parent, preserving URLs.
- Calendar counts use a security-invoker monthly aggregate with shared filters; related IDs resolve only published parents to exclude drafts.
- Course lessons store `topic_number`/`topic_title`; a trigger derives `lesson_number` in the topic; label only via `topicLabel`/`lessonLabel`/`courseTopics` so Course → Topic → Lesson numbering never drifts.

- Dashboard collection runs only through the SDK-secured weekly workflow; deterministic official-source parsers publish complete reconciled rows, hold corrections for admin review and never archive articles, so data maintenance stays distinct from editorial retirement.
