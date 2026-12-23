/** Token inventory read directly from the DTCG sources of @organon/design-system. Nothing is retyped here. */
interface Ext { level?: string; source?: string; css?: string; decision?: string }
export interface Token {
  path: string;
  file: string;
  type: string;
  /** Raw DTCG value: an alias `{…}`, an expression or a literal. */
  value: string;
  css?: string;
  level: string;
  source: string;
  decision?: string;
  description?: string;
  /** Tokens this one is computed from. */
  refs: string[];
}

type Json = { [key: string]: unknown };
const files = import.meta.glob<Json>(['../../../../packages/design-system/tokens/*.json', '../../../../packages/design-system/themes/*.json'], { eager: true, import: 'default' });
const show = (v: unknown): string => (Array.isArray(v) ? v.map(show).join(', ') : v && typeof v === 'object' ? Object.values(v).map(show).join(' ') : String(v));

function walk(file: string, node: Json, path: string[], type: string, out: Token[]) {
  const t = typeof node.$type === 'string' ? node.$type : type;
  if ('$value' in node) {
    const ext = ((node.$extensions as Json | undefined)?.organon ?? {}) as Ext;
    const value = show(node.$value);
    out.push({
      path: path.join('.'), file, type: t || 'expressão', value, css: ext.css, level: ext.level ?? '—', source: ext.source ?? '—', decision: ext.decision,
      description: node.$description as string | undefined, refs: [...value.matchAll(/\{([\w.]+)\}/g)].map((m) => m[1] as string),
    });
    return;
  }
  for (const [k, v] of Object.entries(node)) if (!k.startsWith('$') && v && typeof v === 'object') walk(file, v as Json, [...path, k], t, out);
}

const all: Token[] = [];
for (const [p, json] of Object.entries(files)) walk(p.split('/').slice(-2).join('/'), json, [], '', all);

/** Base tokens (tokens/*.json, light and mobile themes). */
export const TOKENS = all.filter((t) => t.file !== 'themes/dark.json');
/** Dark theme overrides. */
export const DARK = all.filter((t) => t.file === 'themes/dark.json');
/** Tokens computed from `path`. */
export const usedBy = (path: string) => TOKENS.filter((t) => t.refs.includes(path)).map((t) => t.path);
export const byPrefix = (...prefixes: string[]) => TOKENS.filter((t) => prefixes.some((p) => t.path === p || t.path.startsWith(`${p}.`)));
