# Session Handoff

## Current delivery — 2026-12-03

- feat-013 is complete locally: added food supply/prices, food hygiene statistics, Hakka restaurants, night-market toilets and combined accommodation/food-service registration counts. All 19 navigation destinations remain in the existing four groups. New data and component code load on selection; v15 precaches all five for offline use.
- Source acquisition: December 3, 13:48–13:50 Asia/Taipei. Counts: 346 months through October 2026; 20 annual hygiene rows through 2025; 24 Hakka restaurants; 43 toilet records; 12 districts plus one city total for October 2026. Preserve source zeros, raw fields and original acquisition metadata. Do not interpret combined registration counts as restaurant totals or attach aggregate inspection figures to stores.
- Start with powershell -ExecutionPolicy Bypass -File ./init.ps1, npm.cmd run policy11:verify, and git diff --check. Final build/tests pass (39 tests), source reproduction is exact, existing Policy 11 reproduces 22,645 unchanged records. Root/Pages focused browser and deferred/offline checks pass; existing Explorer/map-state regression and desktop/mobile visual checks pass.
- Exact refresh and browser commands, source timestamps, quality observations and interpretation boundaries: doc/FOOD_DATASET_EXPANSION.md. Fetch one selected key, then run its matching converter. Files are public/data/food-expansion/<key>.json; original bytes/catalogue/acquisition are ignored under data/raw/food-expansion/<key>/. No changes to existing food source editions or other dashboards.
- Delivery: user authorized commit and push to main on December 3. The existing push-to-main workflow runs the GitHub Pages build/deployment; deployment completion is not asserted here. Temporary verification screenshots are ignored under .playwright-cli/food-expansion. No required implementation remains.
- Real device permissions, external map-provider availability, screen readers and non-Chromium engines remain outside the checks. Directory addresses are map searches only; hours are source strings, not live status.


## Current correction — 2026-11-13

- Security audit remediation is based on main `e0a5957`. Catalogue capture bytes remain verifiable, and deployed copies are plain text. Vite and Rolldown are patched, CI uses pinned actions and deploy-only privileges, CSV downloads neutralize formula-like text, and the v14 worker replaces cached Green Store records with the minimized version.
- Reproduce with `npm.cmd ci`, `powershell -ExecutionPolicy Bypass -File ./init.ps1`, `npm.cmd run lint`, `npm.cmd run policy11:verify`, `npm.cmd audit`, and `git diff --check`. For Chromium, run the three browser scripts listed below against the matching Pages-base preview. All passed locally. Initial JavaScript still uses two requests. Live tile latency was outside the deterministic checks.

## Current correction — 2026-11-03

- Branch: `codex/food-cache-notice-fixes`, worktree `D:/Practice/audit-worktrees/food-cache-notice-fixes`, based on current main `62996406738c21ee34ee3841472eafc73848b8ac`.
- PRs #6 and #7 are already merged. This correction is a separate commit/push delivery. No new PR, merge or deployment is requested or performed.
- Verified P1 worker cleanup is fixed: v13 removes only this application's numbered legacy caches and preserves all foreign caches, including same-prefix non-versioned names. Actual-worker VM and browser sentinel-payload regressions cover the boundary.
- Distribution notices are generated before build from all seven locked installed runtime packages and copied Explorer MIT geometry attribution. `public/THIRD_PARTY_NOTICES.txt` retains full installed license texts; `public/third-party-licenses.json` records versions, filenames, byte counts and hashes. Data Notes links to the notices and both files are available in the installed offline shell.
- Hippocratic-2.1, BSD-2-Clause and MIT are recorded as installed. Providing original notices is not a legal compliance certification.

## Completed verification

- Baseline `init.ps1`; final root and Pages-path production builds; 25 tests; lint; unchanged Policy 11 snapshot reproduction; zero-vulnerability advisory audit; notice `--check`; exact public/dist notice bytes; unchanged dependencies/lock/data/analysis; diff checks.
- Both root and Pages browser runs pass the product-selection race, ten deferred dashboards, seven offline data tabs, foreign cache payload retention during actual activation, offline notice/inventory retrieval, and all 11 Explorer groups including bilingual/keyboard/focus/mobile/map-preservation behavior.
- Evidence and final branch/commit report: `D:/Practice/audit-results/closure-fixes/taipei-friendly-food-map`.

## Reproduction and boundaries

- Run `powershell -ExecutionPolicy Bypass -File ./init.ps1`, `npm.cmd run lint`, `npm.cmd run policy11:verify`, `npm.cmd audit`, `node scripts/buildThirdPartyNotices.mjs --check`, and `git diff --check`.
- Browser scripts: `verifyFoodTraceabilitySelection.mjs`, `verifyDeferredDashboards.mjs`, and `verifyCivicExplorer.mjs`. Set `PLAYWRIGHT_MODULE` to an existing installation and `CIVIC_BASE_URL` to production preview. Match preview `BASE_PATH` to its build for Pages-path verification.
- Keep source data, analytical boundaries, matching and dependency changes separate. The user is considering central documentation in portfolio; that is handled separately from this repository correction.
- Real device permissions, external tiles, other browser engines and screen readers remain outside deterministic checks. Product-detail JSON and Policy 11 snapshots still require prior online retrieval for offline use, as before.
