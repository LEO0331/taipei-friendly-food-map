import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [react(), {
    name: 'offline-build-assets',
    apply: 'build',
    async writeBundle(options, bundle) {
      const outputDir = options.dir ?? 'dist';
      const evidence = await readdir(resolve(outputDir, 'data/policy-11'), { recursive: true, withFileTypes: true });
      const unsafeEvidence = evidence.find(entry => !entry.isDirectory() &&
        (!entry.isFile() || !/\.(?:json|csv|html\.txt)$/.test(entry.name)));
      if (unsafeEvidence) throw new Error(`Unsafe Policy 11 file in build output: ${unsafeEvidence.name}`);
      const workerPath = resolve(outputDir, 'sw.js');
      const worker = await readFile(workerPath, 'utf8');
      const assets = Object.keys(bundle).filter(name => /\.(js|css)$/.test(name)).sort();
      await writeFile(workerPath, worker.replace('const BUILD_ASSETS = [];', `const BUILD_ASSETS = ${JSON.stringify(assets)};`));
    },
  }],
});
