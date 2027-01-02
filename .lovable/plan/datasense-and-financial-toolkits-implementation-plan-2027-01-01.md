# DataSense and Financial Toolkits implementation plan

## 1. Current-state gap analysis

- **Navigation:** `src/components/layout/Header.tsx` supplies both desktop and mobile menus. Resources currently contains Dashboards, Calculators, Calendars and Downloads; Updates contains News, Circulars and Awareness. Insights is separate and will remain unchanged. Eight locale files provide menu translations.
- **Dashboards:** `src/routes/dashboards.tsx` owns `/dashboards`, its Macro/Markets/Funds tabs, deep links, loaders, SEO and error states. The dashboards and their weekly refresh workflow are already functional; only branding, breadcrumbs and navigation references need to change.
- **Downloads:** `download_items` and `AdminDownloads` provide a simple published link library. They do not provide toolkit detail pages, categories as managed entities, audiences, thumbnails, version history or file replacement. They will remain unchanged rather than being repurposed.
- **Storage:** the existing public `cms-media` bucket accepts PDF, XLS and XLSX files and has administrator upload policies. It can store public toolkit files with unique, versioned paths; no new bucket or storage dependency is needed.
- **Admin:** Website → Resources already groups Calculators and Downloads under an inherited staff-permission module. Toolkits can join this group using `AdminGuard`, `AdminLayout`, `RowActions`, audit logging and media-upload patterns. `GenericCMSPage` is useful as a pattern, but version history and preview require a dedicated Toolkit editor.
- **CRM:** existing public forms insert into `leads` and store campaign attribution in `context.attribution`. `lead_type`, qualification status and conversion links already support downstream CRM workflows. The reviewed public forms do not have automatic duplicate detection; `duplicate` is an existing manual review status.
- **Analytics:** built-in page-view analytics and the existing `window.__lovableEvents` declaration are available. No `.lovable/events.json` custom-event catalog currently exists.
- **Toolkits:** no existing toolkit table or public `/toolkits` route was found.

## 2. Phase 1 — navigation and DataSense

1. Update the shared Header menu:
   - **Resources:** Calculators, Calendars, Toolkits, Downloads.
   - **Updates:** DataSense, News, Circulars, Awareness.
   - Preserve Insights and all existing update-tab URLs.
2. Keep `/dashboards` unchanged as the canonical DataSense URL, including every existing `tab`, `dimension`, `view`, `chart`, `period` and `month` deep link.
3. Rebrand the page without changing dashboard components or data:
   - Heading: **DataSense — Financial Dashboards**
   - Subtitle: **Making Sense of Money, Markets & the Economy.**
   - Breadcrumb: **Home → Updates → DataSense**.
   - Update route `head()`, `SEOHead`, not-found wording and internal references; keep Macro, Markets and Funds as the existing section tabs.
4. Update the human sitemap and XML sitemap. Add `/toolkits`; retain `/dashboards` and add published toolkit detail URLs.
5. Add DataSense and Toolkits to the footer’s existing Explore links without changing its structure.
6. Add menu translation keys to all eight locales. Keep **DataSense** as a brand name and localize the Toolkits label appropriately.
7. Do not alter dashboard observations, portfolio data, collection schedules or refresh workflows.

## 3. Phase 1 — public Financial Toolkits library

Create `/toolkits` and `/toolkits/$slug` using the existing Layout, PageHero, `container-sernet`, cards, buttons, `pageHead` and `SEOHead` patterns.

- Page title: **Financial Toolkits**
- Subtitle: **Practical tools for everyday financial decisions.**
- Show published toolkits only, with featured resources first and no fabricated sample content.
- Cards and detail pages expose title, short description, category, cover thumbnail, intended audience, current file type, published date, last updated date and current version.
- Detail pages provide Preview, Download, WhatsApp sharing, Copy link and an optional Request assistance action.
- Use stable, unique slugs for shareable detail URLs, with per-toolkit titles, descriptions and cover share images.
- Put search and category state in the URL. Show search once at least seven published toolkits exist and the category filter once at least two categories are represented.
- Use an honest empty state until real toolkits are published; do not create placeholder cards, tabs or publications.
- PDFs can open in a new tab for preview. Spreadsheets use the supplied cover, description and file metadata as their preview rather than introducing a spreadsheet-rendering dependency.
- Serve downloads through a same-origin file route that checks the toolkit is published and returns the current file with attachment headers. Downloads remain free and require no registration.

## 4. Phase 1 — Toolkit administration

Add **Website → Resources → Toolkits** with the existing Resources permission inheritance.

- Create, edit, search and filter toolkits.
- Manage categories and their display order.
- Upload PDF, XLS and XLSX files to `cms-media` using the existing upload validation and unique `toolkits/<slug>/<version>/` paths.
- Save drafts, preview with the same public card/detail renderer, publish, unpublish and archive.
- Mark resources as featured.
- Replace a file by creating a new version and switching the current version; never overwrite the previous file.
- Show version history, file names, types, sizes and creation dates.
- Record administrative actions through the existing audit-log pattern.
- Keep draft and archived records unavailable on public routes and in the public sitemap.

## 5. Database changes

Create three additive tables; do not change `download_items`, dashboard tables or existing CRM rows.

- **`toolkit_categories`:** name, slug, display order, active state and timestamps.
- **`toolkits`:** unique slug, title, short description, category, cover URL, intended audience, `content_status` (`draft` by default), featured flag, published/updated timestamps, current version and administrative audit fields.
- **`toolkit_versions`:** toolkit reference, version number, storage path, original file name, file type, file size, creator and created timestamp. Enforce one unique version number per toolkit and one current version per toolkit.

Access rules:

- Anonymous visitors can read only active categories, published toolkits and the current versions belonging to those published toolkits.
- Authenticated administrators can manage all toolkit records through the existing `is_admin` authorization pattern; administrator policies use `(select auth.uid())`.
- Add grants, RLS and indexes for slugs, publication/status queries, category references, current-version lookup and version-history ordering in the same migration.
- No new lead table is required. No unique email/phone constraint will be added to `leads`, because repeat enquiries can be legitimate.

## 6. Assistance, CRM and analytics

### Voluntary assistance

- Add a separate assistance dialog; never gate previews or downloads behind it.
- Collect only name, email, phone, relevant service interest and explicit consent. Do not request or store completed emergency kits, account numbers, financial records, document uploads or sensitive free-text content.
- Submit through a validated server function into the existing `leads` workflow with `lead_type: toolkit_assistance` and the existing attribution object.
- Store toolkit ID/name, `submission_source: toolkits`, campaign attribution, consent evidence, submission timestamp and service interest in `context`.
- Check normalized email/phone for possible duplicates. Flag a matching new submission for duplicate review without overwriting, merging or changing the existing lead.
- Preserve the existing conversion path; measure later conversions only through existing `crm_contacts.lead_id` and `crm_deals.lead_id` links.

### Analytics

- Use built-in page views for `/toolkits` and toolkit detail pages. Report unique visitors as **unique analytics sessions**, because the existing analytics does not identify the same person across visits.
- Register and emit non-PII `project.*` events from the successful action handlers for preview clicks, download clicks, WhatsApp share clicks, copied links and completed assistance requests.
- Event properties will be limited to toolkit slug, category and file type; no names, contact details, message contents or full URLs.
- Count generated CRM leads from `leads` and subsequent conversions from existing linked CRM records. No parallel analytics database is needed.
- Validate `.lovable/events.json` with the existing event-schema tooling.

## 7. Verification and release boundary

- Add focused tests for published-only visibility, current-version selection, file replacement history, URL filters, duplicate-safe assistance submission, attribution and event registration.
- Verify actual PDF/spreadsheet downloads, preview behavior, WhatsApp/copy actions, admin draft preview and mobile layouts in the running app.
- Recheck every existing `/dashboards` tab and deep link, desktop/mobile menus, all locale menu files, footer, human sitemap, XML sitemap and per-toolkit metadata.
- Confirm no dashboard data or existing CRM records were modified and no new dependencies were introduced.
- Implement and review in Preview only. **No production deployment until you explicitly approve it.**
- Later DataSense monthly publications will be added only when real content exists; no empty publication section is included now.
