import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

// Reuse an installed Playwright package; this verification adds no dependency.
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.CIVIC_BASE_URL || 'http://127.0.0.1:4173/';
const modules = [
  ['foodSupply', 'food-supply'],
  ['foodHygieneStatistics', 'food-hygiene-statistics'],
  ['foodBusinessCounts', 'food-business-counts'],
  ['hakkaRestaurants', 'hakka-restaurants'],
  ['nightMarketToilets', 'night-market-toilets'],
];
const data = Object.fromEntries(modules.map(([, key]) => [key,
  JSON.parse(readFileSync(new URL(`../public/data/food-expansion/${key}.json`, import.meta.url), 'utf8')),
]));
const datasetPath = key => `**/data/food-expansion/${key}.json`;
const browser = await chromium.launch({ headless: true });
const checks = [];
const errors = [];
const contexts = [];
const moduleRoot = page => page.locator('.food-dataset-module');
const rows = page => moduleRoot(page).locator('tbody tr');

async function check(name, action) {
  await action();
  checks.push(name);
  console.log(`PASS ${name}`);
}

async function setup(options = {}) {
  const context = await browser.newContext({ serviceWorkers: 'block', acceptDownloads: true,
    viewport: { width: 1440, height: 1000 }, ...options });
  contexts.push(context);
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*.tile.openstreetmap.org/**', route => route.abort());
  await page.goto(base);
  await page.locator('.leaflet-map').waitFor();
  return { context, page };
}

async function select(page, tab, waitForRows = true) {
  await page.locator('.civic-launch').click();
  await page.locator(`[data-civic-tab="${tab}"]`).click();
  await moduleRoot(page).waitFor();
  if (waitForRows) await rows(page).first().waitFor();
}

async function exportText(page) {
  const downloaded = page.waitForEvent('download');
  await moduleRoot(page).getByRole('button', { name: /CSV/ }).click();
  const download = await downloaded;
  const stream = await download.createReadStream();
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  const text = Buffer.concat(chunks).toString('utf8');
  assert.match(download.suggestedFilename(), /\.csv$/);
  assert.ok(text.length > 20);
  return text;
}

try {
  const { page } = await setup();
  await check('initial map defers all five new dataset requests and dashboard code', async () => {
    const requested = await page.evaluate(() => performance.getEntriesByType('resource').map(entry => entry.name));
    assert.ok(!requested.some(url => /\/data\/food-expansion\//.test(url)));
    assert.ok(!requested.some(url => /FoodDatasetModule-.*\.js/.test(url)));
  });

  await check('all five modules display real records, bilingual titles, provenance and CSV', async () => {
    for (const language of ['zh', 'en']) {
      if (language === 'en') await page.getByRole('button', { name: 'EN', exact: true }).click();
      for (const [tab, key] of modules) {
        await select(page, tab);
        const source = data[key];
        assert.equal(await moduleRoot(page).getAttribute('data-dataset-key'), key);
        assert.equal(await moduleRoot(page).locator('h2').innerText(), source[language === 'zh' ? 'titleZh' : 'titleEn']);
        assert.ok((await rows(page).count()) > 0);
        assert.ok((await rows(page).count()) <= source.records.length);
        const firstCell = await rows(page).first().locator('td').first().innerText();
        assert.ok(source.records.some(record => {
          const value = record.values[source.columns[0].key];
          return (value === null || value === '' ? '—' : typeof value === 'number'
            ? value.toLocaleString(language === 'zh' ? 'zh-TW' : 'en-US', { maximumFractionDigits: 3 }) : String(value)) === firstCell;
        }), `${key} displays a record from the generated official-source bundle`);
        assert.equal(await moduleRoot(page).locator(`a[href="${source.provenance.sourceUrl}"]`).count(), 1);
        assert.equal(await moduleRoot(page).locator(`.food-dataset-provenance time[datetime="${source.provenance.retrievedAt}"]`).count(), 1);
        const csv = await exportText(page);
        assert.ok(csv.includes(source.provenance.retrievedAt));
        assert.ok(csv.includes(source.provenance.sha256));
        assert.ok(csv.includes(source.provenance.sourceUrl));
      }
    }
  });

  await check('search, year, metric, district and pagination controls change displayed records', async () => {
    await select(page, 'hakkaRestaurants');
    const firstName = await rows(page).first().locator('td').first().innerText();
    const search = moduleRoot(page).getByRole('searchbox');
    await search.fill(firstName);
    assert.ok((await rows(page).count()) > 0);
    await search.fill('no-such-restaurant-xyz');
    assert.equal(await rows(page).count(), 0);
    await search.fill('');
    const district = moduleRoot(page).getByLabel(/District|行政區/, { exact: true });
    if (await district.count()) {
      const option = await district.locator('option').nth(1).evaluate(element => element.value);
      await district.selectOption(option);
      assert.ok((await rows(page).count()) > 0);
    }
    await select(page, 'foodSupply');
    const firstPeriod = await rows(page).first().locator('td').first().innerText();
    const next = moduleRoot(page).getByRole('button', { name: /Next|下一頁/ });
    assert.equal(await next.isEnabled(), true);
    await next.click();
    assert.notEqual(await rows(page).first().locator('td').first().innerText(), firstPeriod);
    await moduleRoot(page).getByRole('button', { name: /Previous|上一頁/ }).click();
    assert.equal(await rows(page).first().locator('td').first().innerText(), firstPeriod);
    const year = moduleRoot(page).getByLabel(/From year|起始年度/);
    const selectedYear = await year.locator('option').last().evaluate(element => element.value);
    await year.selectOption(selectedYear);
    const endYear = moduleRoot(page).getByLabel(/To year|結束年度/);
    await endYear.selectOption(await year.inputValue());
    assert.ok((await rows(page).count()) > 0);
    assert.ok((await rows(page).count()) <= 12);
    const metric = moduleRoot(page).getByLabel(/Measure|顯示指標/, { exact: true });
    const beforeCaption = await moduleRoot(page).locator('figcaption').innerText();
    const firstMetric = await metric.inputValue();
    const differentMetric = await metric.locator('option').evaluateAll((options, current) => options.find(option => option.value !== current)?.value, firstMetric);
    assert.ok(differentMetric);
    await metric.selectOption(differentMetric);
    assert.equal(await metric.inputValue(), differentMetric);
    assert.notEqual(await moduleRoot(page).locator('figcaption').innerText(), beforeCaption);
    await exportText(page);
  });

  await check('business context retains accommodation label and excludes city total from district chart', async () => {
    await select(page, 'foodBusinessCounts');
    const title = await moduleRoot(page).locator('h2').innerText();
    assert.match(title, /Accommodation|住宿/i);
    const chart = moduleRoot(page).locator('.food-dataset-comparison');
    await chart.waitFor();
    const chartText = await chart.innerText();
    assert.ok(!/總計|City total|TOTAL/.test(chartText), 'City total must not be a district bar');
    assert.equal(await chart.locator('.food-dataset-bar-row').count(), data['food-business-counts'].records.filter(record => record.district !== '總計').length);
  });

  await check('all five views fit 390px and 320px mobile widths', async () => {
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      for (const [tab] of modules) {
        await select(page, tab);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true,
          `${tab} must not overflow the document at ${width}px`);
      }
    }
  });

  await check('failed data request exposes Retry and recovers with actual records', async () => {
    const { page: failurePage } = await setup();
    let fail = true;
    await failurePage.route(datasetPath('food-supply'), route => fail
      ? route.fulfill({ status: 503, body: 'temporary verification failure' }) : route.continue());
    await select(failurePage, 'foodSupply', false);
    await moduleRoot(failurePage).getByRole('alert').waitFor();
    fail = false;
    await moduleRoot(failurePage).getByRole('button', { name: /Retry|重試/ }).click();
    await rows(failurePage).first().waitFor();
    assert.equal(await moduleRoot(failurePage).getByRole('alert').count(), 0);
  });

  await check('late response from old tab cannot overwrite the newly selected dataset', async () => {
    const { page: racePage } = await setup();
    let release, requested, delivered;
    const gate = new Promise(resolve => { release = resolve; });
    const firstRequested = new Promise(resolve => { requested = resolve; });
    const firstDelivered = new Promise(resolve => { delivered = resolve; });
    await racePage.route(datasetPath('food-supply'), async route => {
      requested();
      await gate;
      try { await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(data['food-supply']) }); }
      catch (error) { if (!/cancel|closed|abort|invalid interception/i.test(error.message)) throw error; }
      finally { delivered(); }
    });
    try {
      await select(racePage, 'foodSupply', false);
      await firstRequested;
      await select(racePage, 'hakkaRestaurants');
      release();
      await firstDelivered;
      await racePage.waitForTimeout(150); // Allow the released JSON response and React effects to commit.
      assert.equal(await moduleRoot(racePage).locator('h2').innerText(), data['hakka-restaurants'].titleZh);
      assert.ok((await rows(racePage).count()) > 0);
    } finally { release(); }
  });

  await check('CSV export neutralizes formula-like source text', async () => {
    const { page: exportPage } = await setup();
    const altered = structuredClone(data['hakka-restaurants']);
    const column = altered.columns.find(item => !item.numeric);
    assert.ok(column);
    altered.records[0].values[column.key] = '=HYPERLINK("https://example.test","test")';
    await exportPage.route(datasetPath('hakka-restaurants'), route => route.fulfill({ status: 200,
      contentType: 'application/json', body: JSON.stringify(altered) }));
    await select(exportPage, 'hakkaRestaurants');
    const text = await exportText(exportPage);
    assert.ok(text.includes(`"'=HYPERLINK(`), 'Spreadsheet formulas must be exported as literal text');
    assert.ok(!text.includes('\n"=HYPERLINK('));
  });

  await check('service worker serves all five previously unvisited modules offline after reload', async () => {
    const { context: offline, page: offlinePage } = await setup({ serviceWorkers: 'allow' });
    await offlinePage.evaluate(async () => {
      await Promise.race([navigator.serviceWorker.ready,
        new Promise((_, reject) => setTimeout(() => reject(new Error('Service worker installation timeout')), 30000))]);
      if (!navigator.serviceWorker.controller) await new Promise(resolve => navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true }));
    });
    await offline.setOffline(true);
    await offlinePage.reload();
    await offlinePage.locator('.leaflet-map').waitFor();
    for (const [tab, key] of modules) {
      await select(offlinePage, tab);
      assert.equal(await moduleRoot(offlinePage).locator('h2').innerText(), data[key].titleZh);
      assert.ok((await rows(offlinePage).count()) > 0);
    }
  });
  assert.deepEqual(errors, [], 'No uncaught browser errors');
  console.log(JSON.stringify({ result: 'pass', checks }));
} finally {
  await Promise.all(contexts.map(context => context.close()));
  await browser.close();
}
