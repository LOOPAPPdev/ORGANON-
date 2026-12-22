// @organon/design-system · núcleo do build (Node puro, sem rede, sem dependências).
// Lê a fonte DTCG (tokens/*.json + themes/*.json), resolve aliases e calcula cores
// (hex, rgb/rgba, transparent, color-mix in srgb) e medidas (px, rem, vw, clamp).
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const TOKEN_FILES = ['colors', 'viz', 'illustration', 'typography', 'radius', 'spacing', 'grid', 'semantic', 'elevation', 'motion', 'breakpoints', 'shell'];
export const LEVELS = new Set(['observado', 'derivado', 'proposto', 'aprovado']);
/** Contexto de avaliação nativa: frame móvel de referência (CLEMA 390×844), 1rem = 16px. */
export const NATIVE_VIEWPORT = { width: 390, height: 844, rem: 16 };

/** Temas aninháveis; cada um herda dos anteriores na lista. */
export const SCOPED_THEMES = ['organon', 'organon-navy'];

const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));
const isToken = (n) => n && typeof n === 'object' && '$value' in n;

/** Achata uma árvore DTCG em [{ path, token, file }] na ordem do arquivo. */
export function flatten(tree, file, prefix = [], out = []) {
  for (const [k, v] of Object.entries(tree)) {
    if (k.startsWith('$')) continue;
    const path = [...prefix, k];
    if (isToken(v)) out.push({ path: path.join('.'), token: v, file });
    else if (v && typeof v === 'object') flatten(v, file, path, out);
  }
  return out;
}

export function loadSources(root = ROOT) {
  const base = TOKEN_FILES.flatMap((f) => flatten(readJson(join(root, 'tokens', `${f}.json`)), `tokens/${f}.json`));
  const light = flatten(readJson(join(root, 'themes', 'light.json')), 'themes/light.json');
  const mobile = flatten(readJson(join(root, 'themes', 'mobile.json')), 'themes/mobile.json');
  const dark = flatten(readJson(join(root, 'themes', 'dark.json')), 'themes/dark.json');
  // Ordem de emissão: semânticos claros primeiro (como no SOT), depois o resto, depois o shell móvel.
  const all = [...light, ...base, ...mobile];
  const seen = new Map();
  for (const e of all) {
    if (seen.has(e.path)) throw new Error(`token duplicado: ${e.path} (${seen.get(e.path).file} e ${e.file})`);
    seen.set(e.path, e);
  }
  // Temas de produto por escopo ([data-theme]): sobrescritas + nomes novos, fora de tokens.css (ADR-0006).
  const scoped = Object.fromEntries(SCOPED_THEMES.map((n) => [n, flatten(readJson(join(root, 'themes', `${n}.json`)), `themes/${n}.json`)]));
  return { entries: all, byPath: seen, dark, scoped };
}

/**
 * Entradas a emitir num escopo: as do tema + os tokens base que dependem delas. Uma var derivada em :root já
 * foi calculada lá; um [data-theme] aninhado só muda de valor se a declaração for repetida no próprio escopo.
 */
export function scopedEntries(src, name) {
  const own = src.scoped[name];
  const inherited = new Map(src.byPath);
  for (const n of SCOPED_THEMES.slice(0, SCOPED_THEMES.indexOf(name))) for (const e of src.scoped[n]) inherited.set(e.path, e);
  const touched = new Set(own.map((e) => e.path));
  const extra = [];
  for (let grew = true; grew;) {
    grew = false;
    for (const e of inherited.values()) {
      if (touched.has(e.path) || !org(e.token).css || !refsOf(e.token.$value).some((r) => touched.has(r))) continue;
      touched.add(e.path); extra.push(e); grew = true;
    }
  }
  return [...own, ...extra];
}

export const org = (t) => t.$extensions?.organon ?? {};

/** Valores por caminho para um tema (claro = base; dark = base + sobrescritas). */
export function valueMap(src, theme = 'light') {
  const map = new Map([...src.byPath].map(([p, e]) => [p, e.token.$value]));
  if (theme === 'dark') for (const e of src.dark) {
    if (!map.has(e.path)) throw new Error(`dark sobrescreve token inexistente: ${e.path}`);
    map.set(e.path, e.token.$value);
  }
  const at = SCOPED_THEMES.indexOf(theme);
  for (const n of SCOPED_THEMES.slice(0, at + 1)) for (const e of src.scoped[n]) map.set(e.path, e.token.$value);
  return map;
}

const REF = /\{([a-zA-Z0-9_.-]+)\}/g;
export const refsOf = (v) => (typeof v === 'string' ? [...v.matchAll(REF)].map((m) => m[1]) : []);

/** Resolve aliases recursivamente para uma string/valor literal. */
export function resolveValue(map, path, stack = []) {
  if (stack.includes(path)) throw new Error(`alias circular: ${[...stack, path].join(' → ')}`);
  if (!map.has(path)) throw new Error(`alias inexistente: {${path}}`);
  const v = map.get(path);
  if (typeof v !== 'string') return v;
  const whole = v.match(/^\{([a-zA-Z0-9_.-]+)\}$/);
  if (whole) return resolveValue(map, whole[1], [...stack, path]);
  return v.replace(REF, (_, p) => {
    const r = resolveValue(map, p, [...stack, path]);
    if (typeof r !== 'string') throw new Error(`alias {${p}} não é string dentro de ${path}`);
    return r;
  });
}

// ---------------------------------------------------------------- cor
/** Divide por vírgulas de nível superior. */
export function splitTop(s, sep = ',') {
  const out = []; let depth = 0; let cur = '';
  for (const ch of s) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === sep && depth === 0) { out.push(cur.trim()); cur = ''; } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

/** Converte uma cor CSS em { r, g, b, a } (canais 0–255, alfa 0–1). */
export function parseColor(input) {
  const s = input.trim();
  if (s === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
  let m = s.match(/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
  if (m) {
    let h = m[1];
    if (h.length === 3) h = [...h].map((c) => c + c).join('');
    const n = (i) => parseInt(h.slice(i, i + 2), 16);
    return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) / 255 : 1 };
  }
  m = s.match(/^rgba?\((.*)\)$/i);
  if (m) {
    const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  }
  m = s.match(/^color-mix\((.*)\)$/i);
  if (m) {
    const [space, a, b] = splitTop(m[1]);
    if (space !== 'in srgb') throw new Error(`color-mix só em srgb: ${s}`);
    const part = (x) => { const mm = x.match(/^(.*?)(?:\s+([\d.]+)%)?$/); return { c: parseColor(mm[1]), p: mm[2] === undefined ? null : Number(mm[2]) / 100 }; };
    const A = part(a); const B = part(b);
    let p1 = A.p; let p2 = B.p;
    if (p1 === null && p2 === null) { p1 = 0.5; p2 = 0.5; } else if (p1 === null) p1 = 1 - p2; else if (p2 === null) p2 = 1 - p1;
    const sum = p1 + p2; const scale = Math.min(1, sum); p1 /= sum; p2 /= sum;
    const alpha = A.c.a * p1 + B.c.a * p2; // interpolação pré-multiplicada (CSS Color 5)
    if (alpha === 0) return { r: 0, g: 0, b: 0, a: 0 };
    const ch = (k) => (A.c[k] * A.c.a * p1 + B.c[k] * B.c.a * p2) / alpha;
    return { r: ch('r'), g: ch('g'), b: ch('b'), a: alpha * scale };
  }
  throw new Error(`cor não suportada: ${s}`);
}

const hx = (v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0').toUpperCase();
/** #RRGGBB, ou #RRGGBBAA quando há transparência. */
export function toHex(c) {
  const base = `#${hx(c.r)}${hx(c.g)}${hx(c.b)}`;
  return c.a >= 1 ? base : base + hx(c.a * 255);
}

/** Compõe uma cor (com alfa) sobre um fundo opaco. */
export const over = (fg, bg) => ({ r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 });
const lin = (v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
export const luminance = (c) => 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
/** Contraste WCAG 2.x. O primeiro plano é composto sobre o fundo; o fundo é composto sobre `canvas`. */
export function contrast(fg, bg, canvas) {
  const B = bg.a < 1 ? over(bg, canvas) : bg;
  const F = fg.a < 1 ? over(fg, B) : fg;
  const [x, y] = [luminance(F), luminance(B)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

// ---------------------------------------------------------------- medidas
/** Avalia px/rem/vw/vh, somas simples e clamp/min/max em px (para React Native). */
export function toPx(input, vp = NATIVE_VIEWPORT) {
  const s = String(input).trim();
  let m = s.match(/^(clamp|min|max)\((.*)\)$/);
  if (m) {
    const args = splitTop(m[2]).map((a) => toPx(a, vp));
    if (m[1] === 'clamp') return Math.max(args[0], Math.min(args[1], args[2]));
    return m[1] === 'min' ? Math.min(...args) : Math.max(...args);
  }
  if (/\s[+-]\s/.test(s)) {
    const parts = s.split(/\s+([+-])\s+/);
    let acc = toPx(parts[0], vp);
    for (let i = 1; i < parts.length; i += 2) acc += (parts[i] === '+' ? 1 : -1) * toPx(parts[i + 1], vp);
    return acc;
  }
  m = s.match(/^(-?[\d.]+)(px|rem|vw|vh)?$/);
  if (!m) throw new Error(`medida não suportada: ${s}`);
  const n = Number(m[1]);
  const u = m[2] ?? 'px';
  const v = u === 'px' ? n : u === 'rem' ? n * vp.rem : u === 'vw' ? (n * vp.width) / 100 : (n * vp.height) / 100;
  return Math.round(v * 100) / 100;
}
export const toMs = (s) => { const m = String(s).match(/^([\d.]+)(ms|s)$/); if (!m) throw new Error(`duração inválida: ${s}`); return Number(m[1]) * (m[2] === 's' ? 1000 : 1); };

/** Uma media query simples (min/max-width em px) casa com a largura dada? */
export function mediaMatches(media, width) {
  return [...media.matchAll(/\((min|max)-width:\s*([\d.]+)px\)/g)].every(([, k, v]) => (k === 'min' ? width >= Number(v) : width <= Number(v)));
}
