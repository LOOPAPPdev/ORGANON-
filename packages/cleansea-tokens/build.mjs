// Extrai os tokens do app móvel CleanSea do bundle do design system (submódulo ABAP-MANEGEMENT).
// Nada é copiado à mão: o CSS e o módulo nativo são gerados a partir de _ds_bundle.css.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const dsRoot = resolve(here, '../../ABAP-MANEGEMENT/clients/prj-01-cleansea/reference/design-handoff-cleansea-app/_ds');
const KEEP = /^--(color|tag|surface|action|focus|font|text|leading|tracking|space|radius|duration|ease|shadow)-/;
const SKIP = /^--(text-(display|hero|title|subtitle|card|eyebrow|lead|stat|highlight)|leading-(display|hero|title|subtitle|card|eyebrow|lead|stat)|tracking-)/;

export function findBundle(root = dsRoot) {
  if (!existsSync(root)) throw new Error(`Submódulo ausente: rode "git submodule update --init" (${root})`);
  const dir = readdirSync(root).find((d) => d.startsWith('design-system-'));
  if (!dir) throw new Error('Pasta design-system-* não encontrada');
  return join(root, dir, '_ds_bundle.css');
}

// Lê só os blocos de tema; ignora @media e @supports (o divider é recalculado abaixo).
export function parseTokens(css) {
  const out = { light: {}, dark: {} };
  const re = /(^|\n)(:root, \[data-theme="light"\]|:root, \[data-theme\]|\[data-theme="dark"\]|:root) \{([^}]*)\}/g;
  let m;
  while ((m = re.exec(css))) {
    const target = m[2] === '[data-theme="dark"]' ? ['dark'] : m[2] === ':root' ? ['light'] : ['light'];
    for (const line of m[3].split('\n')) {
      const d = line.match(/^\s*(--[a-z0-9-]+):\s*(.+);\s*$/);
      if (!d || !KEEP.test(d[1]) || SKIP.test(d[1])) continue;
      for (const t of target) out[t][d[1]] = d[2].trim();
    }
  }
  return out;
}

const hex8 = (v) => {
  let h = v.slice(1);
  if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('');
  h = h.length === 8 && h.endsWith('ff') ? h.slice(0, 6) : h;
  return `#${h}`;
};
const alpha = (v, a) => `${hex8(v).slice(0, 7)}${Math.round(a * 255).toString(16).padStart(2, '0')}`;

function resolveTheme(own, base) {
  const all = { ...base, ...own };
  const get = (k, depth = 0) => {
    let v = all[k];
    if (v === undefined || depth > 8) return v;
    return v.replace(/var\((--[a-z0-9-]+)\)/g, (_, n) => get(n, depth + 1) ?? '');
  };
  const flat = {};
  for (const k of Object.keys(all)) flat[k] = get(k);
  return flat;
}

function toNative(flat, dividerAlpha) {
  const o = { color: {}, space: {}, radius: {}, font: {}, shadow: {}, motion: {} };
  for (const [k, v] of Object.entries(flat)) {
    const n = k.slice(2);
    if (/^(color|tag|surface|action|focus)-/.test(n) && /^#/.test(v)) o.color[n.replace(/^color-/, '')] = hex8(v);
    else if (n.startsWith('space-')) o.space[n.slice(6)] = parseFloat(v);
    else if (n.startsWith('radius-')) o.radius[n.slice(7)] = v.endsWith('px') ? parseFloat(v) : v;
    else if (n.startsWith('font-')) o.font[n.slice(5)] = v;
    else if (n.startsWith('shadow-')) o.shadow[n.slice(7)] = v;
    else if (n.startsWith('duration-')) o.motion[n] = Math.round(parseFloat(v) * 1000);
    else if (n.startsWith('ease-')) o.motion[n] = v;
    else if (n.startsWith('text-') && v.endsWith('px')) (o.type ??= {})[n.slice(5)] = parseFloat(v);
  }
  o.color.divider = alpha(flat['--color-text'], dividerAlpha);
  o.color.scrim = hex8(flat['--color-scrim']);
  return o;
}

export function build({ bundle = findBundle() } = {}) {
  const css = readFileSync(bundle, 'utf8');
  const { light, dark } = parseTokens(css);
  const lightFlat = resolveTheme(light, {});
  const darkFlat = resolveTheme(dark, light);
  const decl = (obj) => Object.entries(obj).map(([k, v]) => `  ${k}: ${v};`).join('\n');
  const tokensCss = `/* Gerado por build.mjs a partir do bundle do design system. Não editar. */
:root, [data-theme="light"] {
  color-scheme: light;
${decl(light)}
  --color-divider: color-mix(in srgb, var(--color-text) 16%, transparent);
}

[data-theme="dark"] {
  color-scheme: dark;
${decl(dark)}
  --color-divider: color-mix(in srgb, var(--color-text) 24%, transparent);
}
`;
  const mobile = JSON.parse(readFileSync(join(here, 'src/mobile.json'), 'utf8'));
  const native = { light: toNative(lightFlat, 0.16), dark: toNative(darkFlat, 0.24), mobile };
  const js = `// Gerado por build.mjs. Não editar. Valores resolvidos para React Native (px = número, cor = #RRGGBBAA).
export const light = ${JSON.stringify(native.light, null, 2)};
export const dark = ${JSON.stringify(native.dark, null, 2)};
export const mobile = ${JSON.stringify(native.mobile, null, 2)};
export const themes = { light, dark };
`;
  const dts = `export interface ThemeTokens {
  color: Record<string, string>;
  space: Record<string, number>;
  radius: Record<string, number | string>;
  font: Record<string, string>;
  shadow: Record<string, string>;
  motion: Record<string, number | string>;
  type?: Record<string, number>;
}
export interface MobileTokens {
  frame: { width: number; height: number; radius: number };
  shell: Record<string, number>;
  touch: { min: number; default: number; terminal: number; driver: number };
  type: { scale: number[]; inputMin: number };
  radius: Record<string, number>;
  spacing: number[];
  motionMs: Record<string, number>;
  tones: Record<string, string>;
}
export const light: ThemeTokens;
export const dark: ThemeTokens;
export const mobile: MobileTokens;
export const themes: { light: ThemeTokens; dark: ThemeTokens };
`;
  return { 'tokens.css': tokensCss, 'native.js': js, 'native.d.ts': dts };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files = build();
  const dist = join(here, 'dist');
  if (process.argv.includes('--check')) {
    let bad = 0;
    for (const [n, c] of Object.entries(files)) {
      if (!existsSync(join(dist, n)) || readFileSync(join(dist, n), 'utf8') !== c) { console.error(`desatualizado: dist/${n}`); bad++; }
    }
    process.exit(bad ? 1 : 0);
  }
  mkdirSync(dist, { recursive: true });
  for (const [n, c] of Object.entries(files)) writeFileSync(join(dist, n), c);
  console.log(`build: dist/ gerado (${Object.keys(files).join(', ')})`);
}
