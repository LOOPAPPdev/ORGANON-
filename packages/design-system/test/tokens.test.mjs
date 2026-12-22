import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadSources, org, valueMap, resolveValue, parseColor, contrast, LEVELS, TOKEN_FILES } from '../scripts/lib.mjs';

const at = (p) => fileURLToPath(new URL(p, import.meta.url));
const read = (p) => readFileSync(at(p), 'utf8');
const gen = (f) => read(`../src/generated/${f}`);

/** Mapa "contexto|--var" → valor normalizado (contexto = cadeia de seletores/at-rules). */
function cssVars(css) {
  const out = new Map(); const stack = []; let buf = '';
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const flush = () => {
    for (const d of buf.split(';')) {
      const m = d.match(/^\s*(--[a-z0-9-]+)\s*:\s*([\s\S]+?)\s*$/);
      if (m) out.set(`${stack.join(' > ')}|${m[1]}`, m[2].replace(/["']/g, '').replace(/\s+/g, ' '));
    }
    buf = '';
  };
  for (const ch of clean) {
    if (ch === '{') { stack.push(buf.trim().replace(/\s+/g, ' ')); buf = ''; }
    else if (ch === '}') { flush(); stack.pop(); }
    else buf += ch;
  }
  return out;
}

const src = loadSources();

test('schema: todo token tem $value, level válido e source', () => {
  for (const e of [...src.entries, ...src.dark, ...Object.values(src.scoped).flat()]) {
    const o = org(e.token);
    assert.ok(LEVELS.has(o.level), `${e.path}: level ${o.level}`);
    assert.ok(typeof o.source === 'string' && o.source.length > 0, `${e.path}: source`);
  }
  const files = readdirSync(at('../tokens')).map((f) => f.replace('.json', '')).sort();
  assert.deepEqual(files, [...TOKEN_FILES].sort());
});

test('valores do SOT idênticos à semente (todas as vars, todos os contextos)', () => {
  const seed = cssVars(read('./fixtures/seed-tokens.css'));
  const out = cssVars(gen('tokens.css'));
  const diffs = [...seed].filter(([k, v]) => out.get(k) !== v).map(([k, v]) => `${k}: semente=${v} gerado=${out.get(k)}`);
  assert.deepEqual(diffs, []);
  assert.equal([...seed.keys()].filter((k) => k.startsWith(':root|')).length, 98);
});

test('@theme e base idênticos à semente', () => {
  const seed = cssVars(read('./fixtures/seed-theme.css'));
  const out = cssVars(gen('theme.css'));
  assert.deepEqual(new Map([...out].filter(([k]) => k.startsWith('@theme'))), new Map([...seed].filter(([k]) => k.startsWith('@theme'))));
  const base = (s) => s.slice(s.indexOf('@layer base'));
  assert.equal(base(gen('theme.css')), base(read('./fixtures/seed-theme.css')));
});

test('tokens.ts preserva os exports da semente', () => {
  const body = (s) => s.slice(s.indexOf('export const color'));
  assert.equal(body(gen('tokens.ts')), body(read('./fixtures/seed-tokens.ts.txt')));
});

test('theme.css e tokens.css não referenciam var inexistente', () => {
  const tokens = gen('tokens.css');
  const defs = new Set([...tokens.matchAll(/(--[a-z0-9-]+)\s*:/g)].map((m) => m[1]));
  for (const f of ['theme.css', 'tokens.css']) {
    const refs = [...gen(f).matchAll(/var\((--[a-z0-9-]+)\)/g)].map((m) => m[1]);
    assert.deepEqual([...new Set(refs)].filter((r) => !defs.has(r)), [], f);
  }
});

// Pares semânticos [primeiro plano, fundo, mínimo]. Texto 4,5:1; foco/UI 3:1 (WCAG 1.4.3 / 1.4.11).
const PAIRS = [
  ['text', 'bg', 4.5], ['text', 'surface', 4.5], ['text', 'field', 4.5], ['text', 'fieldHover', 4.5], ['text', 'bgSubtle', 4.5], ['text', 'actionSoft', 4.5],
  ['textMuted', 'bg', 4.5], ['textMuted', 'surface', 4.5], ['textMuted', 'field', 4.5], ['textMuted', 'bgSubtle', 4.5],
  ['action', 'bg', 4.5], ['action', 'surface', 4.5], ['action', 'field', 4.5], ['action', 'actionSoft', 4.5],
  ['onAction', 'action', 4.5], ['onAction', 'actionHover', 4.5], ['onAction', 'actionPressed', 4.5],
  ['danger', 'bg', 4.5], ['danger', 'surface', 4.5], ['onDanger', 'danger', 4.5],
  ['warning', 'bg', 4.5], ['warning', 'surface', 4.5], ['success', 'bg', 4.5],
  ['focus', 'bg', 3], ['focus', 'surface', 3], ['viz.ink', 'bg', 4.5],
];
for (const theme of ['light', 'dark', 'organon', 'organon-navy']) {
  test(`contraste AA dos pares semânticos — ${theme}`, () => {
    const map = valueMap(src, theme);
    const c = (p) => parseColor(resolveValue(map, p.includes('.') ? p : `color.${p}`));
    const canvas = c('bg');
    const fails = PAIRS.map(([fg, bg, min]) => [fg, bg, min, contrast(c(fg), c(bg), canvas)]).filter(([, , min, r]) => r < min);
    assert.deepEqual(fails.map(([fg, bg, min, r]) => `${fg}/${bg} ${r.toFixed(2)} < ${min}`), []);
  });
}

test('temas de escopo: derivados recalculados no próprio escopo e nenhuma var inexistente', () => {
  const css = gen('theme-organon.css');
  const vars = cssVars(css.replace(/@import[^;]+;/g, ''));
  for (const s of ['organon', 'organon-navy']) for (const v of ['--color-action-soft', '--color-focus', '--color-border-strong', '--gradient-accent']) {
    assert.ok(vars.has(`[data-theme=${s}]|${v}`) || vars.has(`[data-theme='${s}']|${v}`), `${s} ${v}`);
  }
  const defs = new Set([...(gen('tokens.css') + css).matchAll(/(--[a-z0-9-]+)\s*:/g)].map((m) => m[1]));
  assert.deepEqual([...new Set([...css.matchAll(/var\((--[a-z0-9-]+)\)/g)].map((m) => m[1]))].filter((r) => !defs.has(r)), []);
});

test('native: light/dark/mobile com números e cores #RRGGBB(AA)', async () => {
  const n = await import('../src/generated/native.js');
  assert.equal(n.light.color.action, '#005AC0');
  assert.equal(n.light.color.actionSoft, '#E3ECF6');
  assert.equal(n.dark.color.bg, '#17171A');
  assert.equal(n.light.space[4], 16);
  assert.equal(n.light.layout.navH, 56); // responsivo em 390
  assert.deepEqual({ h: n.mobile.header.height, bar: n.mobile.bottomBar.height, drawer: n.mobile.drawer.width, fab: n.mobile.fab.size }, { h: 56, bar: 68, drawer: 296, fab: 52 });
  assert.deepEqual(Object.values(n.mobile.touch), [44, 48, 52, 56]);
  assert.deepEqual([n.mobile.frame.width, n.mobile.frame.height], [390, 844]);
  const walk = (o) => Object.values(o).flatMap((v) => (v && typeof v === 'object' && !Array.isArray(v) ? walk(v) : [v]));
  for (const v of walk(n.light.color).concat(walk(n.dark.color))) assert.match(v, /^#[0-9A-F]{6}([0-9A-F]{2})?$/);
  for (const v of walk(n.mobile)) assert.equal(typeof v, 'number');
});

test('mobile só traz medidas (nenhuma cor do CLEMA)', () => {
  const mobile = src.entries.filter((e) => e.file === 'themes/mobile.json');
  assert.ok(mobile.length > 0);
  for (const e of mobile) assert.equal(e.token.$type, 'dimension', e.path);
});

test('--check: em dia passa; desatualizado falha', () => {
  const script = at('../scripts/build.mjs');
  execFileSync(process.execPath, [script, '--check'], { stdio: 'pipe' });
  const r = spawnSync(process.execPath, ['--input-type=module', '-e', `
    import { readFileSync, writeFileSync } from 'node:fs';
    import { spawnSync } from 'node:child_process';
    const f = ${JSON.stringify(at('../src/generated/tokens.ts'))};
    const orig = readFileSync(f, 'utf8');
    writeFileSync(f, orig + '// drift\\n');
    let status;
    try { status = spawnSync(process.execPath, [${JSON.stringify(script)}, '--check']).status; }
    finally { writeFileSync(f, orig); }
    process.exit(status);
  `]);
  assert.equal(r.status, 1);
});
