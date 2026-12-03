import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';

test('actual worker activation removes only legacy food caches and retains every foreign cache', async () => {
  const handlers = {};
  const deleted = [];
  const keys = ['taipei-friendly-food-map-v1', 'taipei-friendly-food-map-v11', 'taipei-friendly-food-map-v12',
    'taipei-friendly-food-map-v13', 'taipei-friendly-food-map-v14', 'taipei-friendly-food-map-v15', 'taipei-friendly-food-map-vendor', 'taipei-crash-map-v5',
    'taipei-safety-map-v3', 'portfolio-v4', 'unrelated-cache', ''];
  let claimed = false;
  runInNewContext(readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8'), {
    URL,
    self: { registration: { scope: 'https://example.test/taipei-friendly-food-map/' },
      addEventListener: (name, handler) => { handlers[name] = handler; },
      clients: { claim: async () => { claimed = true; } } },
    caches: { keys: async () => keys, delete: async key => { deleted.push(key); return true; } },
  });
  let completion;
  handlers.activate({ waitUntil: promise => { completion = promise; } });
  await completion;
  assert.deepEqual(deleted, ['taipei-friendly-food-map-v1', 'taipei-friendly-food-map-v11',
    'taipei-friendly-food-map-v12', 'taipei-friendly-food-map-v13', 'taipei-friendly-food-map-v14']);
  assert.equal(claimed, true);
});

test('offline navigation and data only fall back to the food map cache', async () => {
  const handlers = {};
  const origin = 'https://example.test';
  const scope = origin + '/taipei-friendly-food-map/';
  const requests = [];
  runInNewContext(readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8'), {
    URL,
    self: {
      registration: { scope },
      location: { origin },
      addEventListener: (name, handler) => { handlers[name] = handler; },
    },
    caches: {
      open: async name => {
        assert.equal(name, 'taipei-friendly-food-map-v15');
        return { match: async request => {
          requests.push(request.url ?? request);
          return request === '/taipei-friendly-food-map/index.html' ? 'cached shell' : undefined;
        } };
      },
    },
    fetch: async () => { throw new Error('offline'); },
  });
  const request = (path, mode) => new Promise(resolve => handlers.fetch({
    request: { method: 'GET', url: scope + path, mode },
    respondWith: resolve,
  }));
  assert.equal(await request('missing-page', 'navigate'), 'cached shell');
  assert.equal(await request('data/missing.json', 'same-origin'), undefined);
  assert.deepEqual(requests, [scope + 'missing-page', '/taipei-friendly-food-map/index.html', scope + 'data/missing.json']);
});
