# Markets V2 — desktop and mobile design

## Confirmed starting point
The running Markets page contains 28 chart figures and 20 tables. The five asset classes, quarter histories, sector heatmap, derived currency cross pairs and source disclosures already exist. The accepted Macro refinements supply shared clickable tile, chart-series legend and factual change-note presentation. This phase changes Markets presentation, not the stored observations or collection workflows; Macro and Funds are not redesigned.

## Desktop
A compact **India Markets** header sits above the existing Macro / Markets / Funds navigation. Five clickable tiles show Equity (Nifty 50), Debt (10-year G-Sec par yield), Commodity (Agriculture index), Currency (USD/INR) and Real Estate (All-India HPI). Each names the actual indicator, value, unit, observation period, frequency and change comparison. Five columns appear only where readable within the site's existing maximum width.

Below the tiles, **Market Comparison** and **Market Developments** open focused explorers. Selecting an asset replaces the overview with a persistent left navigation rail and one analytical workspace. Only the selected view renders; a metric selector replaces vertically repeated charts. Chart inspection supports pointer, touch and keyboard, with an expanded chart option and distinct labelled colours/line patterns.

## Mobile
Use concise full-width tiles on narrow phones, with two columns only where labels remain readable. Selecting a tile opens a full-width workspace with **Back to overview**, an asset switcher and wrapping analytical navigation. Metric selectors and chart inspection have touch-sized controls. Evidence opens on demand as dated cards; wide tables remain locally scrollable, never widening the page. Deep links, reload and browser Back retain the selected asset/view.

## Analytical views and preservation map
| Asset | Views | Existing content retained |
| --- | --- | --- |
| Equity | Overview · Indices · Institutional Flows · Derivatives · Sector Rotation · Context · Data & Sources | Three cash-index charts; FII/FPI and DII daily cash observations sampled weekly; same-expiry Nifty futures; four volume series and four open-interest series; eight sector indices, common-base history and heatmap; cash/flows/F&O tables and source records |
| Debt | Overview · Yield Structure · Interest Rates · OIS Swaps · Context · Data & Sources | Selected T-bill maturities and 10-year G-Sec par yield; call-rate history; short/long comparisons; three OIS tenors; rates/OIS tables and source records |
| Commodity | Overview · Agriculture · Energy · Metals · Context · Data & Sources | Agriculture, energy and metals/minerals indices; weekly Brent; monthly crude composite, gold and silver; family-specific tables and complete commodity source records |
| Currency | Overview · INR Pairs · Cross Pairs · Comparison · Context · Data & Sources | All five INR quote histories; six derived cross pairs; matched-date common-base comparison; quote tables; derived and original ECB source records |
| Real Estate | Overview · Housing Prices · Financing · Context · Data & Sources | Quarterly HPI level and YoY growth; monthly commercial-real-estate credit growth; both history tables and source records |

The current crude-composite observations remain accessible even though the old Energy view does not give them a separate chart. Existing open-interest histories gain selectable charts without changing their values. All 28 existing chart subjects remain accessible; all 20 table functions remain accessible, even when presented through consolidated selectors or disclosures rather than 20 simultaneously rendered tables.

## Asset-specific visuals
- Equity: benchmark selector and matched-date common-base comparison; diverging institutional-flow bars with a shared zero baseline; separate futures/options, volume/open-interest selectors; interactive sector heatmap with a common reference period. Sector performance is not described as capital flow.
- Debt: discrete labelled maturity points with unavailable intermediate tenors disclosed, never a fitted curve. Call, T-bill, G-Sec and OIS definitions remain distinct.
- Commodity: separate agriculture/energy/metals workspaces. Group indices, spot references and monthly averages retain separate units and frequencies; no invented futures or weather data.
- Currency: compact flag/name/quote/movement/date matrix with individual historical charts. INR per foreign currency and JPY per 100 yen stay explicit. Cross pairs remain labelled SERNET calculations from same-date ECB observations.
- Real Estate: separate physical housing-price indicators and financing growth, without showing proposed but unavailable REIT, city or inventory datasets.

## Comparison and contextual intelligence
Market Comparison offers compatible groups with common observation dates and a selectable displayed period: equity price indices and INR reference quotes are separate comparison modes. Label common-base transformations and price-index versus total-return distinctions. Mixed-frequency asset snapshots remain individual references, not an investment-performance ranking; yield changes stay in basis points and net flows in absolute rupees.

Market Developments provides concise dated changes across the five asset classes, with factual interpretation and methodology caveats. Context links connect Debt to Macro Monetary Policy, Commodity to Inflation, Currency to External Position and Real Estate to Growth/Monetary Policy. Funds links explicitly distinguish industry flows from exchange institutional cash activity. Relevant existing published Insights are linked only after verification.

## Boundaries
Keep the existing SERNET identity; do not add DataSense branding merely because it appears in the review. Preserve source URLs, institution, dates, verification evidence, methods, contract identity/expiry and units. No dummy values, interpolation, live badges, buy/sell signals, forecasts, scoring, additional data redistribution or downloads. Missing coverage remains pending. No automatic collection, article archiving or publication in this redesign phase.

## Acceptance checks after approval
- Preservation checklist covering every current indicator, the 28 chart subjects, the 20 table functions, derived/original currency sources and pending disclosures.
- Tests for matched-date comparison, comparison eligibility, view validation and data-preservation mappings.
- Preview checks at 320, 390, 768, 905, 1280 and 1920 pixels, dark/light themes, keyboard/touch chart inspection, deep links, reload and browser history; no page-level overflow.
- Desktop/mobile preview captures, clean lint/build and unchanged Macro/Funds opening checks before requesting publication separately.

## Approval
Approve this desktop/mobile design before implementation, as requested in the supplied instructions.
