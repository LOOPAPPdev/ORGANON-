// @organon/design-system · ilustrações temáticas (kit de 200 ícones).
// Valida illustrations/svg/*.svg contra o guia do kit e gera o sprite e o registro TS.
// Porta de ICONS/lint_icons.py e ICONS/build_sprite.py (Archive.zip), sem dependências.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, loadSources, org } from './lib.mjs';

const DIR = join(ROOT, 'illustrations');
const MAX_BYTES = 4096; // sem contar <metadata> (proveniência C2PA)
const MAX_ELEMS = 40;
const FORBID = ['text', 'image', 'script', 'foreignObject', 'style', 'linearGradient', 'radialGradient'];
const STATUS = new Set(['pendente', 'rascunho', 'aprovado']);

/** Paleta fechada = tokens illustration.color.* (hex → var css). */
export function palette(src = loadSources()) {
  const map = new Map();
  // Chave = hex do SVG-fonte (sourceHex, quando o token passou a referenciar outra cor) ou o próprio valor.
  for (const e of src.entries) if (e.path.startsWith('illustration.color.')) map.set(String(org(e.token).sourceHex ?? e.token.$value).toUpperCase(), org(e.token).css);
  return map;
}

export function loadManifest() {
  const { items } = JSON.parse(readFileSync(join(DIR, 'manifest.json'), 'utf8'));
  return items;
}

const stripMeta = (s) => s.replace(/<metadata>[\s\S]*?<\/metadata>/g, '');

/** Lint: devolve [{ slug, errors[] }]. */
export function lint(src = loadSources()) {
  const pal = palette(src);
  const items = loadManifest();
  const slugs = new Set(items.map((i) => i.slug));
  const out = [];
  for (const i of items) {
    if (!STATUS.has(i.status)) out.push({ slug: i.slug, errors: [`status inválido: ${i.status}`] });
  }
  for (const f of readdirSync(join(DIR, 'svg')).filter((f) => f.endsWith('.svg')).sort()) {
    const slug = f.slice(0, -4);
    const raw = stripMeta(readFileSync(join(DIR, 'svg', f), 'utf8'));
    const errors = [];
    if (Buffer.byteLength(raw) > MAX_BYTES) errors.push(`maior que ${MAX_BYTES} bytes`);
    if (!slugs.has(slug)) errors.push('slug fora do manifest');
    else if (items.find((i) => i.slug === slug).status === 'pendente') errors.push('SVG existe mas o manifest diz pendente');
    if (!/<svg[^>]*viewBox="0 0 96 96"/.test(raw)) errors.push('viewBox deve ser "0 0 96 96"');
    const tags = [...raw.matchAll(/<([a-zA-Z][\w:]*)/g)].map((m) => m[1]);
    if (tags.length > MAX_ELEMS) errors.push(`${tags.length} elementos (máx ${MAX_ELEMS})`);
    for (const t of tags) if (FORBID.includes(t)) errors.push(`elemento proibido <${t}>`);
    for (const [, a, v] of raw.matchAll(/\b(fill|stroke)="([^"]+)"/g)) {
      if (v === 'none' || v.startsWith('url(')) continue;
      if (!pal.has(v.toUpperCase())) errors.push(`cor fora da paleta ${a}=${v}`);
    }
    for (const [, id] of raw.matchAll(/<filter[^>]*id="([^"]+)"/g)) if (!id.endsWith(slug)) errors.push(`id de filtro deve terminar com o slug (${id})`);
    out.push({ slug, errors });
  }
  return out;
}

/** Sprite: um <symbol> por SVG; cores viram var(--illus-*, #hex) para o tema poder trocá-las. */
export function buildSprite(src = loadSources()) {
  const pal = palette(src);
  const symbols = [];
  for (const f of readdirSync(join(DIR, 'svg')).filter((f) => f.endsWith('.svg')).sort()) {
    const slug = f.slice(0, -4);
    const raw = stripMeta(readFileSync(join(DIR, 'svg', f), 'utf8'));
    const inner = raw.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').trim()
      .replace(/\b(fill|stroke)="(#[0-9A-Fa-f]{6})"/g, (_, a, hex) => `style="${a}:var(${pal.get(hex.toUpperCase())})"`);
    symbols.push(`<symbol id="${slug}" viewBox="0 0 96 96">${inner.replace(/\n/g, '')}</symbol>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" style="display:none"><!-- GERADO por scripts/illustrations.mjs. Não edite. -->${symbols.join('')}</svg>\n`;
}

export function buildRegistry(header) {
  const items = loadManifest();
  const built = items.filter((i) => i.status !== 'pendente').map((i) => i.slug);
  const meta = Object.fromEntries(items.map((i) => [i.slug, { alt: i.alt, categoria: i.categoria, status: i.status, confianca: i.confianca }]));
  return `// ${header}
// Registro das ilustrações temáticas (illustrations/manifest.json). status 'pendente' = sem SVG: use o fallback semântico.
export type IllustrationSlug = ${items.map((i) => `'${i.slug}'`).join(' | ')};
/** Slugs com SVG no sprite (rascunho ou aprovado). */
export type IllustrationName = ${built.map((s) => `'${s}'`).join(' | ') || 'never'};
export type IllustrationStatus = 'pendente' | 'rascunho' | 'aprovado';
export interface IllustrationMeta { readonly alt: string; readonly categoria: string; readonly status: IllustrationStatus; readonly confianca: string }
export const ILLUSTRATIONS: Readonly<Record<IllustrationSlug, IllustrationMeta>> = ${JSON.stringify(meta, null, 2)};
export const ILLUSTRATION_SIZES = { sm: 'var(--illus-size-sm)', md: 'var(--illus-size-md)', lg: 'var(--illus-size-lg)' } as const;
`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const res = lint();
  let fail = 0;
  for (const r of res) {
    if (r.errors.length) { fail++; console.log(`FAIL ${r.slug}: ${r.errors.join('; ')}`); } else console.log(`ok   ${r.slug}`);
  }
  const items = loadManifest();
  const by = {};
  for (const i of items) { by[i.categoria] ??= [0, 0]; by[i.categoria][1]++; if (i.status !== 'pendente') by[i.categoria][0]++; }
  console.log(`${items.filter((i) => i.status !== 'pendente').length}/${items.length} ilustrações com SVG`);
  for (const [c, [a, b]] of Object.entries(by).sort()) console.log(`  ${c}: ${a}/${b}`);
  process.exit(fail ? 1 : 0);
}
