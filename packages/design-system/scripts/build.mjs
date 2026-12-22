#!/usr/bin/env node
// @organon/design-system · build DTCG → src/generated/{tokens.css, theme.css, tokens.ts, native.js, native.d.ts}.
// Uso: node scripts/build.mjs          (escreve)
//      node scripts/build.mjs --check  (falha com exit 1 se algum gerado estiver desatualizado)
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import {
  ROOT, LEVELS, NATIVE_VIEWPORT, loadSources, org, valueMap, resolveValue, refsOf,
  parseColor, toHex, toPx, toMs, mediaMatches, SCOPED_THEMES, scopedEntries,
} from './lib.mjs';
import { buildSprite, buildRegistry, lint } from './illustrations.mjs';
import { buildDoc } from './doc.mjs';

const OUT = join(ROOT, 'src', 'generated');
const HEADER = 'GERADO por packages/design-system/scripts/build.mjs a partir de tokens/*.json e themes/*.json. Não edite: altere a fonte DTCG e rode o build.';
const LEVEL_TAG = { observado: 'obs', derivado: 'der', proposto: 'pro', aprovado: 'apr' };
const GENERIC_FONTS = new Set(['system-ui', '-apple-system', 'sans-serif', 'serif', 'monospace', 'ui-monospace', 'ui-sans-serif', 'ui-serif']);

const src = loadSources();

// ---------------------------------------------------------------- validação
for (const e of [...src.entries, ...src.dark, ...Object.values(src.scoped).flat()]) {
  const o = org(e.token);
  if (!LEVELS.has(o.level)) throw new Error(`${e.file} ${e.path}: level inválido (${o.level})`);
  if (!o.source) throw new Error(`${e.file} ${e.path}: falta source`);
  for (const r of refsOf(e.token.$value)) if (!src.byPath.has(r)) throw new Error(`${e.file} ${e.path}: alias inexistente {${r}}`);
}
for (const e of src.dark) {
  const base = src.byPath.get(e.path);
  if (org(base.token).css !== org(e.token).css) throw new Error(`dark ${e.path}: nome css difere do base`);
}

for (const e of Object.values(src.scoped).flat()) {
  const base = src.byPath.get(e.path);
  if (base && org(base.token).css !== org(e.token).css) throw new Error(`${e.file} ${e.path}: nome css difere do base`);
}

// ---------------------------------------------------------------- CSS
/** Valor CSS: alias para token emitido vira var(--x); alias para primitivo é embutido. */
function cssValue(value, type) {
  if (Array.isArray(value) && type === 'fontFamily') return value.map((f) => (GENERIC_FONTS.has(f) ? f : `"${f}"`)).join(', ');
  if (Array.isArray(value) && type === 'cubicBezier') return `cubic-bezier(${value.join(', ')})`;
  if (type === 'shadow') return [value.offsetX, value.offsetY, value.blur, value.spread, value.color].filter((x) => x !== undefined).map((x) => cssValue(x)).join(' ');
  if (typeof value !== 'string') return String(value);
  return value.replace(/\{([a-zA-Z0-9_.-]+)\}/g, (_, p) => {
    const ref = src.byPath.get(p);
    const css = org(ref.token).css;
    return css ? `var(${css})` : cssValue(ref.token.$value, ref.token.$type);
  });
}
const decl = (e, value = e.token.$value, indent = '  ') => `${indent}${org(e.token).css}: ${cssValue(value, e.token.$type)};${LEVEL_TAG[org(e.token).level] ? ` /* [${LEVEL_TAG[org(e.token).level]}] */` : ''}`;

function buildTokensCss() {
  const emitted = src.entries.filter((e) => org(e.token).css);
  const groups = new Map();
  for (const e of emitted) {
    const g = e.file;
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push(e);
  }
  const L = [`/* ${HEADER} */`, '/* Níveis: [obs] observado · [der] derivado · [pro] proposto · [apr] aprovado (ADR-0001). Nomes = contrato (docs/contracts/tokens.md). */', ':root {'];
  for (const [g, list] of groups) {
    L.push(`  /* ---------- ${g} ---------- */`);
    for (const e of list) L.push(decl(e));
  }
  L.push('}', '');
  // Responsivo: agrupa por media query, na ordem da primeira aparição.
  const media = new Map();
  for (const e of emitted) for (const r of org(e.token).responsive ?? []) {
    if (!media.has(r.media)) media.set(r.media, []);
    media.get(r.media).push(`${org(e.token).css}: ${cssValue(r.value, e.token.$type)};`);
  }
  for (const [m, list] of media) L.push(`@media ${m} { :root { ${list.join(' ')} } }`);
  L.push('', "/* Tema dark: themes/dark.json. Os derivados (action-soft, bg-subtle, border…) recalculam a partir destas sobrescritas. */", "[data-theme='dark'] {");
  for (const e of src.dark) L.push(decl(e));
  L.push('}', '');
  // Apple HIG / WCAG: segue o tema do sistema, salvo escolha explícita (data-theme="light").
  L.push('/* Tema do sistema: escuro quando o SO pede e a pessoa não escolheu "claro". */', "@media (prefers-color-scheme: dark) {", "  :root:not([data-theme='light']) {");
  for (const e of src.dark) L.push('  ' + decl(e));
  L.push('  }', '}', ":root { color-scheme: light; } [data-theme='dark'] { color-scheme: dark; }", "@media (prefers-color-scheme: dark) { :root:not([data-theme='light']) { color-scheme: dark; } }", '');
  const rm = emitted.filter((e) => org(e.token).reducedMotion);
  L.push('@media (prefers-reduced-motion: reduce) {', `  :root { ${rm.map((e) => `${org(e.token).css}: ${org(e.token).reducedMotion};`).join(' ')} }`, '}', '');
  return L.join('\n');
}

const TW_ORDER = ['--breakpoint-', '--color-', '--font-', '--text-', '--radius-', '--shadow-', '--ease-'];
function buildThemeCss() {
  const rows = [];
  for (const e of src.entries) for (const tw of org(e.token).tw ?? []) {
    const css = org(e.token).css;
    rows.push({ tw, value: css ? `var(${css})` : cssValue(e.token.$value, e.token.$type) });
  }
  const cat = (n) => TW_ORDER.findIndex((p) => n.startsWith(p));
  for (const r of rows) if (cat(r.tw) < 0) throw new Error(`utilitária @theme sem categoria: ${r.tw}`);
  rows.sort((a, b) => cat(a.tw) - cat(b.tw));
  const L = [`/* ${HEADER} */`, "/* Uso: @import 'tailwindcss'; @import '@organon/design-system/tokens.css'; @import '@organon/design-system/theme.css'; */", '/* Mapeia tokens → utilitárias Tailwind v4 (bg-action, text-muted, rounded-panel…). */', '@theme inline {'];
  let prev = -1;
  for (const r of rows) {
    if (prev !== -1 && cat(r.tw) !== prev) L.push('');
    prev = cat(r.tw);
    L.push(`  ${r.tw}: ${r.value};`);
  }
  L.push('}', '');
  return L.join('\n') + '\n' + readFileSync(join(ROOT, 'src', 'base.css'), 'utf8');
}

/** Temas de produto: arquivo próprio, importado só pela rota que os usa (com as fontes OFL auto-hospedadas). */
function buildScopedCss() {
  const L = [`/* ${HEADER} */`, ...['inter', 'inter-tight', 'jetbrains-mono'].map((f) => `@import '@fontsource-variable/${f}';`), ''];
  for (const n of SCOPED_THEMES) {
    const list = scopedEntries(src, n);
    const sel = `[data-theme='${n}']`;
    L.push(`${sel} {`, ...list.map((e) => decl(e)), '}');
    const own = src.scoped[n];
    const media = new Map();
    for (const e of own) for (const r of org(e.token).responsive ?? []) media.set(r.media, [...(media.get(r.media) ?? []), `${org(e.token).css}: ${cssValue(r.value, e.token.$type)};`]);
    for (const [m, d] of media) L.push(`@media ${m} { ${sel} { ${d.join(' ')} } }`);
    const rm = own.filter((e) => org(e.token).reducedMotion);
    if (rm.length) L.push(`@media (prefers-reduced-motion: reduce) { ${sel} { ${rm.map((e) => `${org(e.token).css}: ${org(e.token).reducedMotion};`).join(' ')} } }`);
    L.push('');
  }
  return L.join('\n') + '\n' + readFileSync(join(ROOT, 'src', 'organon.base.css'), 'utf8');
}
function buildScopedTs() {
  const map = valueMap(src, 'organon');
  const durs = src.scoped.organon.filter((e) => e.path.startsWith('motion.duration.')).map((e) => `${e.path.split('.').at(-1)}: ${toMs(resolveValue(map, e.path)) / 1000}`);
  return `/**\n * ${HEADER}\n * Movimento do tema ORGANON para a lib motion (segundos).\n */\nexport const graphDur = { ${durs.join(', ')} } as const;\nexport const graphEase = [${resolveValue(map, 'motion.easing.graph').join(', ')}] as const;\n`;
}

// ---------------------------------------------------------------- TS (web)
const lightMap = valueMap(src, 'light');
const cssOf = (p) => { const c = org(src.byPath.get(p).token).css; if (!c) throw new Error(`sem css: ${p}`); return `var(${c})`; };
const remPx = (p) => toPx(resolveValue(lightMap, p));
function buildTokensTs() {
  const obj = (pairs) => pairs.map(([k, v]) => `  ${k}: ${v},`).join('\n');
  const q = (s) => `'${s}'`;
  const colorKeys = [['bg', 'color.bg'], ['text', 'color.text'], ['muted', 'color.textMuted'], ['action', 'color.action'], ['actionSoft', 'color.actionSoft'], ['field', 'color.field'], ['surface', 'color.surface'], ['border', 'color.border'], ['onAction', 'color.onAction']];
  const vizKeys = ['1', '2', '3', '4', 'ink', 'gray'];
  const dur = ['fast', 'base', 'slow'].map((k) => `${k}: ${toMs(resolveValue(lightMap, `motion.duration.${k}`)) / 1000}`).join(', ');
  const ease = ['standard', 'decel', 'emphasized'].map((k) => `  ${k}: [${resolveValue(lightMap, `motion.easing.${k}`).join(', ')}],`).join('\n');
  const bps = ['sm', 'md', 'lg', 'xl'].map((k) => `${k}: ${remPx(`breakpoint.${k}`)}`).join(', ');
  return `/**
 * ${HEADER}
 * Espelho TS dos tokens (para d3/SVG e motion). Cores via CSS var, para que o tema dark funcione sem rebuild.
 */
export const color = {
${obj(colorKeys.map(([k, p]) => [k, q(cssOf(p))]))}
} as const;

export const viz = {
${obj(vizKeys.map((k) => [k, q(cssOf(`viz.${k}`))]))}
} as const;

/** Durações em segundos para a lib motion (espelham --dur-*). */
export const dur = { ${dur} } as const;
export const ease = {
${ease}
} as const;

export const breakpoints = { ${bps} } as const;

/** Status (ADR-0001 DS-1/DS-2). */
export const status = {
${obj([['danger', q(cssOf('color.danger'))], ['warning', q(cssOf('color.warning'))], ['success', q(cssOf('color.success'))]])}
} as const;
`;
}

// ---------------------------------------------------------------- marca
/** Wordmark oficial (brand/organon-wordmark.svg) como dados, para o SVG inline do <Logo> herdar cor e tema. */
function buildBrandTs() {
  const svg = readFileSync(join(ROOT, 'brand', 'organon-wordmark.svg'), 'utf8');
  const [, w, h] = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  const [, d] = svg.match(/ d="([^"]+)"/);
  return `/** ${HEADER.replace('tokens/*.json e themes/*.json', 'brand/organon-wordmark.svg')} */\nexport const WORDMARK = { width: ${w}, height: ${h}, d: '${d}' } as const;\n`;
}

// ---------------------------------------------------------------- React Native
const SKIP_NATIVE = new Set(['gradient', 'mask', 'breakpoint']);
function nativeValue(e, map) {
  const t = e.token.$type;
  let v = e.token.$value;
  // responsivo avaliado no frame móvel de referência
  for (const r of org(e.token).responsive ?? []) if (mediaMatches(r.media, NATIVE_VIEWPORT.width)) v = r.value;
  const tmp = new Map(map); tmp.set('__', v);
  const val = typeof v === 'string' ? resolveValue(tmp, '__') : v;
  if (t === 'color') return toHex(parseColor(val));
  if (t === 'dimension') return String(val).endsWith('ch') ? undefined : toPx(val);
  if (t === 'duration') return toMs(val);
  if (t === 'number') return val;
  if (t === 'fontWeight') return String(val);
  if (t === 'cubicBezier') return val;
  if (t === 'shadow') {
    const c = parseColor(val.color);
    return { shadowColor: toHex(c), shadowOffset: { width: toPx(val.offsetX), height: toPx(val.offsetY) }, shadowOpacity: 1, shadowRadius: toPx(val.blur) / 2, elevation: Math.round(toPx(val.offsetY)) };
  }
  return undefined; // fontFamily: RN usa a fonte do sistema (DS-3)
}
const setPath = (o, path, v) => { const ks = path.split('.'); let cur = o; for (const k of ks.slice(0, -1)) cur = cur[k] ??= {}; cur[ks.at(-1)] = v; };
function nativeTheme(theme) {
  const map = valueMap(src, theme);
  const dark = new Map(src.dark.map((e) => [e.path, e]));
  const out = {};
  for (const e0 of src.entries) {
    if (SKIP_NATIVE.has(e0.path.split('.')[0]) || e0.path.startsWith('color.palette.')) continue;
    const e = theme === 'dark' && dark.has(e0.path) ? { ...e0, token: { ...e0.token, $value: dark.get(e0.path).token.$value } } : e0;
    const v = nativeValue(e, map);
    if (v !== undefined) setPath(out, e.path, v);
  }
  const f = out.font;
  const ty = (size, lh, w) => ({ fontSize: f.size[size], lineHeight: Math.round(f.size[size] * f.lineHeight[lh]), fontWeight: f.weight[w] });
  out.typography = {
    display: ty('display', 'display', 'title'), h3: ty('h3', 'h3', 'title'), titleMd: ty('titleMd', 'titleMd', 'title'),
    bodyLg: ty('bodyLg', 'body', 'body'), body: ty('body', 'body', 'body'), cta: ty('cta', 'label', 'title'), label: ty('label', 'label', 'title'),
  };
  return out;
}
function dts(v, ind = '  ') {
  if (Array.isArray(v)) return `readonly [${v.map(() => 'number').join(', ')}]`;
  if (v && typeof v === 'object') return `{\n${Object.entries(v).map(([k, x]) => `${ind}readonly ${/^\d/.test(k) ? `'${k}'` : k}: ${dts(x, ind + '  ')};`).join('\n')}\n${ind.slice(2)}}`;
  return typeof v;
}
function buildNative() {
  const light = nativeTheme('light');
  const dark = nativeTheme('dark');
  const mobile = light.mobile;
  const js = `// ${HEADER}
// React Native: px → número, cor → #RRGGBB(AA), color-mix resolvido, responsivo avaliado em ${NATIVE_VIEWPORT.width}×${NATIVE_VIEWPORT.height}.
export const light = ${JSON.stringify(light, null, 2)};

export const dark = ${JSON.stringify(dark, null, 2)};

export const mobile = light.mobile;
`;
  const d = `// ${HEADER}
export type OrganonNativeTheme = ${dts(light)};
export type OrganonNativeMobile = ${dts(mobile)};
export declare const light: OrganonNativeTheme;
export declare const dark: OrganonNativeTheme;
export declare const mobile: OrganonNativeMobile;
`;
  return { js, d };
}

// ---------------------------------------------------------------- escrita / --check
const lintFails = lint(src).filter((r) => r.errors.length);
if (lintFails.length) throw new Error(`ilustrações com erro: ${lintFails.map((r) => `${r.slug} (${r.errors.join('; ')})`).join(', ')}`);
const native = buildNative();
const files = {
  'illustrations.svg': buildSprite(src),
  'illustrations.ts': buildRegistry(HEADER),
  'tokens.css': buildTokensCss(),
  'theme.css': buildThemeCss(),
  'tokens.ts': buildTokensTs(),
  'theme-organon.css': buildScopedCss(),
  'theme-organon.ts': buildScopedTs(),
  'brand.ts': buildBrandTs(),
  'native.js': native.js,
  'native.d.ts': native.d,
};

const DOC = join(ROOT, 'TOKENS.md');
const doc = buildDoc(src, HEADER.replace('Não edite', 'Não edite à mão'));

if (process.argv.includes('--check')) {
  const docStale = !existsSync(DOC) || readFileSync(DOC, 'utf8') !== doc;
  const stale = Object.entries(files).filter(([f, c]) => !existsSync(join(OUT, f)) || readFileSync(join(OUT, f), 'utf8') !== c).map(([f]) => f);
  if (docStale) stale.push('TOKENS.md');
  if (stale.length) {
    console.error(`design-system --check: desatualizado(s): ${stale.join(', ')}. Rode: pnpm --filter @organon/design-system build`);
    process.exit(1);
  }
  console.log(`design-system --check: ok (${Object.keys(files).length} arquivos em dia)`);
} else {
  mkdirSync(OUT, { recursive: true });
  for (const [f, c] of Object.entries(files)) writeFileSync(join(OUT, f), c);
  writeFileSync(DOC, doc);
  console.log(`design-system build: ${Object.keys(files).map((f) => `src/generated/${f}`).join(', ')}`);
}
