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

// BRAND-1 (marca ÓRGANON, Canva DAHeZZXltuU, aprovada pelo dono em 2026-12-22): a semente do SOT
// continua intacta; o teste aplica só estas trocas antes de comparar. Qualquer outra diferença falha.
const BRAND_1 = [[/#FCFCFC/g, '#FBFAFA'], [/#005AC0/g, '#2965B0']];
const BRAND_1_VARS = { ':root|--color-text': '#000000' };
const BRAND_VARS = ['--color-brand-blue', '--color-brand-black', '--color-brand-canvas', '--color-brand-on-blue', '--color-brand-on-black', '--color-brand-wordmark'];
const rebrand = (seed) => new Map([...seed].map(([k, v]) => [k, BRAND_1_VARS[k] ?? BRAND_1.reduce((acc, [re, to]) => acc.replace(re, to), v)]));
const isBrand = (k) => BRAND_VARS.some((b) => k.endsWith(`|${b}`));

// AUDIT-1 (auditoria WCAG/HIG de 2026-12-22, correção pedida pelo dono: "Corrija os 16"). Só estas vars
// podem divergir da semente; o valor gerado tem de ser exatamente o esperado.
const AUDIT_1_VARS = {
  '--viz-2': 'color-mix(in srgb, #2965B0 80%, #FBFAFA)',
  '--viz-3': 'color-mix(in srgb, #2965B0 50%, #FBFAFA)',
  '--viz-4': 'color-mix(in srgb, #2965B0 25%, #FBFAFA)',
  '--font-label': '0.8125rem',
  '--text-label': '0.8125rem',
};
const audit = (seed) => new Map([...seed].map(([k, v]) => { const n = k.slice(k.indexOf('|') + 1); return [k, n in AUDIT_1_VARS && v !== 'var(--font-label)' && !v.startsWith('var(') ? AUDIT_1_VARS[n] : v]; }));
// GRID-1 (adendo do dono, 2026-12-22: grid, escala 4/8, raios, tipografia, camadas): vars que saem da semente.
const GRID_1_VARS = new Set([
  ...[5, 6, 7, 8, 9].map((n) => `--space-${n}`), '--gutter', '--section-y', '--gap-split', '--control-h-md', '--control-h-lg',
  '--radius-field', '--radius-panel', '--radius-media', '--radius-xl', '--font-sans', '--font-mono',
  '--font-title-md', '--font-body', '--lh-title-md', '--lh-body', '--lh-label', '--z-nav', '--z-sheet', '--z-modal',
]);
const GRID_1_THEME = ['--radius-item', '--radius-tag', '--text-page', '--text-page--line-height', '--text-caption', '--text-caption--line-height'];
const varOf = (k) => k.slice(k.indexOf('|') + 1);
const HIG_BLOCK = /\/\* -{10} Apple HIG[\s\S]*?\n(?=\.tabular)/;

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
  const seed = audit(rebrand(cssVars(read('./fixtures/seed-tokens.css'))));
  const out = cssVars(gen('tokens.css'));
  for (const b of BRAND_VARS) assert.ok(out.has(`:root|${b}`), `falta ${b}`);
  const diffs = [...seed].filter(([k, v]) => !GRID_1_VARS.has(varOf(k)) && out.get(k) !== v).map(([k, v]) => `${k}: semente=${v} gerado=${out.get(k)}`);
  assert.deepEqual(diffs, []);
  assert.equal([...seed.keys()].filter((k) => k.startsWith(':root|')).length, 98);
});

test('@theme e base idênticos à semente', () => {
  const seed = audit(rebrand(cssVars(read('./fixtures/seed-theme.css'))));
  const out = cssVars(gen('theme.css'));
  for (const b of BRAND_VARS) assert.ok(out.has(`@theme inline|${b}`), `@theme sem ${b}`);
  assert.deepEqual(new Map([...out].filter(([k]) => k.startsWith('@theme') && !isBrand(k) && !GRID_1_THEME.includes(varOf(k)))), new Map([...seed].filter(([k]) => k.startsWith('@theme'))));
  for (const v of GRID_1_THEME) assert.ok(out.has(`@theme inline|${v}`), `@theme sem ${v}`);
  const base = (s) => s.slice(s.indexOf('@layer base'));
  assert.match(gen('theme.css'), HIG_BLOCK, 'bloco Apple HIG ausente');
  assert.equal(base(gen('theme.css').replace(HIG_BLOCK, '')), base(read('./fixtures/seed-theme.css')));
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
  assert.equal(n.light.color.action, '#2965B0');
  assert.equal(n.light.color.actionSoft, '#E6EBF3');
  assert.equal(n.dark.color.bg, '#17171A');
  assert.equal(n.light.space[4], 16);
  assert.equal(n.light.layout.gutter, 16); // responsivo em 390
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

test('AUDIT-1: viz-1/viz-2 (traço e borda) e ilustrações ≥ 3:1 contra o fundo claro (WCAG 1.4.11)', () => {
  const m = valueMap(src, 'light');
  const bg = parseColor(resolveValue(m, 'color.bg'));
  const native = read('../src/generated/native.js');
  const viz2 = native.match(/"viz": \{[\s\S]*?"2": "(#[0-9A-F]{6})"/)[1];
  assert.ok(contrast(parseColor(viz2), bg) >= 3, `viz-2 ${viz2}`);
  for (const k of ['red', 'blue', 'navy', 'ink', 'green']) {
    const c = parseColor(resolveValue(m, `illustration.color.${k}`));
    assert.ok(contrast(c, bg) >= 3, `illus ${k}`);
  }
});

test('GRID-1: escala de 4 px, grid 12/8/4, raios concêntricos, tipografia e camadas', () => {
  const m = valueMap(src, 'light');
  const v = (p) => resolveValue(m, p);
  for (const e of src.entries.filter((e) => e.path.startsWith('space.'))) assert.equal(v(e.path), `${Number(e.path.split('.')[1]) * 4}px`, e.path);
  const steps = (p) => [v(p), ...org(src.byPath.get(p).token).responsive.map((r) => { const t = new Map(m); t.set('_', r.value); return resolveValue(t, '_'); })];
  assert.deepEqual(steps('grid.cols'), [12, 8, 4]);
  assert.deepEqual(steps('grid.gutter'), ['24px', '20px', '16px', '12px']);
  assert.deepEqual(steps('layout.gutter'), ['32px', '24px', '20px', '16px']);
  assert.deepEqual([v('radius.media'), v('radius.panel'), v('radius.field'), v('radius.tag')], ['16px', '12px', '8px', '6px']);
  assert.deepEqual([v('font.size.page'), v('font.size.titleMd'), v('font.size.body'), v('font.size.label'), v('font.size.caption')], ['1.5rem', '1.125rem', '0.875rem', '0.8125rem', '0.75rem']);
  const z = ['nav', 'dropdown', 'sheet', 'modal', 'toast', 'tooltip'].map((k) => v(`z.${k}`));
  assert.deepEqual(z, [10, 20, 30, 40, 50, 60]);
});

for (const theme of ['light', 'dark']) {
  test(`GRID-1: contraste do wordmark e dos diagramas — ${theme}`, () => {
    const m = valueMap(src, theme);
    const c = (p) => parseColor(resolveValue(m, p));
    const canvas = c('color.bg');
    for (const [fg, bg, min] of [['color.brandWordmark', 'color.bg', 4.5], ['diagram.text', 'diagram.surface', 4.5], ['diagram.text', 'diagram.root', 4.5], ['diagram.muted', 'diagram.surface', 4.5], ['diagram.muted', 'diagram.root', 4.5], ['diagram.core', 'diagram.surface', 3]]) {
      const r = contrast(c(fg), c(bg), canvas);
      assert.ok(r >= min, `${fg}/${bg} ${r.toFixed(2)} < ${min}`);
    }
  });
}
