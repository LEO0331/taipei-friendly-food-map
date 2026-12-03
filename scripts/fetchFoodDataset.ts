import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { catalogueMetadata, decodeFoodCsv, foodDatasetKey, foodDatasetSpecs, sha256, type FoodAcquisition } from './foodDatasetPipeline';

const key = foodDatasetKey(process.argv[2]);
const spec = foodDatasetSpecs[key];
const sourceUrl = `https://data.taipei/dataset/detail?id=${spec.id}`;
const args = process.argv.slice(3);
if (args.length && (args.length !== 2 || args[0] !== '--local')) throw new Error('Usage: fetchFoodDataset.ts <key> [--local <CSV path>]');
const directory = path.join('data/raw/food-expansion', key);
const local = args[0] === '--local' ? args[1] : undefined;
const get = async (url: string) => {
  const response = await fetch(url, { signal: AbortSignal.timeout(60000) });
  if (!response.ok) throw new Error(`Official source returned HTTP ${response.status}: ${url}`);
  return new Uint8Array(await response.arrayBuffer());
};
// Fetch one selected dataset at a time. Validate all bytes before replacing its prior acquisition.
const bytes = local ? await readFile(local) : await get(spec.downloadUrl);
decodeFoodCsv(bytes, spec.fields.map(field => field.source));
const catalogue = local ? null : await get(sourceUrl);
const metadata = catalogue ? catalogueMetadata(new TextDecoder('utf-8', { fatal: true }).decode(catalogue), spec.downloadUrl) : {
  sourceUpdatedAt: null, sourceUpdateKind: spec.period ? 'catalogue' as const : 'resource' as const,
  advertisedCoverageStart: null, advertisedCoverageEnd: null,
};
const acquisition: FoodAcquisition = {
  key, sourceUrl, downloadUrl: spec.downloadUrl, retrievedAt: new Date().toISOString(), sha256: sha256(bytes), ...metadata,
  ...(local ? { localInput: true } : {}),
};
await mkdir(directory, { recursive: true });
await writeFile(path.join(directory, 'source.csv'), bytes);
if (catalogue) await writeFile(path.join(directory, 'catalogue.html'), catalogue);
await writeFile(path.join(directory, 'acquisition.json'), `${JSON.stringify(acquisition, null, 2)}\n`);
console.log(`Fetched ${key}: ${bytes.length} original CSV bytes; source ${metadata.sourceUpdateKind} update ${metadata.sourceUpdatedAt ?? 'unknown'}.`);
