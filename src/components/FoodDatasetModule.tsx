import { useEffect, useMemo, useState } from 'react';
import type { FoodDataset, FoodDatasetColumn, FoodDatasetKey, FoodDatasetRecord } from '../data/foodDatasetTypes';
import { csvCell } from '../lib/csv';
import type { Language } from '../types';
import '../styles/foodDatasets.css';

type Props = { datasetKey: FoodDatasetKey; language: Language };
const PAGE_SIZE = 25;
const isTotal = (record: FoodDatasetRecord) => record.district === '總計';
const numericValue = (record: FoodDatasetRecord, column?: FoodDatasetColumn) => {
  const value = column ? record.values[column.key] : null;
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
};
const addressOf = (record: FoodDatasetRecord) => record.raw['地址'] || Object.entries(record.raw).find(([key]) => key.includes('地址'))?.[1] || '';

/** Null values split the line, so unavailable observations are never drawn as zero. */
function Trend({ records, column, zh }: { records: FoodDatasetRecord[]; column: FoodDatasetColumn; zh: boolean }) {
  const values = records.map(record => numericValue(record, column));
  const numbers = values.filter((value): value is number => value !== null);
  if (!numbers.length) return <p>{zh ? '此指標沒有可顯示的數值。' : 'No values are available for this measure.'}</p>;
  const minimum = Math.min(0, ...numbers);
  const maximum = Math.max(1, ...numbers);
  const monthly = records.some(record => /^\d{4}-\d{2}/.test(record.period || ''));
  const ordinals = records.map((record, index) => {
    const match = /^(\d{4})(?:-(\d{2}))?/.exec(record.period || String(record.year || ''));
    if (!match) return index;
    return monthly ? Number(match[1]) * 12 + Number(match[2] || 1) - 1 : Number(match[1]);
  });
  const firstOrdinal = ordinals[0];
  const ordinalSpan = Math.max(1, ordinals.at(-1)! - firstOrdinal);
  const x = (index: number) => 54 + (ordinals[index] - firstOrdinal) / ordinalSpan * 678;
  const y = (value: number) => 194 - (value - minimum) / (maximum - minimum) * 160;
  const segments: string[] = [];
  let segment: string[] = [];
  values.forEach((value, index) => {
    if (index > 0 && ordinals[index] - ordinals[index - 1] > 1) {
      if (segment.length) segments.push(segment.join(' '));
      segment = [];
    }
    if (value === null) { if (segment.length) segments.push(segment.join(' ')); segment = []; }
    else segment.push(`${x(index)},${y(value)}`);
  });
  if (segment.length) segments.push(segment.join(' '));
  const name = zh ? column.labelZh : column.labelEn;
  const unit = (zh ? column.unitZh : column.unitEn) || '';
  return <figure className="food-dataset-trend food-dataset-chart">
    <figcaption>{name}{unit ? ` (${unit})` : ''}</figcaption>
    <svg viewBox="0 0 760 236" role="img" aria-label={zh ? `${name}趨勢；完整數值請見下方紀錄表。缺值不連線。` : `${name} trend. Full values are in the records table below. Missing values break the line.`}>
      <line x1="54" y1="194" x2="732" y2="194" className="food-dataset-axis" />
      <line x1="54" y1="34" x2="54" y2="194" className="food-dataset-axis" />
      <text x="48" y="38" textAnchor="end">{maximum.toLocaleString()}</text>
      <text x="48" y="198" textAnchor="end">{minimum.toLocaleString()}</text>
      {segments.map((points, index) => points.includes(' ') ? <polyline key={index} points={points} className="food-dataset-line" /> : <circle key={index} cx={Number(points.split(',')[0])} cy={Number(points.split(',')[1])} r="4" className="food-dataset-point" />)}
      <text x="54" y="220">{records[0]?.period || records[0]?.year}</text>
      {records.length > 1 && <text x="732" y="220" textAnchor="end">{records.at(-1)?.period || records.at(-1)?.year}</text>}
    </svg>
    <p>{zh ? '依來源期間排列；缺值以破折號呈現，不補為零。完整數值可查閱或匯出下方紀錄。' : 'Ordered by source period. Missing values appear as a dash and are not replaced with zero. View or export full values below.'}</p>
  </figure>;
}

export function FoodDatasetModule({ datasetKey, language }: Props) {
  const zh = language === 'zh';
  const label = (chinese: string, english: string) => zh ? chinese : english;
  const [data, setData] = useState<FoodDataset>();
  const [state, setState] = useState<'loading' | 'loaded' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState('');
  const [district, setDistrict] = useState('');
  const [startYear, setStartYear] = useState('');
  const [endYear, setEndYear] = useState('');
  const [metricKey, setMetricKey] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const controller = new AbortController();
    setState('loading');
    setData(undefined);
    fetch(`${import.meta.env.BASE_URL}data/food-expansion/${datasetKey}.json`, { signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error(`HTTP ${response.status}`); return response.json(); })
      .then((result: FoodDataset) => {
        if (result.key !== datasetKey || !Array.isArray(result.records) || !Array.isArray(result.columns) || !result.provenance || !result.quality) throw new Error('Invalid dataset');
        if (!controller.signal.aborted) { setData(result); setState('loaded'); }
      })
      .catch(() => { if (!controller.signal.aborted) setState('error'); });
    return () => controller.abort();
  }, [attempt, datasetKey]);

  useEffect(() => { setPage(1); }, [query, district, startYear, endYear, datasetKey]);
  const years = useMemo(() => [...new Set(data?.records.flatMap(record => record.year === undefined ? [] : [record.year]) || [])].sort((a, b) => a - b), [data]);
  const districts = useMemo(() => [...new Set(data?.records.map(record => record.district).filter((value): value is string => !!value && value !== '總計') || [])].sort((a, b) => a.localeCompare(b, 'zh-Hant')), [data]);
  const numericColumns = data?.columns.filter(column => column.numeric) || [];
  const metric = numericColumns.find(column => column.key === metricKey) || numericColumns[0];
  const filtered = useMemo(() => (data?.records || []).filter(record =>
    (!district || record.district === district) &&
    (!startYear || record.year !== undefined && record.year >= Number(startYear)) &&
    (!endYear || record.year !== undefined && record.year <= Number(endYear)) &&
    (!query.trim() || Object.values(record.raw).join(' ').toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())),
  ), [data, district, startYear, endYear, query]);
  const chronological = useMemo(() => [...filtered].sort((a, b) => (a.period || String(a.year || '')).localeCompare(b.period || String(b.year || ''))), [filtered]);
  const businessCounts = datasetKey === 'food-business-counts';
  const comparison = businessCounts ? filtered.filter(record => !isTotal(record)) : [];
  const cityTotal = businessCounts ? data?.records.find(isTotal) : undefined;
  const latest = businessCounts ? cityTotal : chronological.at(-1);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pages);
  const displayed = (data?.kind === 'statistics' && !businessCounts ? [...chronological].reverse() : filtered).slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const format = (value: string | number | null | undefined) => value === null || value === undefined || value === '' ? '—' : typeof value === 'number' ? value.toLocaleString(zh ? 'zh-TW' : 'en-US', { maximumFractionDigits: 3 }) : value;
  const columnLabel = (column: FoodDatasetColumn) => `${zh ? column.labelZh : column.labelEn}${(zh ? column.unitZh : column.unitEn) ? ` (${zh ? column.unitZh : column.unitEn})` : ''}`;
  const time = (value: string | null) => {
    if (!value) return label('來源未提供', 'Not supplied by source');
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleString(zh ? 'zh-TW' : 'en-GB', { timeZone: 'Asia/Taipei' });
  };
  const reset = () => { setQuery(''); setDistrict(''); setStartYear(''); setEndYear(''); setMetricKey(''); setPage(1); };
  const download = () => {
    if (!data) return;
    const headers = [...data.columns.map(columnLabel), label('統計期間', 'Reporting period'), label('期間依據', 'Coverage basis'), label('涵蓋期間起', 'Coverage start'), label('涵蓋期間迄', 'Coverage end'), label('來源原始欄位', 'Original source fields'), label('資料來源', 'Source'), label('下載來源', 'Download source'), label('來源更新時間', 'Source update'), label('來源更新時間種類', 'Source update type'), label('擷取方式', 'Acquisition method'), label('本地擷取時間', 'Retrieved at'), 'SHA-256'];
    const rows = filtered.map(record => [...data.columns.map(column => record.values[column.key]), record.period, data.provenance.coverageBasis, data.provenance.coverageStart, data.provenance.coverageEnd, record.raw, data.provenance.sourceUrl, data.provenance.downloadUrl, data.provenance.sourceUpdatedAt, data.provenance.sourceUpdateKind, data.provenance.acquisitionMethod, data.provenance.retrievedAt, data.provenance.sha256]);
    const csv = [headers, ...rows].map(row => row.map(csvCell).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${datasetKey}-filtered.csv`;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  if (state === 'loading') return <section className="food-dataset-module" aria-busy="true"><p role="status">{label('正在載入資料…', 'Loading data…')}</p></section>;
  if (state === 'error' || !data) return <section className="food-dataset-module"><p role="alert">{label('資料暫時無法載入。請確認網路連線後重試。', 'Data could not be loaded. Check your connection and try again.')}</p><button type="button" onClick={() => setAttempt(value => value + 1)}>{label('重試', 'Retry')}</button></section>;

  return <section className="food-dataset-module" data-food-dataset={datasetKey} data-dataset-key={datasetKey}>
    <header className="module-header"><p>{label(data.kind === 'statistics' ? '臺北食品統計' : '臺北飲食與設施', data.kind === 'statistics' ? 'Taipei food statistics' : 'Taipei food & facilities')}</p><h2>{zh ? data.titleZh : data.titleEn}</h2><span>{zh ? data.descriptionZh : data.descriptionEn}</span></header>
    {businessCounts && <p className="food-dataset-notice">{label('本資料的分類為「住宿及餐飲業」，包含住宿業，不能當作餐廳家數。全市總計與各行政區分開呈現，不重複加總。CSV 未提供日期，統計期間依官方目錄記載。', 'The source category is accommodation and food services, including accommodation businesses. These are not restaurant counts. The city total is shown separately from district figures. The CSV has no date field; the reporting period comes from the official catalogue.')}</p>}
    {datasetKey === 'night-market-toilets' && <p className="food-dataset-notice">{label('時間與公休日為來源紀錄；結束時間早於開放時間時，可能跨越午夜。此頁不推算目前開放狀態，請於到訪前確認。', 'Hours and rest days are source records. A closing time earlier than the opening time may span midnight. This page does not infer current opening status; confirm before visiting.')}</p>}
    <div className="food-dataset-filters">
      {data.kind === 'directory' && <label>{label('搜尋名稱、地址或夜市', 'Search names, addresses or markets')}<input value={query} onChange={event => setQuery(event.target.value)} type="search" /></label>}
      {districts.length > 0 && <label>{label('行政區', 'District')}<select name="district" value={district} onChange={event => setDistrict(event.target.value)}><option value="">{label('全部行政區', 'All districts')}</option>{districts.map(value => <option key={value}>{value}</option>)}</select></label>}
      {years.length > 1 && <><label>{label('起始年度（西元）', 'From year (CE)')}<select name="startYear" value={startYear} onChange={event => setStartYear(event.target.value)}><option value="">{label('最早', 'Earliest')}</option>{years.map(value => <option key={value}>{value}</option>)}</select></label><label>{label('結束年度（西元）', 'To year (CE)')}<select name="endYear" value={endYear} onChange={event => setEndYear(event.target.value)}><option value="">{label('最新', 'Latest')}</option>{years.map(value => <option key={value}>{value}</option>)}</select></label></>}
      {numericColumns.length > 1 && <label>{label('顯示指標', 'Measure')}<select name="metric" value={metric?.key || ''} onChange={event => setMetricKey(event.target.value)}>{numericColumns.map(column => <option key={column.key} value={column.key}>{columnLabel(column)}</option>)}</select></label>}
      <button type="button" onClick={reset}>{label('重設篩選', 'Reset filters')}</button>
    </div>
    {startYear && endYear && Number(startYear) > Number(endYear) && <p role="status">{label('起始年度晚於結束年度，請調整範圍。', 'The start year is later than the end year. Adjust the range.')}</p>}
    <div className="summary-grid food-dataset-summary">
      <article className="summary-tile"><span>{label('符合篩選紀錄', 'Matching records')}</span><strong>{filtered.length.toLocaleString()}</strong></article>
      {metric && <article className="summary-tile"><span>{businessCounts ? label('全市總計（不隨行政區篩選）', 'City total (all districts)') : label('篩選範圍最新一期', 'Latest period in selection')}{latest?.period ? ` · ${latest.period}` : ''}</span><strong>{format(latest ? numericValue(latest, metric) : null)}</strong><small>{columnLabel(metric)}</small></article>}
      <article className="summary-tile"><span>{data.provenance.coverageBasis === 'catalogue' ? label('目錄記載統計期間', 'Catalogue reporting period') : label('來源實際涵蓋期間', 'Actual source coverage')}</span><strong className="food-dataset-coverage">{data.provenance.coverageBasis === 'not-applicable' ? label('名冊／無觀測期間', 'Directory / no observation period') : data.provenance.coverageStart || '—'}{data.provenance.coverageEnd && data.provenance.coverageEnd !== data.provenance.coverageStart ? ` – ${data.provenance.coverageEnd}` : ''}</strong></article>
    </div>
    {data.kind === 'statistics' && metric && filtered.length > 0 && (businessCounts ? <section className="food-dataset-comparison food-dataset-chart"><h3>{label('各行政區比較', 'District comparison')}</h3><p>{columnLabel(metric)}</p>{comparison.map(record => {
      const value = numericValue(record, metric);
      const maximum = Math.max(1, ...comparison.map(row => numericValue(row, metric) || 0));
      return <div className="food-dataset-bar-row" key={record.id}><span>{record.district}</span><div aria-hidden="true"><i style={{ width: `${value === null ? 0 : value / maximum * 100}%` }} /></div><strong>{format(value)}</strong></div>;
    })}</section> : <Trend records={chronological} column={metric} zh={zh} />)}
    <section className="food-dataset-records"><div className="food-dataset-section-heading"><h3>{label('詳細紀錄', 'Detailed records')}</h3><button type="button" onClick={download} disabled={!filtered.length}>{label('匯出篩選資料 CSV', 'Export filtered CSV')}</button></div>
      {!filtered.length ? <p className="empty-state" role="status">{data.records.length ? label('沒有符合篩選的紀錄。', 'No records match your filters.') : label('來源目前沒有紀錄。', 'The source currently contains no records.')}</p> : <>
        <div className="food-dataset-table-wrap" tabIndex={0} role="region" aria-label={label('資料表，可水平捲動', 'Records table, scroll horizontally')}><table className="food-dataset-table"><caption>{zh ? data.titleZh : data.titleEn} · {label('第', 'Page')} {currentPage} / {pages}</caption><thead><tr>{data.columns.map(column => <th scope="col" key={column.key}>{columnLabel(column)}</th>)}{data.kind === 'directory' && <th scope="col">{label('地址查詢', 'Address search')}</th>}</tr></thead><tbody>{displayed.map(record => <tr key={record.id} className={isTotal(record) ? 'food-dataset-total' : undefined}>{data.columns.map(column => <td key={column.key}>{format(record.values[column.key])}</td>)}{data.kind === 'directory' && <td>{addressOf(record) ? <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressOf(record))}`} target="_blank" rel="noopener noreferrer">{label('在地圖搜尋地址', 'Search address on map')}</a> : '—'}</td>}</tr>)}</tbody></table></div>
        <nav className="food-dataset-pagination" aria-label={label('紀錄分頁', 'Record pages')}><button type="button" disabled={currentPage <= 1} onClick={() => setPage(value => Math.max(1, value - 1))}>{label('上一頁', 'Previous')}</button><span aria-live="polite">{label(`第 ${currentPage} 頁，共 ${pages} 頁；每頁 ${PAGE_SIZE} 筆`, `Page ${currentPage} of ${pages}; ${PAGE_SIZE} records per page`)}</span><button type="button" disabled={currentPage >= pages} onClick={() => setPage(value => Math.min(pages, value + 1))}>{label('下一頁', 'Next')}</button></nav>
      </>}
    </section>
    <footer className="food-dataset-provenance">
      <h3>{label('資料來源與解讀', 'Source & interpretation')}</h3>
      <p><a href={data.provenance.sourceUrl} target="_blank" rel="noopener noreferrer">{label('臺北市資料大平臺：官方資料集', 'Taipei Open Data: official dataset')}</a></p>
      <dl>
        <div><dt>{label('擷取方式', 'Acquisition method')}</dt><dd>{data.provenance.acquisitionMethod === 'local-file' ? label('本地提供的 CSV（未驗證線上來源版本）', 'Locally supplied CSV (online source edition not verified)') : label('官方來源下載', 'Official source download')}</dd></div>
        <div><dt>{data.provenance.sourceUpdateKind === 'resource' ? label('來源檔案更新（臺北時間）', 'Source file updated (Taipei time)') : label('來源目錄更新（臺北時間）', 'Source catalogue updated (Taipei time)')}</dt><dd>{data.provenance.sourceUpdatedAt ? <time dateTime={data.provenance.sourceUpdatedAt}>{time(data.provenance.sourceUpdatedAt)}</time> : time(null)}</dd></div>
        <div><dt>{label('本地擷取（臺北時間）', 'Retrieved locally (Taipei time)')}</dt><dd><time dateTime={data.provenance.retrievedAt}>{time(data.provenance.retrievedAt)}</time></dd></div>
        <div><dt>{label('匯入筆數', 'Imported records')}</dt><dd>{data.quality.importedRowCount.toLocaleString()}</dd></div>
      </dl>
      {data.quality.coverageMismatch && <p className="food-dataset-notice">{label(`來源目錄記載截止期間為 ${data.provenance.advertisedCoverageEnd || '未提供'}；下載資料實際截止期間為 ${data.provenance.coverageEnd || '未提供'}。本頁依實際紀錄呈現。`, `The catalogue advertises coverage through ${data.provenance.advertisedCoverageEnd || 'not supplied'}; the downloaded records extend through ${data.provenance.coverageEnd || 'not supplied'}. This page uses the actual records.`)}</p>}
      <p>{label('來源目錄更新不等於資料觀測日期。缺值顯示為「—」，來源記載的零值仍保留為零。', 'Catalogue updates are distinct from observation dates. Missing values appear as —; reported zeros remain zero.')}</p>
      <details><summary>{label('資料品質檢查', 'Data quality checks')}</summary><dl>{[
        [label('缺漏數值', 'Missing values'), data.quality.missingValueCount],
        [label('無法辨識的數值', 'Unrecognized numeric values'), data.quality.malformedNumericCount],
        [label('重複紀錄', 'Duplicate records'), data.quality.duplicateRowCount],
        [label('無法辨識的期間', 'Unrecognized periods'), data.quality.invalidPeriodCount],
        [label('數值一致性異常', 'Consistency flags'), data.quality.inconsistentRowCount],
      ].map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl></details>
      <ul>{(zh ? data.quality.notesZh : data.quality.notesEn).map((note, index) => <li key={index}>{note}</li>)}</ul>
      {data.kind === 'directory' && <p>{label('地圖連結僅以來源地址搜尋；並非官方座標或入口位置，也不保證目前營業、設施可用、衛生或服務狀態。', 'Map links search source addresses; they are not official coordinates or entrance locations and do not establish current operation, availability, hygiene or service status.')}</p>}
    </footer>
  </section>;
}
