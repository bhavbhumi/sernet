# Markets V2 — preservation checklist

## Data and boundaries
- The Markets data reader, numerical calculations, source access and database schema are unchanged. No data writes or collection jobs were added.
- The live verified-history query returned 50 stored indicators. All remain accessible: asset evidence panels cover market indicators; Currency includes original weekly and monthly ECB observations, alongside separately labelled derived INR quotes and cross pairs.
- Macro and Funds components are unchanged. Their existing navigation remains available. No articles were archived, no DataSense branding added and no publication requested.

## Existing chart subjects: 28 retained
| Original group | Chart subjects | New access |
| --- | --- | --- |
| Equity: 10 | Nifty 50, SENSEX, Nifty 500; FII/FPI–DII flows; Nifty December futures; four index/stock futures/options volume charts; rebased eight-sector history | Indices selectors; Institutional Flows zero-baseline chart and diverging bars; Derivatives selectors; Sector Rotation heatmap and common-base chart |
| Debt: 3 | Selected yield structure; short/long rates; three-tenor MIBOR-OIS history | Yield Structure discrete points; Interest Rates; OIS Swaps |
| Commodity: 6 | Agriculture index, energy index, Brent, metals/minerals index, gold, silver | Agriculture, Energy and Metals selectors; monthly crude-composite history also accessible |
| Currency: 6 | Five INR references; common-base currency comparison | INR Pairs matrix and selectors; Comparison; all six cross-pair histories additionally selectable |
| Real Estate: 3 | HPI level, HPI YoY, commercial-real-estate credit YoY | Housing Prices selectors; Financing |

## Existing evidence tables: 20 functions retained
| Original group | Evidence retained | New access |
| --- | --- | --- |
| Equity: 5 | Cash closes, institutional flows, F&O volume, F&O OI, complete source observations | Four expandable history tables and complete Data & sources |
| Debt: 3 | Rates, OIS, complete source observations | Two expandable history tables and complete Data & sources |
| Commodity: 5 | Agriculture, energy, Brent, metals references, complete source observations | Four original history tables, additional crude-composite table and complete Data & sources |
| Currency: 4 | INR histories, cross-pair snapshot table, derived quote evidence, original weekly ECB evidence | History disclosure, Cross Pairs, Derived weekly quotes & sources, Original weekly ECB observations; additional original monthly ECB evidence |
| Real Estate: 3 | HPI level/YoY, CRE-credit YoY, complete source observations | Two expandable history tables and complete Data & sources |

Tables may be consolidated or disclosed on demand; mobile history cards preserve the same observations. Observation dates, released units, publication dates, verification dates, institutional source URLs and methodological notes remain visible in evidence panels. No missing values are zero-filled.

## Methodological safeguards
- Comparisons admit only compatible equity price-index or INR-reference groups, require at least two common dates and rebase at the first common date after any selected period filter.
- Yield changes remain in basis points; institutional flows remain absolute rupee amounts. No mixed-asset investment-performance ranking is offered.
- Sector heatmaps use shared observed dates; colours show past index changes, not capital-flow evidence or trading signals.
- Selected yield maturities are discrete points, not an interpolated or fitted curve.
- Weekly sampled daily observations, monthly averages and quarterly releases remain distinct. Futures contract/expiry and volume-versus-OI units are disclosed.
- Contextual Insights links use verified published collections: RBI Monetary Policy & MPC Minutes, India Inflation Monitor, India Trade & External Balance and India Growth Monitor.

## Verification results
- All 30 analytical views exercised through normal navigation, six screen sizes (320, 390, 768, 905, 1280, 1920px), browser history, chart keyboard inspection/expansion, dark/light theme and mobile asset switching passed with no page errors or page-level overflow.
- Separate final mobile check passed for derived/original weekly/monthly ECB sources, discrete yield labels and verified contextual Insights link.
- 37 dashboard tests passed; changed-file lint, whitespace checks and latest platform build passed.
- Desktop/mobile captures are retained under `/tmp/browser/markets-v2/` and `/tmp/browser/markets-evidence/` during this session. Review the actual page in preview; publication remains separate.
