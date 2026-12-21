import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/tokens.css', import.meta.url), 'utf8');
const theme = readFileSync(new URL('../src/theme.css', import.meta.url), 'utf8');
const val = (n) => css.match(new RegExp(`${n}:\\s*([^;]+);`))?.[1].trim();

const L = (h) => {
  const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => { const [x, y] = [L(a), L(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

test('valores observados do SOT preservados', () => {
  assert.equal(val('--color-bg'), '#FCFCFC');
  assert.equal(val('--color-text'), '#111112');
  assert.equal(val('--color-action'), '#005AC0');
  assert.equal(val('--color-field'), '#F0F0F0');
});

test('DS-1/DS-2 presentes e AA sobre o fundo', () => {
  for (const n of ['--color-danger', '--color-warning']) assert.ok(ratio(val(n), val('--color-bg')) >= 4.5, n);
  assert.ok(ratio(val('--color-action'), val('--color-bg')) >= 4.5);
  assert.ok(ratio(val('--color-text'), val('--color-bg')) >= 4.5);
});

test('theme.css mapeia todo token referenciado', () => {
  const refs = [...theme.matchAll(/var\((--[a-z0-9-]+)\)/g)].map((m) => m[1]);
  const defs = new Set([...css.matchAll(/(?:^|[;{\s])(--[a-z0-9-]+)\s*:/g)].map((m) => m[1]));
  const missing = [...new Set(refs)].filter((r) => !defs.has(r) && !r.startsWith('--tw-'));
  assert.deepEqual(missing, []);
});
