# Food dataset expansion — 2026-12-03

Five previously unused candidate sources are available through the existing four navigation groups. Food supply, food hygiene statistics and registration counts are statistical views under Food & Products. Hakka restaurants and night-market toilets are directories under Stores & Facilities. The new component and its JSON are requested only when selected; the v15 worker precaches the new bundles and compiled assets for offline navigation.

## Acquired editions

All five original CSVs and their catalogue pages were retrieved directly from official sources on **2026-12-03, 13:48–13:50 Asia/Taipei**. Each published JSON retains the exact input SHA-256, acquisition time, source URL, download URL, source update type and source field values. Original response bytes and acquisition metadata are kept under ignored `data/raw/food-expansion/<key>/`.

| Key | Imported records / coverage | Official update (Taipei time) |
| --- | --- | --- |
| `food-supply` | 346 months, January 1998–October 2026 | Catalogue: 2026-11-16 10:44:42 |
| `food-hygiene-statistics` | 20 years, 2006–2025 | Catalogue: 2026-02-26 10:58:15 |
| `hakka-restaurants` | 24 directory entries; no observation-period field | Resource: 2025-12-12 11:43:18 |
| `night-market-toilets` | 43 directory entries; no observation-period field | Resource: 2026-11-03 14:44:23 |
| `food-business-counts` | 12 districts plus one city total; October 2026 according to the catalogue | Resource: 2026-11-25 16:36:12 |

Official dataset links are in both READMEs and every module's source footer. Direct acquisition found food supply's catalogue had advanced to October coverage with a November 16 update; the September coverage in the earlier web-search copy was stale. The imported catalogue and CSV now agree. The converter still detects and displays coverage mismatches on future refreshes.

No malformed numeric cells, missing cells, duplicate identities, invalid periods or inconsistent totals/rates were found in these editions. Food supply contains **32 commodity-period pairs with both zero volume and zero price**. These source zeros remain intact, with an explicit note that they do not mean free products or availability. The night-market CSV contains quoted multiline cells: 43 parsed records, not a count of physical text lines. District filters use explicit district tokens even when source city names vary or contain typos; raw addresses remain unchanged. One toilet address omits its district, remains available in all/search results, and is not assigned a district from its street name.

## Interpretation boundaries

- Food supply's measures are citywide transaction volumes and average prices, not store or menu prices. Prices and percentages are never summed as KPIs. Charts preserve missing-value and missing-period gaps.
- Food hygiene statistics describe the authority's checks and laboratory tests. They do not estimate current citywide food risk or join establishments to failed-sample records. Subtotals, subset bounds and reported rates are checked. Reason categories are not assumed mutually exclusive or historically comparable.
- Commercial counts combine **accommodation and food services**. They are not restaurant counts or currently operating outlets. The total remains separate from district comparisons; dates come from catalogue metadata because the CSV has no period column. This is a single snapshot, not a history.
- Directories have no official coordinates. External map links search the supplied address. Hours and rest days remain source strings, including overnight hours; the page does not infer current opening status or accessibility guarantees.
- These exact source IDs were absent from the other local dashboard inventories. Night-market toilets share a use case with the bin dashboard's general toilet directories, but this source was not used there. Business changes, municipal markets, food-waste collection, senior meal sites and CPI were excluded as overlaps.

## Refresh and reproduce

For **one key at a time**, run its matching fetch then conversion command. For example:

```powershell
npm.cmd run data:fetch:food-supply
npm.cmd run data:convert:food-supply
```

Repeat using `food-hygiene-statistics`, `hakka-restaurants`, `night-market-toilets`, or `food-business-counts`. Conversion verifies the retained bytes against acquisition hashes and requires the expected source schema. Re-running conversion with the same retained CSV and metadata produces identical JSON; all five were checked byte for byte during this session. Fetching again intentionally acquires the current edition. Raw CSVs remain unchanged by conversion.

Local acquisition accepts `-- --local <path>` and is labeled `local-file` in published provenance, the UI and CSV exports. It does not claim to have verified the online source edition; unavailable source update times remain null. Original local filesystem paths are not published.

## Verification and restart commands

```powershell
powershell -ExecutionPolicy Bypass -File .\init.ps1
npm.cmd run policy11:verify
git diff --check
```

Baseline build and 28 tests passed. Final root and GitHub Pages builds and all **39 tests** passed. Policy 11's existing 22,645-record snapshot reproduces unchanged. The new tests cover CSV framing/schema, UTF-8/Big5, ROC dates, numeric missing/zero/malformed values, provenance, source identity, hygiene integrity, aggregate separation and the published bundles.

Browser verification reuses an existing Playwright installation without adding dependencies. Build and preview must use the same `BASE_PATH`. For the root build, leave `BASE_PATH` unset; for Pages:

```powershell
$env:BASE_PATH='/taipei-friendly-food-map/'
npm.cmd run build
npm.cmd run preview -- --host 127.0.0.1 --port 4174 --strictPort
```

In another shell, set `PLAYWRIGHT_MODULE` to an existing Playwright entry point if it is not otherwise resolvable:

```powershell
$env:PLAYWRIGHT_MODULE='D:/Practice/taipei-bin-map/node_modules/playwright/index.js'
$env:CIVIC_BASE_URL='http://127.0.0.1:4174/taipei-friendly-food-map/'
node scripts/verifyFoodDatasetExpansion.mjs
node scripts/verifyDeferredDashboards.mjs
$env:CIVIC_OUTPUT_DIR='D:/Practice/taipei-friendly-food-map/.playwright-cli/food-expansion/explorer'
node scripts/verifyCivicExplorer.mjs
```

The focused nine scenario groups and deferred/offline checks passed at root and Pages paths. They cover all five datasets in Chinese/English, filters, pagination, CSV provenance/formula neutralization, 390/320px layouts, 503/retry, stale-response protection, initial lazy loading, actual worker installation and all five previously unvisited views offline. The existing Explorer scenarios passed at root with all 19 destinations, keyboard behavior, map/filter preservation and location stubs. Initial map JavaScript remains two requests. Desktop food supply/business counts and mobile Hakka/toilet screenshots were visually inspected; table overflow remains inside scrollable table regions.

No new dependencies, changes to other dashboard repositories, refresh of existing food datasets or changes to sealed Policy 11 evidence were performed. The user subsequently authorized commit and push to main. That push triggers the existing GitHub Pages workflow; deployment completion must be checked separately. Real device permissions, screen readers, other browser engines and external map-provider availability remain outside these deterministic checks.
