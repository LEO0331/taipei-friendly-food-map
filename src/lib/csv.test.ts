import assert from 'node:assert/strict';
import test from 'node:test';
import { csvCell } from './csv';

test('CSV treats formula-like text and leading spreadsheet control characters as literal', () => {
  for (const value of ['=', '+', '-', '@', '＝', '＋', '－', '＠', ' \u200b=', '\t', '\r', '\n']) {
    assert.equal(csvCell(value), `"'${value}"`);
  }
});

test('CSV preserves numbers, empty fields, quoted text and provenance objects', () => {
  assert.equal(csvCell(-3.5), '"-3.5"');
  assert.equal(csvCell(0), '"0"');
  assert.equal(csvCell(null), '""');
  assert.equal(csvCell('農場, "台北"\n地址'), '"農場, ""台北""\n地址"');
  assert.equal(csvCell({ name: 'Taipei' }), '"{""name"":""Taipei""}"');
});
