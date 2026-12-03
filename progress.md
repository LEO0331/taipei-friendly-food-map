# Session Progress Log

## Food statistics and destination expansion — 2026-12-03

- Completed feat-013: three statistical views (food supply/prices, food hygiene inspection work, combined accommodation/food-service registrations) and two directories (Hakka restaurants, night-market toilets), using the existing four navigation groups and a lazy shared component. No new dependencies or existing-dataset refresh.
- Downloaded official editions on December 3, 13:48–13:50 Taipei time; matching fetch then convert commands executed per dataset. Imported 346 months (1998-01–2026-10), 20 years (2006–2025), 24 Hakka entries, 43 toilet entries, and 12 districts plus city total for October 2026. Original bytes/catalogues remain under ignored data/raw/food-expansion; published bundles retain raw cells, hashes, source/update/acquisition/coverage provenance. The live food-supply catalogue now records November 16 and October coverage, correcting the earlier cached search result.
- All five published bundles reproduce byte for byte from retained raw bytes and metadata. Malformed/missing/duplicate/invalid-period/inconsistent counts are zero; 32 food commodity-period pairs with zero volume+price are retained with explicit interpretation notes. Business dates are catalogue-derived, totals separate, and accommodation remains in the label. No inferred coordinates, live opening status or store-level safety conclusions. CSV exports retain source fields and reporting-period/provenance context and neutralize formulas.
- Verification: baseline init.ps1 build/28 tests; final root and Pages builds, 39 tests, Policy 11 unchanged 22,645-record reproduction and diff check. Nine focused Chromium scenario groups pass at root and Pages, including five datasets/both languages, filters, pagination, CSV, 390/320px widths, 503 retry, stale requests and actual offline install/reload. Existing Explorer regression passes all 19 destinations; deferred/offline checks preserve foreign caches and reach all five unvisited new views. Four desktop/mobile screenshots visually inspected. Initial map JavaScript remains two requests.
- Verification initially needed an elevated local preview because sandbox loopback was unreachable; restarted preview resolved the infrastructure timeout. Catalogue URL query ordering and React HTML-escaped ampersands in a test were corrected. Bounded review added hygiene subset bounds and explicit local-file acquisition provenance.
- Details, source dates and exact restart/refresh/browser commands: doc/FOOD_DATASET_EXPANSION.md. User subsequently authorized commit and push to main; the existing Pages workflow is triggered by that push, with deployment completion unverified here. Existing Policy 11 evidence and old generated datasets remain unchanged. Limits: real device permissions, other engines/screen readers and external map-provider availability are not certified.


## Security audit remediation — 2026-11-13

- Updated main from `e0a5957`. Policy 11 catalogue captures are served as plain text with original bytes and hashes. The build rejects disallowed file types in published Policy 11 data. The new snapshot reproduces 22,645 records.
- Updated the build toolchain to Vite 8.3.8 and Rolldown 1.2.19. Pinned workflow actions to verified commit SHAs, disabled checkout credential persistence, and limited Pages write and OIDC permissions to the deploy job.
- Applied shared formula neutralization to four lazy CSV exports. Removed unused contact names and raw fields from 1,640 published Green Store rows. Remaining fields are identical, and the directory JSON shrank by 643,544 bytes. The v14 worker drops prior app caches on activation and reads only its own cache.
- Pages-path `init.ps1` (build and 28 tests), lint, Policy 11 reproduction, `npm audit` (zero), notice verification, and `git diff --check` passed. Chromium verified two initial JavaScript requests, ten deferred dashboards, seven offline tabs, cache isolation, the product selection regression, and eleven Explorer scenarios. Initial JavaScript gzip grew from 130,345 to 130,393 bytes. Browser checks used controlled tile requests.

## Worker cache isolation and runtime distribution notices — 2026-11-03

- Baseline: current main `62996406738c21ee34ee3841472eafc73848b8ac` includes merged PRs #6 and #7. Original checkout remains clean on its existing local main; corrections use isolated `codex/food-cache-notice-fixes`.
- Verified P1: the actual v12 worker's activation handler deleted crash/safety/portfolio/unrelated caches in a VM reproduction. Worker v13 now deletes only this application's matching numbered legacy cache names. The regression runs the actual worker; a production browser also seeds foreign sentinel payloads and confirms they survive activation while own v11/v12 caches are removed.
- Corrected P2 distribution-notice gap: prebuild generates `THIRD_PARTY_NOTICES.txt` and `third-party-licenses.json` from all seven locked installed runtime packages. Original license text bytes, package versions, declared identifiers, filenames and hashes are retained, including both Hippocratic-2.1 packages, Leaflet BSD-2-Clause and MIT packages; copied Explorer geometry retains its complete LeoChen MIT notice. Data Notes has a bilingual link and both notice files are in the worker shell cache. This supplies notices without certifying legal compliance.
- Actual completed checks: baseline init; final root and Pages-path builds; 25 tests (23 existing plus actual worker cleanup and exact license/inventory coverage); lint; Policy 11 immutable 22,645-record reproduction; `npm audit` (zero vulnerabilities); notice generation `--check`; emitted/public notice byte comparison; dependency equality and lock/source-data integrity; diff checks. Existing product-selection regression, all ten deferred modules, seven offline tabs and all 11 Explorer browser groups pass at root and Pages paths. Actual browser activation preserves foreign payloads; notices and seven-package inventory are fetchable offline after reload.
- The generator initially rejected markercluster's `MIT-LICENCE.txt` filename; license discovery now includes that installed file and final checks pass. No missing notice is silently skipped.
- Scope: no new dependency, lockfile, raw/generated data, matching, analytical, geometry or product-detail implementation change. Current request authorizes commit and push only; no new PR, merge or deployment. External evidence: `D:/Practice/audit-results/closure-fixes/taipei-friendly-food-map`.
- Limits retained: real OS permission prompts, external tile-provider availability, non-Chromium engines and screen readers are not certified. Existing on-demand evidence/product data offline limits remain unchanged.

## Release documentation and bundle follow-up — 2026-11-03

- Refreshed main `ef9372583a804abcc87e10b090550d38213d2fb5` confirms PR #6 merged; PR #5 is also in main history. Original checkout remains clean on its original local main. This delivery uses isolated `codex/food-release-followup`.
- Corrected both README workflow references to the actual review and deployment workflows. Replaced stale current handoff instructions with this delivery and the merged prior state.
- Deferred ten secondary dashboard modules through React lazy loading and one localized Suspense fallback; the initial map, controls and existing module implementations remain unchanged. No dependencies or data changed.
- Root-path production initial JS, including the shared React preload: **527,189 → 437,082 bytes**, down **90,107 bytes / 17.09%**. Consistent Node gzip measurement: **150,889 → 130,189 bytes**. Main chunk is 429,014 bytes; all emitted chunks are below 500kB and the previous Vite warning is gone. Pages-path assets vary slightly with their longer URLs and also remain below 500kB.
- Service-worker v12 precaches the build's emitted JavaScript/CSS so code splitting preserves offline access to previously cached tabs. Cache matching ignores server Vary headers only for exact own-origin immutable build assets; a production-preview CORS Vary mismatch was reproduced and corrected. Installation still downloads the shell code; these numbers measure initial page JS dependencies/execution, not total offline-install traffic.
- Actual verification: baseline init and final build; lint; 23 tests; Policy 11 immutable 22,645-record reproduction; npm audit (zero vulnerabilities); diff checks. Production browser checks pass at both `/` and `/taipei-friendly-food-map/`: prior product-selection race regression, all 11 existing Explorer groups, all ten deferred dashboards, no module JS in initial map requests, actual worker installation and offline reload followed by seven unvisited tabs whose records were already precached. Preview must use the same BASE_PATH as its build; the initial Pages runner mismatch was a verification setup failure, resolved before final checks.
- Remaining limits: real geolocation permissions, external tiles, non-Chromium browsers and screen readers remain outside deterministic checks. Uncached product-detail JSON and Policy 11 snapshots still need a prior online fetch, as before. Agricultural/supermarket record precache expansion and unused traditional-market summary cleanup are outside this delivery.
- Delivered [Draft PR #7](https://github.com/LEO0331/taipei-friendly-food-map/pull/7), open, draft and unmerged; no deployment. External evidence: `D:/Practice/audit-results/publish-followup/taipei-friendly-food-map`.

## Seven-repository audit correction — 2026-11-02

- Verified P2 defect on main `65f84ee32a6503b989c038746269daa67b436a76`: selecting product A then B while A's detail response is delayed lets A replace B's visible detail. Reproduced using the first two published products and controlled response ordering.
- Added effect cleanup in `FoodTraceabilityModule.tsx` so a superseded request cannot update detail state. Added `scripts/verifyFoodTraceabilitySelection.mjs` as a production-browser regression; no data, analytical, matching, dependency or navigation changes.
- Verification: locked `npm ci`; `init.ps1` production build and 23 tests; `npm run lint`; `npm run policy11:verify` (same 22,645 records); `npm audit` (zero vulnerabilities); `git diff --check`; new response-order regression and existing 11 Civic Explorer browser groups all pass. Browser checks cover Chinese/English navigation, 320/390px layouts, keyboard/focus, location success/denial and map preservation.
- To rerun the regression, start `npm run preview -- --host 127.0.0.1 --port 4173` after building, set `PLAYWRIGHT_MODULE` to an existing Playwright installation when necessary, then run `node scripts/verifyFoodTraceabilitySelection.mjs`. `CIVIC_BASE_URL` can select a different preview origin. No new dependency is required.
- Deferred P3: existing main bundle exceeds 500kB; README names a historical `ci.yml` rather than current deployment/review workflows; startup still requests the absent optional traditional-market summary. Offline PWA, real device permissions, external tiles and non-Chromium browsers remain outside deterministic checks.
- Delivery: isolated `codex/audit-food-detail-selection` branch from refreshed origin/main; one Draft PR targeting main. No merge or deployment.

## Current State

**Last Updated:** 2026-12-03
**Active Feature:** feat-013 — food dataset expansion (completed; commit/push delivery; see doc/FOOD_DATASET_EXPANSION.md)

## What's Done

- Created the project agent harness, feature tracker, lifecycle handoff, and Windows verification entry point.
- Added the Agricultural Product Inspections module and reproducible source-data pipeline.
- Added `doc/CONSULTANT_DASHBOARD_REVIEW.md`, a customer-oriented review with data insights, release risks, and a 90-day roadmap.
- Replaced the all-page tab strip with responsive grouped navigation and removed the unfinished Traditional Markets destination.
- Fixed the stale PWA app-shell behavior that could leave GitHub Pages visitors on a blank screen after deployment.
- Split the project documentation into English (`README.md`) and Traditional Chinese (`README-zh.md`) versions with reciprocal language links.
- Removed the customer-visible map attribution/API-key-style badge from the primary and commercial-district dashboard maps.
- Audited Chinese-mode UI copy across all dashboard modules and corrected shared Wi-Fi labels, filter accessibility copy, and Chinese commercial-district field descriptions.
- Localized the shared language-toggle label, store-card map action, and directory load-more action through the translation table.
- Localized temporary-vendor map/directory/export copy and organic-farm pagination, export headers, area labels, and quality metrics for Chinese mode.
- Audited project-wide filtering paths; added organic-farm filter-change pagination reset so narrowed results cannot leave the directory on an empty stale page.
- Synchronized the commercial-district distribution map with the directory's active filters; district bubbles now aggregate only matching records.
- Fixed organic-farm data-quality labels for all generated summary keys and hardened the activity chart data normalization to prevent crashes when opening 農場活動.
- Removed the problematic 農場活動 subtab from the organic-farm module; the activity source fields remain in the data but are no longer exposed through the unstable view.
- Fixed supermarket mojibake by decoding the official raw CSV as Big5 and regenerated `public/data/supermarkets/records.json` and `summary.json`; output now contains 37 readable records across 11 districts.

## In Progress

- [ ] Add focused tests for agricultural-inspection parsing and weighted aggregation.
  - Cover Big5 decoding, percentage normalization, and qualified ÷ inspected aggregation.
  - Blockers: none.

## Next

1. Add the focused agricultural-inspection conversion/aggregation tests.
2. Run `powershell -ExecutionPolicy Bypass -File .\init.ps1`, record evidence, and update this file.

## Risks

- Public source files may change field names or encodings. The converter deliberately validates expected headers and supported encodings.

## Decisions

- **Separate map and statistical experiences:** City-level inspection statistics remain a dashboard because their source has no reliable location information.
- **Generated data stays reproducible:** `public/data/` is updated by its matching fetch/conversion scripts rather than hand-edited.

## Evidence

- `npm.cmd run build` — passed on 2026-08-18.
- `npm.cmd test` — 8 tests passed on 2026-08-18.
- Map attribution removal — `npm.cmd run build`, `npm.cmd test` (8 passing), and `git diff --check` passed on 2026-08-31.
- Chinese-localization audit — `npm.cmd run build`, `npm.cmd test` (8 passing), and `git diff --check` passed on 2026-08-31.
- Remaining boundary: source-only values and legacy module-local export/popup strings require bilingual data fields or a focused follow-up refactor.
- `npm.cmd run lint` (TypeScript) and `git diff --check` passed after the remaining audit fixes; the final elevated build/test retry was unavailable because the desktop usage limit was reached.
- Filtering audit: all module filters include their state in memo dependencies; map/directory filters use the same filtered record set, and filter changes reset pagination where pagination exists.
- Commercial-district map sync — TypeScript lint and `git diff --check` passed on 2026-08-31.
- Organic-farm quality/activity fix — TypeScript lint and `git diff --check` passed on 2026-08-31.
- Organic-farm activity tab removal — TypeScript lint and `git diff --check` passed on 2026-08-31.
- Supermarket encoding fix — replacement-character scan found none; TypeScript lint and `git diff --check` passed on 2026-08-31.
- README language split — `npm.cmd run build`, `npm.cmd test` (8 passing), and `git diff --check` passed on 2026-08-19.
- Responsive navigation — visual QA passed at 390 px and 1440 px on 2026-08-18.
- PWA cache fix — `npm.cmd run build` and `npm.cmd test` passed after the v10 service-worker change on 2026-08-18.
- Agricultural inspection conversion — 28 records, ROC 108–114; zero reported malformed numeric, row-consistency, and pass-rate discrepancies.

## Notes for Next Session

Run `powershell -ExecutionPolicy Bypass -File .\init.ps1`, `npm.cmd run policy11:verify`, and `git diff --check`. Feature feat-013 is complete locally; review the diff and `doc/FOOD_DATASET_EXPANSION.md` before any requested delivery. Do not refresh source editions automatically.

## Policy 11 — 2026-10-24

- Implemented the user-requested evidence-supported MVP on `codex/food-hygiene-evidence-policy-11` in `.worktrees/policy-11`; feat-003 is deferred for this priority.
- Acquired five official CSVs and three catalogue HTML response bodies; sealed original byte hashes, dates, resource inventories and three unchanged historical project JSON editions separately.
- Reproducible content-addressed snapshot: 22,645 rows (673 published failed sample rows / 672 distinct documentary keys; 1,686 passing grading rows; 20,286 registrations). Failed sampling dates: 2022-01-04 through 2024-11-20. 600 candidate event groups are not verified unique events; batch and unique sample counts remain unknown.
- Added deterministic Mode A tiers, 5/10/all capacities, two strategies, six sensitivity scenarios and provenance-rich safe CSV/JSON. Mode B reports 35 unvalidated candidates and zero admitted associations; Mode C remains unavailable.
- Added a lazy bilingual responsive dashboard within existing Food & Products navigation; existing modules/data contracts preserved. PWA cache moved to v11 without precaching policy evidence.
- Verification: baseline init build + 8 tests passed; final source reproduction, lint, production build, 20 tests and diff check passed. Tamper tests reject altered original bytes and snapshot output. All 15 evidence file Git blobs preserve exact source bytes. Production browser exercised both languages, capacities, pagination reset, CSV download and identity gates; desktop 1440px/mobile 390px screenshots retained.
- Findings, source limitations, export format and verification are in `doc/POLICY_11_SOURCE_AUDIT.md` and `doc/POLICY_11_VERIFICATION.md`.
- Remaining evidence limits: no comparable inspection denominator; missing historical original CSVs/timestamps; no independent establishment validation. Approximately 17 MB snapshot loads only on demand; all-capacity CSV approximately 31 MB. Existing app bundle >500 kB warning remains.
- Delivery: exactly one review PR to main; do not automatically merge. Portfolio Case Study 011 must wait for actual merged source evidence.
- Policy 11 delivered as review PR #4: https://github.com/LEO0331/taipei-friendly-food-map/pull/4; base main, specified branch, no automatic merge. GitHub verification workflow started.

## Civic Explorer — 31 October 2026

- Isolated `codex/civic-explorer` worktree based on current main `ebed796`, including merged Policy 11.
- Shared typed catalogue retains four groups, all 14 tabs/defaults/labels; optional native dialog launcher owns open state and lazy-loads the separate four-group adapter and MIT-attributed generic HexHub.
- Baseline: init.ps1 build + 20 tests, TypeScript and Policy 11 integrity passed. Final: lint/build, 23 unit tests, Policy 11 immutable 22,645-record reproduction, 11 production-browser assertion groups, source-boundary check, Pages subpath smoke, zero-vulnerability audit and diff check passed.
- Filters/layers/district/keyword/service tags/user-location success and denial survive; map/marker nodes, selected-store popup and settled viewport remain unchanged with zero removed markers. First open only fetches optional JS/CSS; reopening has zero requests and no geolocation call.
- 316 original translation values, all datasets/converters/matching rules/module implementations/privacy/export/PWA/dependencies remain unchanged. No reference repo modifications.
- 1440px/390px/320px, both locales, native keyboard/focus containment/return, list fallback and reduced motion verified. Independent review fixes category announcement timing and narrow English header overflow; no remaining actionable findings.
- Main JS +3,208 B (+1,303 B gzip); main CSS +1,441 B (+367 B gzip). Optional JS+CSS 6,822 B / 2,518 B gzip. Existing >500kB main-bundle warning remains.
- Detailed architecture/mapping, screenshots, raw evidence, reproducible commands, limits and readiness: `doc/civic-explorer/README.md`. Deliver one Draft PR; do not merge automatically. Deferred feat-003 tests remain outside this scope.

- Draft PR created: https://github.com/LEO0331/taipei-friendly-food-map/pull/5 — open, draft, unmerged; branch `codex/civic-explorer` targets `main`.
