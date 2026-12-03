import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { convertFoodDataset, foodDatasetKey, type FoodAcquisition } from './foodDatasetPipeline';

const key = foodDatasetKey(process.argv[2]);
if (process.argv.length !== 3) throw new Error('Usage: convertFoodDataset.ts <key>');
const directory = path.join('data/raw/food-expansion', key);
const bytes = await readFile(path.join(directory, 'source.csv'));
const acquisition = JSON.parse(await readFile(path.join(directory, 'acquisition.json'), 'utf8')) as FoodAcquisition;
const dataset = convertFoodDataset(key, bytes, acquisition);
await mkdir('public/data/food-expansion', { recursive: true });
await writeFile(`public/data/food-expansion/${key}.json`, `${JSON.stringify(dataset, null, 2)}\n`);
console.log(JSON.stringify({ key, rows: dataset.records.length, coverage: [dataset.provenance.coverageStart, dataset.provenance.coverageEnd], quality: dataset.quality }, null, 2));
