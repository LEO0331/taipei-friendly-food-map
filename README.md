# Taipei Friendly Food Map

[繁體中文](README-zh.md)

A mobile-first web app for exploring Taipei friendly stores, water-refill locations, restaurant-business registrations, food-traceability products, commercial-district introductions, green stores, food-hygiene grading records, inspection records, organic farms, and temporary vendor markets. It uses Vite, React, TypeScript, Leaflet, OpenStreetMap tiles, and static JSON served from `public/data`.

## Purpose

Find nearby stores and food-related places using tags such as language support, vegetarian-friendly, Muslim-friendly, accessibility, Wi-Fi, charging, payment, bathroom, parent-child, bicycle-friendly, and period-friendly. The interface defaults to Traditional Chinese and includes an English toggle.

## Data sources

- [Friendly stores list](https://data.taipei/dataset/detail?id=d807396c-e41f-4005-be42-0160280783a1) (Traditional Chinese and English resources)
- [Registered restaurant-business list](https://data.taipei/dataset/detail?id=178abc4e-fe32-4fc9-af3a-7baf1c15082c)
- [Water-refill stores](https://data.taipei/dataset/detail?id=3e5d3f27-90f1-45e7-8c04-73ac593922a4)
- [Taipei Food Traceability Platform](https://data.taipei/dataset/detail?id=40900e11-3002-4c9b-9e23-aa3b72e3d46e)
- [Taipei commercial district introductions](https://data.taipei/dataset/detail?id=52da1174-0d77-434b-88c3-e77b008e8624)
- [Taipei Green Store Directory](https://data.taipei/dataset/detail?id=1756cb64-0066-444a-a323-9f3b5a961045)
- [Food Business Hygiene Grading Records](https://data.taipei/dataset/detail?id=59579c19-a561-4564-8c0f-545bfb32c0f6)
- [Failed Food Inspection Records](https://data.taipei/dataset/detail?id=09a917a0-0fb5-47e7-957c-5f1268fba517)
- [Taipei Organic Farms](https://data.taipei/dataset/detail?id=32aea2da-14a7-47b6-a687-57e29c1ad4a7)
- [Taipei Temporary Vendor Markets](https://data.taipei/dataset/detail?id=c013d9ec-a550-46bd-ac60-45f085930706)
- [Monthly food supply and prices](https://data.taipei/dataset/detail?id=925ba4ba-9e3c-4ae9-98fc-95ddfe14ea90)
- [Food hygiene inspection statistics](https://data.taipei/dataset/detail?id=c3ae074c-f65f-4f69-bf65-2c00a674e870)
- [Hakka restaurant directory](https://data.taipei/dataset/detail?id=d01eb1c0-2097-42d0-ad16-7a164707c28f)
- [Night-market friendly toilets](https://data.taipei/dataset/detail?id=7cef6d4e-f69f-47e7-a966-c8b9ccd7685b)
- [Business registration counts by sector and district](https://data.taipei/dataset/detail?id=d32fe131-6965-47e3-9433-7352a2ff2681)

The frontend does not call Taipei Open Data directly. Local scripts download and convert raw CSV files; the app reads generated static JSON from `public/data`.

## Dataset scope

- Friendly-store records describe stores listed by Taipei's friendly-store dataset, including service-tag counts.
- Restaurant-business registration does not guarantee a business is currently operating as a restaurant.
- Water-refill availability, opening hours, and operating status must be confirmed on site.
- Food-traceability data is an address-free product lookup. Its source fields do not support food-safety, allergy, nutrition, diet, availability, or recommendation claims.
- Commercial-district data is district-level context, not an individual-store list, real-time feed, ranking, food-safety source, or exact-boundary dataset. The source has no official coordinates or boundaries, so the app uses district bubbles and external map searches.
- Green-store addresses have no confirmed official coordinates; the app shows district summaries and external map searches rather than exact markers.
- Hygiene-grading data is an assessment-record module, not the restaurant-business registry. Addresses are for external map lookup only.
- Failed-inspection records are historical records for particular inspections, samples, and batches; they are not a business blacklist or current-safety score.
- Organic-farm contact addresses may not be public entrances. Temporary-vendor-market schedules are source-recorded, not real-time status.
- Food supply shows citywide transaction volumes and average prices, not store prices. Missing observations stay distinct from reported zeros; zero volume and price do not mean free food.
- Food hygiene inspection statistics describe inspection work and noncompliance among inspected cases, not the risk of all food or individual businesses. Historical categories and inspection methods may change.
- Business registration statistics combine **accommodation and food services**. They are not restaurant counts or a list of operating venues. The city total is separate from district rows.
- Hakka restaurants and night-market toilets are address-based directories without official coordinates. Map links search the source address. Opening hours, overnight schedules, rest days and actual operation need confirmation; no live open/closed status is inferred.

Always verify actual operation, service availability, and facilities with the store, on site, or through official notices.

## Data workflow

```sh
npm install
npm run fetch:data
npm run convert:data
```

Fetch individual modules when needed:

```sh
npm run data:fetch:water-refill
npm run data:fetch:food-traceability
npm run data:fetch:commercial-districts
npm run data:fetch:green-stores
npm run data:fetch:restaurant-hygiene-grading
```

Commands that support local input accept `-- --local /path/to/file.csv`, for example `npm run data:fetch:water-refill -- --local /path/to/water-refill.csv`. Run `npm run fetch:data -- --force` to re-download primary data.

Key generated files:

- `public/data/friendly-stores.json`, `restaurant-businesses.json`, `water-refill-stores.json`, `friendly-food-summary.json`, and `conversion-report.json`
- `public/data/food-traceability/{summary,search-index}.json` and `product-details/chunk-*.json`
- `public/data/commercial-district-{introductions,introduction-summary}.json`
- `public/data/green-store-directory/{records,summary}.json`
- `public/data/restaurant-hygiene-grading-records/{records,summary}.json`

Raw files are stored under `data/raw/` and ignored by Git. Conversion validates expected fields, preserves source values, and handles applicable UTF-8-SIG, Big5, and CP950 input. Food-traceability details are chunked so the first page load only needs summary and index files.

The five food-expansion modules use the following keys: `food-supply`, `food-hygiene-statistics`, `hakka-restaurants`, `night-market-toilets`, and `food-business-counts`. Refresh each module in order:

```sh
npm run data:fetch:food-supply
npm run data:convert:food-supply
```

Substitute another key to refresh that module. Acquisition retains original CSV bytes and catalogue metadata in ignored `data/raw/food-expansion/`. Conversion publishes `public/data/food-expansion/<key>.json`, including source values, quality counts, official source/download links, source timestamp type, retrieval time, input SHA-256 and actual coverage. The modules load their data on demand and are precached for offline use. Local-file acquisition accepts `-- --local /path/to/file.csv`; unavailable source timestamps remain unknown rather than being replaced with the local acquisition time. Food supply's actual CSV coverage can be newer than its catalogue coverage; both are retained and displayed.

## Matching rules

The Traditional Chinese friendly-store file is the primary source. The English resource enriches names, addresses, and descriptions only when records match reliably through close coordinates, normalized addresses, or normalized names. Chinese records remain when no English match exists.

Restaurant-business records may match friendly stores through close coordinates and similar names, or normalized addresses and similar names. An unmatched record is shown as `friendly-store listing not found`, not as unfriendly. Water-refill matches are conservative candidates based on normalized names, addresses, districts, and close coordinates; they are not confirmation of the same business.

## Policy 11: food hygiene evidence review

The **Food hygiene evidence review** page under Food & Products asks which published records need further documentary verification within a limited review capacity. Mode A selects real record IDs using documented tiers, capacities of 5 / 10 / all, and evidence-first or administratively balanced strategies, with sensitivity comparisons and CSV/JSON exports. Mode B admits only independently documented establishment associations; unresolved candidates remain excluded. Mode C (current food-safety risk and business hazard ranking) is unavailable.

Official response bytes, acquisition metadata and retained project editions are isolated in `public/data/policy-11/`. Original historical CSVs absent from the repository cannot be reconstructed from transformed JSON. Catalogue, resource, retrieval and inspection dates are separate. Failed-only records cannot supply a citywide failure rate, and absence from the grading passing list does not mean failure. Existing module contracts are unchanged.

```sh
npm run policy11:verify  # offline hashes and exact snapshot reproduction; no writes
npm run policy11:build   # reproduce from retained evidence; no network
```

See [the source audit](doc/POLICY_11_SOURCE_AUDIT.md) for editions, fields, statistical units, concrete findings and limitations. `policy11:fetch` intentionally refuses to overwrite the sealed acquisition; acquire a new edition in a separate directory and explicitly review it before publishing. Portfolio Case Study 011 must cite actual merged evidence after review.

## Local development

```sh
npm run dev
npm run lint
npm run build
npm run preview
```

## Deployment and PWA

The build outputs a static site in `dist/` that can be hosted on any static host. `.github/workflows/policy-11-review.yml` verifies lint, evidence reproduction, tests and a Pages-path build for pull requests to `main`. `.github/workflows/deploy.yml` runs tests and builds before deploying pushes to `main` or manual runs to GitHub Pages.

The PWA includes a manifest, SVG icon placeholders, mobile viewport metadata, and a small service worker that caches the app shell and small generated JSON files. Secondary dashboards load as separate JavaScript chunks while the default map remains in the initial bundle. The production build includes all emitted JavaScript/CSS in the service worker's shell cache so deferred tabs remain available after installation when offline. Product-detail data chunks load on demand rather than being precached.

Worker activation removes only this application's numbered legacy caches and preserves other applications' caches on the same origin. Before every build, `scripts/buildThirdPartyNotices.mjs` generates `public/THIRD_PARTY_NOTICES.txt` and `public/third-party-licenses.json` from the exact locked installed runtime packages and the copied Explorer geometry's MIT notice. The Data Notes page links to the notices; both files are included in the build and offline shell cache. The inventory records package versions, declared license identifiers, original license filenames and byte hashes. It includes Hippocratic-2.1, BSD-2-Clause and MIT notices; supplying notices is not a legal compliance certification. Run `node scripts/buildThirdPartyNotices.mjs --check` to verify the committed copies against the installed packages.

## Disclaimer

This site presents Taipei Open Data. Coverage comparisons do not represent all restaurants, market share, real-time water availability, actual friendly-service coverage, real-time product sales status, exact commercial-district boundaries, restaurant rankings, food-safety certification, inspection results, recall information, or allergy, nutrition, diet, or product recommendations.
