import { createHash } from 'node:crypto';
import type { FoodDataset, FoodDatasetColumn, FoodDatasetKey, FoodDatasetRecord } from '../src/data/foodDatasetTypes';

type Field = FoodDatasetColumn & { source: string };
type Specification = {
  id: string;
  downloadUrl: string;
  titleZh: string;
  titleEn: string;
  descriptionZh: string;
  descriptionEn: string;
  kind: FoodDataset['kind'];
  fields: Field[];
  period?: 'month' | 'year';
};
const text = (key: string, source: string, labelEn: string): Field => ({ key, source, labelZh: source, labelEn });
const number = (key: string, source: string, labelZh: string, labelEn: string, unitZh = '件', unitEn = 'cases'): Field =>
  ({ key, source, labelZh, labelEn, numeric: true, unitZh, unitEn });
const statisticsUrl = (funid: string, cycle: number, ymf: string) => `https://tsis.dbas.gov.taipei/statis/webMain.aspx?compmode=0&cycle=${cycle}&deflst=2&funid=${funid}&kind=21&nzo=1&outkind=1&outmode=12&sys=220&type=0&ymf=${ymf}`;
const resourceUrl = (rid: string) => `https://data.taipei/api/frontstage/tpeod/dataset/resource.download?rid=${rid}`;
const reasons = [
  ['Label', '違規標示', 'Label violations'], ['Advertising', '違規廣告', 'Advertising violations'],
  ['Additives', '食品添加物', 'Food additives'], ['Packaging', '食品器皿容器包裝檢驗', 'Utensils and packaging'],
  ['Microbes', '微生物', 'Microorganisms'], ['Mycotoxins', '真菌毒素', 'Mycotoxins'],
  ['VeterinaryDrugs', '動物用藥殘留', 'Veterinary drug residues'], ['Chemicals', '化學成分', 'Chemical composition'],
  ['Composition', '成分分析', 'Composition analysis'], ['Other', '其他', 'Other reasons'],
] as const;

export const foodDatasetSpecs: Record<FoodDatasetKey, Specification> = {
  'food-supply': {
    id: '925ba4ba-9e3c-4ae9-98fc-95ddfe14ea90', downloadUrl: statisticsUrl('a04001501', 1, '8701'),
    titleZh: '食物供銷與價格', titleEn: 'Food supply and prices', kind: 'statistics', period: 'month',
    descriptionZh: '臺北市每月雞、鴨、魚、蔬菜與水果交易量及平均價格。這是城市層級供銷統計，不是個別店家售價、菜單價格或即時供貨資訊。',
    descriptionEn: 'Monthly Taipei transaction volumes and average prices for chicken, duck, fish, vegetables and fruit. These citywide supply statistics are not individual-store prices, menu prices or live availability.',
    fields: [text('period', '統計期', 'Period'), ...([
      ['chicken', '雞', 'Chicken'], ['duck', '鴨', 'Duck'], ['fish', '魚', 'Fish'], ['vegetables', '蔬菜', 'Vegetables'], ['fruit', '水果', 'Fruit'],
    ] as const).flatMap(([key, zh, en]) => [
      number(`${key}Volume`, `${zh}/交易量[公噸]`, `${zh}交易量`, `${en} volume`, '公噸', 'tonnes'),
      number(`${key}Price`, `${zh}/平均價格[元/公斤]`, `${zh}平均價格`, `${en} average price`, '元／公斤', 'NT$/kg'),
    ])],
  },
  'food-hygiene-statistics': {
    id: 'c3ae074c-f65f-4f69-bf65-2c00a674e870', downloadUrl: statisticsUrl('a05032002', 4, '9500'),
    titleZh: '食品衛生查驗統計', titleEn: 'Food hygiene inspection statistics', kind: 'statistics', period: 'year',
    descriptionZh: '食品衛生查核及檢驗的年度工作統計。違規原因分類與統計口徑可能隨年改變；不是全市食品不合格機率，也不能推論特定店家目前風險或與不合格清冊逐筆連結。',
    descriptionEn: 'Annual food hygiene checks and laboratory inspections. Categories and reporting practices may change over time. These are not citywide food failure probabilities, current establishment risk scores or row-level links to the failed-sample directory.',
    fields: [text('period', '統計期', 'Year'),
      number('inspected', '查驗件數/總計[件]', '查驗總件數', 'Total inspections'),
      number('checks', '查驗件數/查核[件]', '查核件數', 'Administrative checks'),
      number('tests', '查驗件數/檢驗[件]', '檢驗件數', 'Laboratory tests'),
      number('noncompliant', '與規定不符件數/總計[件]', '與規定不符總件數', 'Total noncompliant cases'),
      number('noncompliantChecks', '與規定不符件數/查核[件]', '查核不符件數', 'Noncompliant administrative checks'),
      number('noncompliantTests', '與規定不符件數/檢驗[件]', '檢驗不符件數', 'Noncompliant laboratory tests'),
      number('noncomplianceRate', '不符規定比率[%]', '來源公布不符規定比率', 'Reported noncompliance rate', '%', '%'),
      ...reasons.map(([key, zh, en]) => number(`reason${key}`, `與規定不符件數按原因別/${zh}[件]`, zh, en)),
      number('unresolvedTransfers', '移外縣市未結案[件]', '移外縣市未結案', 'Unresolved transfers to other cities'),
    ],
  },
  'hakka-restaurants': {
    id: 'd01eb1c0-2097-42d0-ad16-7a164707c28f', downloadUrl: resourceUrl('2f2b039d-6bff-4663-a4e5-3bd6cc98ee48'),
    titleZh: '客家美食餐廳', titleEn: 'Hakka restaurants', kind: 'directory',
    descriptionZh: '客委會公布的客家美食餐飲小吃名冊。地址僅供外部地圖搜尋，來源沒有座標；名冊不保證目前營業、服務可用或食品安全。',
    descriptionEn: 'Hakka restaurant and snack directory published by the Hakka Affairs Commission. Addresses support external map searches only; the source has no coordinates. Listings do not establish current operation, service availability or food safety.',
    fields: [text('name', '客家美食餐廳店名', 'Restaurant'), text('address', '地址', 'Address'), text('phone', '聯絡電話', 'Phone')],
  },
  'night-market-toilets': {
    id: '7cef6d4e-f69f-47e7-a966-c8b9ccd7685b', downloadUrl: resourceUrl('b6853903-9201-47a5-a799-561145da41d2'),
    titleZh: '夜市友善廁所', titleEn: 'Night-market friendly toilets', kind: 'directory',
    descriptionZh: '市場處公布的夜市友善廁所名單。開放時間與公休日照錄來源，跨午夜時段不推算即時開放狀態；使用前請現場確認。來源沒有座標或無障礙設施保證。',
    descriptionEn: 'Night-market friendly toilet listings from the Markets Administration Office. Published opening hours and rest days are retained, including overnight hours; no live open-status or accessibility guarantee is inferred. Confirm access on site. The source has no coordinates.',
    fields: [text('market', '夜市名稱', 'Night market'), text('name', '店家名稱', 'Location'), text('address', '地址', 'Address'),
      text('opens', '開放時間', 'Opens'), text('closes', '結束時間', 'Closes'), text('closedDays', '公休日', 'Rest days')],
  },
  'food-business-counts': {
    id: 'd32fe131-6965-47e3-9433-7352a2ff2681', downloadUrl: resourceUrl('6a64d3b3-42b7-4f39-9b17-61a52ed9374e'),
    titleZh: '住宿及餐飲業商業登記家數', titleEn: 'Accommodation and food-service business registrations', kind: 'statistics',
    descriptionZh: '各行政區商業登記報表中的「住宿及餐飲業」合併類別；包含住宿業，並非餐廳家數，也不代表目前營業店數。全市總計與行政區分列，不重複加總。這是單期快照，沒有歷史趨勢。',
    descriptionEn: 'District commercial-registration counts for the combined accommodation and food-service sector. Includes accommodation: these are not restaurant-only or currently operating outlet counts. The city total is separate from districts and is never summed with them. This is a single-period snapshot, not a historical trend.',
    fields: [text('district', '行政區', 'District'), number('count', '住宿及餐飲業數量', '住宿及餐飲業商業登記家數', 'Accommodation and food-service registrations', '家', 'registrations')],
  },
};

export function foodDatasetKey(value: string | undefined): FoodDatasetKey {
  if (!value || !Object.hasOwn(foodDatasetSpecs, value)) throw new Error(`Expected dataset key: ${Object.keys(foodDatasetSpecs).join(', ')}`);
  return value as FoodDatasetKey;
}

export type FoodAcquisition = {
  key: FoodDatasetKey;
  sourceUrl: string;
  downloadUrl: string;
  retrievedAt: string;
  sha256: string;
  sourceUpdatedAt: string | null;
  sourceUpdateKind: 'resource' | 'catalogue';
  advertisedCoverageStart: string | null;
  advertisedCoverageEnd: string | null;
  localInput?: boolean;
};
export const sha256 = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex');
const plain = (html: string) => html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const isoTaipei = (value: string | undefined) => value?.match(/\d{4}-\d\d-\d\d \d\d:\d\d:\d\d/)?.[0].replace(' ', 'T').concat('+08:00') ?? null;

/** Read only the selected download row; a different resource's update is not provenance. */
export function catalogueMetadata(html: string, downloadUrl: string) {
  const rows = [...html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map(match => match[1]);
  const canonicalUrl = (value: string) => {
    const url = new URL(value.replaceAll('&amp;', '&'));
    url.searchParams.sort();
    return url.href;
  };
  const expectedUrl = canonicalUrl(downloadUrl);
  const resourceRow = rows.find(row => [...row.matchAll(/href=["']([^"']+)["']/gi)].some(match => {
    try { return canonicalUrl(match[1]) === expectedUrl; } catch { return false; }
  }));
  if (!resourceRow) throw new Error('Official catalogue no longer contains the configured download URL. Review the source before refreshing.');
  const resourceTime = isoTaipei(plain(resourceRow));
  const field = (name: string) => {
    const row = rows.find(value => plain(value).startsWith(`${name} `));
    return row ? plain(row).slice(name.length).trim() : undefined;
  };
  return {
    sourceUpdatedAt: resourceTime ?? isoTaipei(field('詮釋資料更新時間')),
    sourceUpdateKind: resourceTime ? 'resource' as const : 'catalogue' as const,
    advertisedCoverageStart: field('收錄期間(起)')?.match(/\d{4}-\d\d-\d\d/)?.[0] ?? null,
    advertisedCoverageEnd: field('收錄期間(迄)')?.match(/\d{4}-\d\d-\d\d/)?.[0] ?? null,
  };
}

/** Strict CSV framing prevents truncated cells, duplicate headers and HTML responses becoming records. */
export function csvRows(source: string): { headers: string[]; rows: Record<string, string>[] } {
  const text = source.replace(/^\uFEFF/, '');
  if (/^\s*</.test(text) || text.includes('\u0000') || text.includes('\uFFFD')) throw new Error('Expected CSV, received HTML, binary or undecodable text.');
  const matrix: string[][] = [];
  let row: string[] = [], cell = '', quoted = false, closedQuote = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') { quoted = false; closedQuote = true; }
      else cell += c;
    } else if (c === '"') {
      if (cell || closedQuote) throw new Error('Malformed CSV quoting.');
      quoted = true;
    } else if (c === ',' || c === '\n' || c === '\r') {
      row.push(cell); cell = ''; closedQuote = false;
      if (c !== ',') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        if (row.some(value => value.trim())) matrix.push(row);
        row = [];
      }
    } else {
      if (closedQuote) throw new Error('Unexpected text after a CSV quote.');
      cell += c;
    }
  }
  if (quoted) throw new Error('Unclosed CSV quote.');
  row.push(cell);
  if (row.some(value => value.trim())) matrix.push(row);
  const headers = matrix.shift()?.map(value => value.trim()) ?? [];
  if (!headers.length || headers.some(value => !value) || new Set(headers).size !== headers.length) throw new Error('CSV headers must be nonempty and unique.');
  if (!matrix.length) throw new Error('CSV has no records.');
  return { headers, rows: matrix.map(cells => {
    if (cells.length !== headers.length) throw new Error(`CSV column count mismatch: expected ${headers.length}, received ${cells.length}.`);
    return Object.fromEntries(headers.map((header, i) => [header, cells[i]]));
  }) };
}

export function decodeFoodCsv(bytes: Uint8Array, requiredHeaders: string[]): string {
  for (const encoding of ['utf-8', 'big5']) {
    try {
      const decoded = new TextDecoder(encoding, { fatal: true }).decode(bytes);
      const result = csvRows(decoded);
      if (requiredHeaders.every(header => result.headers.includes(header))) return decoded;
    } catch { /* Try another source encoding; validation below is fail-closed. */ }
  }
  throw new Error('CSV encoding or required columns do not match the official dataset schema.');
}

export function parseFoodNumber(value: string): { value: number | null; missing: boolean; malformed: boolean } {
  const trimmed = value.trim();
  if (!trimmed || /^(?:-|--|—|…|\.\.\.|NA|N\/A|NULL|X|－)$/i.test(trimmed)) return { value: null, missing: true, malformed: false };
  // Only grouped thousands or ordinary decimals; do not quietly parse arbitrary punctuation.
  const valid = /^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(trimmed);
  const parsed = valid ? Number(trimmed.replaceAll(',', '')) : NaN;
  return Number.isFinite(parsed) ? { value: parsed, missing: false, malformed: false } : { value: null, missing: false, malformed: true };
}

export function parseFoodPeriod(value: string, kind: 'month' | 'year'): { year: number; period: string } {
  const match = kind === 'month' ? value.trim().match(/^(\d{2,3})年\s*(\d{1,2})月$/) : value.trim().match(/^(\d{2,3})年$/);
  if (!match) throw new Error(`Invalid ROC ${kind} period: ${value}`);
  const year = Number(match[1]) + 1911;
  const month = kind === 'month' ? Number(match[2]) : undefined;
  if (year < 1912 || year > 2200 || month !== undefined && (month < 1 || month > 12)) throw new Error(`Out-of-range period: ${value}`);
  return { year, period: `${year}${month === undefined ? '' : `-${String(month).padStart(2, '0')}`}` };
}

export function convertFoodDataset(key: FoodDatasetKey, bytes: Uint8Array, acquisition: FoodAcquisition): FoodDataset {
  const spec = foodDatasetSpecs[key];
  if (acquisition.key !== key || acquisition.sha256 !== sha256(bytes)) throw new Error('Acquisition key or original CSV hash mismatch.');
  if (acquisition.sourceUrl !== `https://data.taipei/dataset/detail?id=${spec.id}` || acquisition.downloadUrl !== spec.downloadUrl) throw new Error('Acquisition source URLs do not match the configured official dataset.');
  if (!Number.isFinite(Date.parse(acquisition.retrievedAt)) || acquisition.sourceUpdatedAt !== null && !Number.isFinite(Date.parse(acquisition.sourceUpdatedAt))) throw new Error('Acquisition timestamps must be valid dates or explicitly unknown.');
  const decoded = decodeFoodCsv(bytes, spec.fields.map(field => field.source));
  const { rows } = csvRows(decoded);
  const quality: FoodDataset['quality'] = {
    importedRowCount: rows.length, malformedNumericCount: 0, missingValueCount: 0,
    duplicateRowCount: 0, invalidPeriodCount: 0, inconsistentRowCount: 0, coverageMismatch: false, notesZh: [], notesEn: [],
  };
  const note = (zh: string, en: string) => { quality.notesZh.push(zh); quality.notesEn.push(en); };
  const ids = new Set<string>();
  const identities = new Set<string>();
  let zeroPriceVolume = 0;
  const records: FoodDatasetRecord[] = rows.map(raw => {
    const values: FoodDatasetRecord['values'] = {};
    for (const field of spec.fields) {
      const source = raw[field.source];
      if (field.numeric) {
        const parsed = parseFoodNumber(source);
        values[field.key] = parsed.value;
        if (parsed.missing) quality.missingValueCount++;
        if (parsed.malformed) quality.malformedNumericCount++;
      } else {
        values[field.key] = source.trim();
        if (!source.trim()) quality.missingValueCount++;
      }
    }
    const id = `${key}_${sha256(Buffer.from(JSON.stringify(raw))).slice(0, 16)}`;
    if (ids.has(id)) throw new Error('Duplicate source row; refusing to publish duplicate records.');
    ids.add(id);
    const period = spec.period ? parseFoodPeriod(raw['統計期'], spec.period) : undefined;
    if (period) values.period = period.period;
    // Extract only an explicit Taipei district token. Preserve city-name variants/typos in raw addresses.
    const district = key === 'food-business-counts' ? String(values.district) : String(values.address ?? '').match(/(松山區|信義區|大安區|中山區|中正區|大同區|萬華區|文山區|南港區|內湖區|士林區|北投區)/)?.[1];
    if (district && key !== 'food-business-counts') values.district = district;
    const identity = period?.period ?? (key === 'food-business-counts' ? district : raw['序號']?.trim() || raw['編號']?.trim() || id);
    if (!identity || identities.has(identity)) throw new Error(`Duplicate or missing source identity: ${identity}`);
    identities.add(identity);
    if (key === 'food-supply') {
      for (const food of ['chicken', 'duck', 'fish', 'vegetables', 'fruit']) {
        if (values[`${food}Volume`] === 0 && values[`${food}Price`] === 0) zeroPriceVolume++;
      }
    }
    if (key === 'food-hygiene-statistics') {
      const v = (name: string) => typeof values[name] === 'number' ? values[name] as number : null;
      const total = v('inspected'), checks = v('checks'), tests = v('tests');
      const noncompliant = v('noncompliant'), ncChecks = v('noncompliantChecks'), ncTests = v('noncompliantTests'), rate = v('noncomplianceRate');
      const inconsistent = total !== null && checks !== null && tests !== null && total !== checks + tests
        || noncompliant !== null && ncChecks !== null && ncTests !== null && noncompliant !== ncChecks + ncTests
        || total !== null && noncompliant !== null && noncompliant > total
        || checks !== null && ncChecks !== null && ncChecks > checks
        || tests !== null && ncTests !== null && ncTests > tests
        || rate !== null && rate > 100
        || total !== null && total > 0 && noncompliant !== null && rate !== null && Math.abs(100 * noncompliant / total - rate) > 0.015;
      if (inconsistent) quality.inconsistentRowCount++;
    }
    return { id, ...period, ...(district ? { district } : {}), values, raw };
  });
  if (spec.period) {
    records.sort((a, b) => a.period!.localeCompare(b.period!));
    const ordinal = (record: FoodDatasetRecord) => spec.period === 'year' ? record.year! : record.year! * 12 + Number(record.period!.slice(5)) - 1;
    let gaps = 0;
    for (let i = 1; i < records.length; i++) gaps += Math.max(0, ordinal(records[i]) - ordinal(records[i - 1]) - 1);
    if (gaps) note(`時間序列缺少 ${gaps} 個期間；不補值或推估。`, `${gaps} periods are missing; no values are interpolated or estimated.`);
  }
  if (spec.kind === 'directory') {
    const withoutDistrict = records.filter(record => !record.district).length;
    if (withoutDistrict) note(`有 ${withoutDistrict} 筆地址未記載可辨識的行政區；保留於全部與搜尋結果，不依街道推測行政區。`, `${withoutDistrict} addresses have no explicit recognizable district. They remain in all/search results; districts are not inferred from street names.`);
  }
  if (zeroPriceVolume) note(`有 ${zeroPriceVolume} 個品項期間同時記載零交易量與零價格；保留原值，不代表免費或可購得。`, `${zeroPriceVolume} commodity-period pairs report both zero volume and zero price. Source zeros are retained; they do not mean free products or availability.`);
  if (key === 'food-business-counts') {
    const totals = records.filter(record => record.district === '總計');
    const districts = records.filter(record => record.district !== '總計');
    if (totals.length !== 1 || districts.some(record => !record.district || !record.district.endsWith('區'))) throw new Error('Expected one city total and named district rows.');
    const counts = districts.map(record => record.values.count);
    if (counts.every(value => typeof value === 'number') && typeof totals[0].values.count === 'number'
      && counts.reduce<number>((sum, value) => sum + (value as number), 0) !== totals[0].values.count) quality.inconsistentRowCount++;
    note('全市總計與行政區為不同層級；不把總計再加入各區合計。合併類別包含住宿業。', 'City totals and district rows are different aggregation levels; never add the total to districts. The combined sector includes accommodation.');
  }
  if (key === 'food-hygiene-statistics') note('違規原因不強制加總為不符總件數；分類可能重疊或隨年改變。統計不是隨機抽樣，不能推估全市食品風險。', 'Reason categories are not forced to sum to the noncompliance total; they may overlap or change over time. Inspections are not a random sample and cannot estimate citywide food risk.');
  if (acquisition.localInput) note('這次匯入來自本地檔案，未連線確認來源更新時間。', 'This acquisition used a local file; the source update time was not verified online.');
  if (quality.malformedNumericCount) note(`有 ${quality.malformedNumericCount} 個異常數值，呈現為缺值並保留來源。`, `${quality.malformedNumericCount} malformed numeric cells are shown as missing, with originals retained.`);
  if (quality.missingValueCount) note(`有 ${quality.missingValueCount} 個空白或缺值標記；未轉成零。`, `${quality.missingValueCount} blank or missing-marker cells are retained as missing, not zero.`);
  if (quality.inconsistentRowCount) note(`有 ${quality.inconsistentRowCount} 筆來源總計或比率不一致；未修正來源值。`, `${quality.inconsistentRowCount} rows have inconsistent source totals or rates; source values are not corrected.`);
  const coverageStart = spec.period ? records[0].period! : key === 'food-business-counts' ? acquisition.advertisedCoverageStart : null;
  const coverageEnd = spec.period ? records.at(-1)!.period! : key === 'food-business-counts' ? acquisition.advertisedCoverageEnd : null;
  const comparable = (value: string) => spec.period === 'year' ? value.slice(0, 4) : spec.period === 'month' ? value.slice(0, 7) : value;
  quality.coverageMismatch = Boolean(coverageEnd && acquisition.advertisedCoverageEnd && comparable(coverageEnd) !== comparable(acquisition.advertisedCoverageEnd));
  if (quality.coverageMismatch) note('檔案實際期間與目錄標示迄日不同；畫面期間依檔案內容。', 'Actual file coverage differs from the catalogue end date; displayed periods follow the file contents.');
  if (key === 'food-business-counts') {
    const period = coverageStart?.slice(0, 7);
    if (period) records.forEach(record => { record.period = period; record.year = Number(period.slice(0, 4)); });
    else note('來源未提供可確認的統計期間，僅顯示未定期快照。', 'A confirmed reporting period is unavailable; this is an undated snapshot.');
  }
  const { id: _id, downloadUrl: _url, fields, period: _period, ...display } = spec;
  return {
    key, ...display, columns: fields.map(({ source: _source, ...column }) => column), records,
    provenance: {
      sourceUrl: acquisition.sourceUrl, downloadUrl: acquisition.downloadUrl,
      acquisitionMethod: acquisition.localInput ? 'local-file' : 'official-download',
      sourceUpdatedAt: acquisition.sourceUpdatedAt, sourceUpdateKind: acquisition.sourceUpdateKind,
      retrievedAt: acquisition.retrievedAt, sha256: acquisition.sha256,
      coverageStart, coverageEnd, coverageBasis: spec.period ? 'file-periods' : key === 'food-business-counts' ? 'catalogue' : 'not-applicable',
      advertisedCoverageEnd: acquisition.advertisedCoverageEnd,
    }, quality,
  };
}
