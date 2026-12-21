import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build, findBundle, parseTokens } from '../build.mjs';
import { readFileSync } from 'node:fs';

const css = readFileSync(findBundle(), 'utf8');
const { light, dark } = parseTokens(css);

test('valores do README do handoff batem com o bundle', () => {
  assert.equal(light['--color-accent-600'], '#0071e3');
  assert.equal(light['--color-accent-700'], '#06c');
  assert.equal(light['--color-success'], '#248a3d');
  assert.equal(light['--color-warning'], '#b25000');
  assert.equal(light['--color-danger'], '#d70015');
  assert.equal(dark['--color-bg'], '#000');
  assert.equal(dark['--color-text'], '#f5f5f7');
  assert.equal(dark['--color-success'], '#30d158');
});

test('saída nativa tem cores resolvidas e números', async () => {
  const files = build();
  const dir = new URL('../dist/', import.meta.url);
  const mod = await import(`data:text/javascript;base64,${Buffer.from(files['native.js']).toString('base64')}`);
  assert.equal(mod.light.color.accent, '#0071e3');
  assert.equal(mod.dark.color.bg, '#000000');
  assert.equal(mod.light.color.divider, '#1d1d1f29');
  assert.equal(mod.dark.color.divider, '#f5f5f73d');
  assert.equal(mod.light.space['4'], 16);
  assert.equal(mod.light.radius.md, 12);
  assert.equal(mod.mobile.touch.default, 48);
  assert.ok(!JSON.stringify(mod).includes('var('), 'sem var() não resolvido');
  assert.ok(dir);
});

test('contraste do texto sobre o fundo >= 4.5 nos dois temas', () => {
  const lum = (hex) => {
    const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  const files = build();
  const grab = (t, k) => files['native.js'].split(`export const ${t} =`)[1].match(new RegExp(`"${k}": "(#[0-9a-f]{6})`))[1];
  for (const t of ['light', 'dark']) assert.ok(ratio(grab(t, 'text'), grab(t, 'bg')) >= 4.5, t);
});
