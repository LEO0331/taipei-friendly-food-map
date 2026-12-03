import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import type { FoodDataset, FoodDatasetKey } from '../data/foodDatasetTypes';
import {
  catalogueMetadata, convertFoodDataset, csvRows, decodeFoodCsv, foodDatasetSpecs,
  parseFoodNumber, parseFoodPeriod, sha256, type FoodAcquisition,
} from '../../scripts/foodDatasetPipeline';

function fixture(key: FoodDatasetKey, overrides: Record<string, string>[] = [{}]) {
  const spec = foodDatasetSpecs[key];
  const headers = spec.fields.map(field => field.source);
  const escape = (value: string) => `"${value.replaceAll('"', '""')}"`;
  const csv = [headers.map(escape).join(','), ...overrides.map(values => headers.map(header => escape(values[header] ?? (header === '統計期' ? (spec.period === 'year' ? '114年' : '115年 10月') : '1'))).join(','))].join('\n');
  const bytes = Buffer.from(csv);
  const acquisition: FoodAcquisition = {
    key, sourceUrl: `https://data.taipei/dataset/detail?id=${spec.id}`, downloadUrl: spec.downloadUrl,
    retrievedAt: '2026-12-03T00:00:00.000Z', sha256: sha256(bytes), sourceUpdatedAt: '2026-11-25T16:36:12+08:00',
    sourceUpdateKind: 'resource', advertisedCoverageStart: null, advertisedCoverageEnd: null,
  };
  return { bytes, acquisition };
}

test('food CSV preserves exact cell values, quotes, BOM and embedded newlines while rejecting malformed framing', () => {
  assert.deepEqual(csvRows('\uFEFFname,address\r\n" a ","b,""c""\nd"\r\n').rows, [{ name: ' a ', address: 'b,"c"\nd' }]);
  for (const input of ['a,a\n1,2', 'a,b\n1', 'a,b\n1,2,3', 'a\n"broken', 'a\n"value"extra', '<html>error</html>', 'a\n\uFFFD']) {
    assert.throws(() => csvRows(input));
  }
});

test('food CSV schema-based decoder accepts UTF-8 and verified Big5 bytes, rejects an unrelated response', () => {
  const big5 = Buffer.from('b2cead70b4c12cc2fb2fa5e6a9f6b6715ba4bdbeb75d0d0a3837a67e2031a4eb2c310d0a', 'hex');
  const decoded = decodeFoodCsv(big5, ['統計期', '雞/交易量[公噸]']);
  assert.equal(csvRows(decoded).rows[0]['統計期'], '87年 1月');
  assert.equal(decodeFoodCsv(Buffer.from('統計期,值\n114年,0'), ['統計期']), '統計期,值\n114年,0');
  assert.throws(() => decodeFoodCsv(Buffer.from('name,value\na,1'), ['統計期']));
});

test('numeric missing markers remain null, malformed and negative values are flagged, source zeros stay zero', () => {
  assert.deepEqual(parseFoodNumber('0'), { value: 0, missing: false, malformed: false });
  assert.equal(parseFoodNumber('9,958').value, 9958);
  assert.equal(parseFoodNumber(' 12.5 ').value, 12.5);
  for (const value of ['', '—', '...', 'NA']) assert.deepEqual(parseFoodNumber(value), { value: null, missing: true, malformed: false });
  for (const value of ['-1', '1,23', 'Infinity', '1.2x', '0x10']) assert.deepEqual(parseFoodNumber(value), { value: null, missing: false, malformed: true });
});

test('ROC periods normalize with real month validation and cannot be invented from source update dates', () => {
  assert.deepEqual(parseFoodPeriod('87年 1月', 'month'), { year: 1998, period: '1998-01' });
  assert.deepEqual(parseFoodPeriod('114年', 'year'), { year: 2025, period: '2025' });
  for (const value of ['115年 0月', '115年 13月', '2026-10', '']) assert.throws(() => parseFoodPeriod(value, 'month'));
  const data = fixture('hakka-restaurants', [{ 地址: '臺北市大安區測試路1號' }]);
  const result = convertFoodDataset('hakka-restaurants', data.bytes, data.acquisition);
  assert.equal(result.provenance.coverageStart, null);
  assert.equal(result.records[0].period, undefined);
  const local = convertFoodDataset('hakka-restaurants', data.bytes, { ...data.acquisition, localInput: true, sourceUpdatedAt: null });
  assert.equal(local.provenance.acquisitionMethod, 'local-file');
  assert.equal(local.provenance.sourceUpdatedAt, null);
  assert.ok(local.quality.notesEn.some(note => note.includes('local file')));
});

test('catalogue resource time is matched to its exact URL and distinguished from catalogue time', () => {
  const html = '<table><tr><td>2020-01-01 01:02:03</td><td><a href="https://example.test/other">CSV</a></td></tr><tr><td>2026-11-03 14:44:23</td><td><a href="https://example.test/file?a=1&amp;b=2">CSV</a></td></tr><tr><th>詮釋資料更新時間</th><td>2026-11-04 08:09:10</td></tr><tr><th>收錄期間(迄)</th><td>2026-10-31</td></tr></table>';
  const result = catalogueMetadata(html, 'https://example.test/file?a=1&b=2');
  assert.equal(result.sourceUpdatedAt, '2026-11-03T14:44:23+08:00');
  assert.equal(result.sourceUpdateKind, 'resource');
  assert.equal(result.advertisedCoverageEnd, '2026-10-31');
  assert.equal(catalogueMetadata(html.replace('a=1&amp;b=2', 'b=2&amp;a=1'), 'https://example.test/file?a=1&b=2').sourceUpdatedAt, result.sourceUpdatedAt);
  const linked = catalogueMetadata(html.replace('2026-11-03 14:44:23', '系統介接'), 'https://example.test/file?a=1&b=2');
  assert.equal(linked.sourceUpdatedAt, '2026-11-04T08:09:10+08:00');
  assert.equal(linked.sourceUpdateKind, 'catalogue');
  assert.throws(() => catalogueMetadata(html, 'https://example.test/missing'));
});

test('food supply preserves raw zero pairs and missing values, detects coverage differences and duplicate periods', () => {
  const data = fixture('food-supply', [{ '鴨/交易量[公噸]': '0', '鴨/平均價格[元/公斤]': '0', '雞/平均價格[元/公斤]': '—', '魚/平均價格[元/公斤]': '-1' }]);
  data.acquisition.advertisedCoverageEnd = '2026-09-30';
  const result = convertFoodDataset('food-supply', data.bytes, data.acquisition);
  assert.equal(result.records[0].values.duckPrice, 0);
  assert.equal(result.records[0].values.chickenPrice, null);
  assert.equal(result.records[0].raw['魚/平均價格[元/公斤]'], '-1');
  assert.equal(result.quality.malformedNumericCount, 1);
  assert.equal(result.quality.missingValueCount, 1);
  assert.equal(result.quality.coverageMismatch, true);
  assert.ok(result.quality.notesEn.some(note => note.includes('do not mean free')));
  const duplicate = fixture('food-supply', [{}, { '雞/平均價格[元/公斤]': '2' }]);
  assert.throws(() => convertFoodDataset('food-supply', duplicate.bytes, duplicate.acquisition), /Duplicate/);
  assert.throws(() => convertFoodDataset('food-supply', data.bytes, { ...data.acquisition, sha256: 'wrong' }), /hash mismatch/);
  assert.throws(() => convertFoodDataset('food-supply', data.bytes, { ...data.acquisition, sourceUrl: 'https://example.test/fake' }), /source URLs/);
  assert.throws(() => convertFoodDataset('food-supply', data.bytes, { ...data.acquisition, retrievedAt: 'unknown' }), /timestamps/);
});

test('food hygiene verifies subcomponents and reported rates without forcing reasons to be mutually exclusive', () => {
  const good = { '查驗件數/總計[件]': '100', '查驗件數/查核[件]': '60', '查驗件數/檢驗[件]': '40', '與規定不符件數/總計[件]': '3', '與規定不符件數/查核[件]': '1', '與規定不符件數/檢驗[件]': '2', '不符規定比率[%]': '3.00' };
  const data = fixture('food-hygiene-statistics', [good]);
  assert.equal(convertFoodDataset('food-hygiene-statistics', data.bytes, data.acquisition).quality.inconsistentRowCount, 0);
  const bad = fixture('food-hygiene-statistics', [{ ...good, '不符規定比率[%]': '30' }]);
  assert.equal(convertFoodDataset('food-hygiene-statistics', bad.bytes, bad.acquisition).quality.inconsistentRowCount, 1);
  for (const invalidSubset of [
    { '查驗件數/查核[件]': '1', '查驗件數/檢驗[件]': '99', '與規定不符件數/總計[件]': '2', '與規定不符件數/查核[件]': '2', '與規定不符件數/檢驗[件]': '0', '不符規定比率[%]': '2' },
    { '查驗件數/查核[件]': '99', '查驗件數/檢驗[件]': '1', '與規定不符件數/總計[件]': '2', '與規定不符件數/查核[件]': '0', '與規定不符件數/檢驗[件]': '2', '不符規定比率[%]': '2' },
  ]) {
    const subset = fixture('food-hygiene-statistics', [{ ...good, ...invalidSubset }]);
    assert.equal(convertFoodDataset('food-hygiene-statistics', subset.bytes, subset.acquisition).quality.inconsistentRowCount, 1);
  }
});

test('business registration data retains the combined sector and separates city total from districts', () => {
  const data = fixture('food-business-counts', [{ 行政區: '總計', 住宿及餐飲業數量: '3' }, { 行政區: '松山區', 住宿及餐飲業數量: '1' }, { 行政區: '信義區', 住宿及餐飲業數量: '2' }]);
  data.acquisition.advertisedCoverageStart = '2026-10-01'; data.acquisition.advertisedCoverageEnd = '2026-10-31';
  const result = convertFoodDataset('food-business-counts', data.bytes, data.acquisition);
  assert.equal(result.records.find(record => record.district === '總計')?.values.count, 3);
  assert.equal(result.records.filter(record => record.district !== '總計').length, 2);
  assert.ok(result.columns.find(column => column.key === 'count')?.labelEn.includes('Accommodation'));
  assert.equal(result.records[0].period, '2026-10');
  assert.equal(result.quality.inconsistentRowCount, 0);
});

test('night-market hours crossing midnight are retained as source strings without open-now inference', () => {
  const data = fixture('night-market-toilets', [{ 夜市名稱: '寧夏夜市', 店家名稱: '測試店', 地址: '臺北市大同區測試路1號', 開放時間: '10:00', 結束時間: '01:30', 公休日: '不定時' }]);
  const result = convertFoodDataset('night-market-toilets', data.bytes, data.acquisition);
  assert.equal(result.records[0].values.closes, '01:30');
  assert.equal(result.records[0].values.closedDays, '不定時');
  assert.equal(result.records[0].district, '大同區');
  assert.equal(result.records[0].values.openNow, undefined);
});

test('directory districts come from explicit district tokens while raw city variants and missing districts remain unchanged', () => {
  const data = fixture('night-market-toilets', [
    { 編號: '1', 地址: '台北市士林區大東路55號' },
    { 編號: '2', 地址: '臺北山市中山區雙城街30號' },
    { 編號: '3', 地址: '台北市大龍街312號' },
  ]);
  const result = convertFoodDataset('night-market-toilets', data.bytes, data.acquisition);
  assert.deepEqual(result.records.map(record => record.district), ['士林區', '中山區', undefined]);
  assert.equal(result.records[1].raw['地址'], '臺北山市中山區雙城街30號');
  assert.equal(result.records[2].values.address, '台北市大龍街312號');
  assert.ok(result.quality.notesEn.some(note => note.includes('1 addresses')));
});

test('published expansion bundles have unique identities, honest provenance, valid numerics and separate aggregate rows', async () => {
  for (const key of Object.keys(foodDatasetSpecs) as FoodDatasetKey[]) {
    const dataset = JSON.parse(await readFile(`public/data/food-expansion/${key}.json`, 'utf8')) as FoodDataset;
    assert.equal(dataset.key, key);
    assert.ok(dataset.records.length > 0);
    assert.equal(dataset.quality.importedRowCount, dataset.records.length);
    assert.equal(new Set(dataset.records.map(record => record.id)).size, dataset.records.length);
    assert.match(dataset.provenance.sha256, /^[a-f0-9]{64}$/);
    assert.ok(Number.isFinite(Date.parse(dataset.provenance.retrievedAt)));
    assert.equal(dataset.quality.malformedNumericCount, 0);
    for (const column of dataset.columns) {
      assert.ok(column.labelZh && column.labelEn);
      for (const record of dataset.records) {
        const value = record.values[column.key];
        if (column.numeric) assert.ok(value === null || typeof value === 'number' && Number.isFinite(value) && value >= 0);
      }
    }
    if (key === 'food-business-counts') {
      assert.equal(dataset.records.filter(record => record.district === '總計').length, 1);
      assert.equal(dataset.records.filter(record => record.district !== '總計').length, 12);
    }
    if (key === 'food-supply') assert.equal(dataset.records[0].period, '1998-01');
    if (key === 'food-hygiene-statistics') assert.equal(dataset.records[0].period, '2006');
  }
});
