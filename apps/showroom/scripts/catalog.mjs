#!/usr/bin/env node
// Showroom catalog: derives inventory, dependencies and the matrix
// Route → Page Template → Pattern → Component → Story from the real code.
//   node scripts/catalog.mjs          writes src/generated/catalog.json + docs/design-system/showroom/*.md
//   node scripts/catalog.mjs --check  fails (exit 1) on coverage gaps or stale outputs
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { toId } from 'storybook/internal/csf';
import { COMPONENTS } from '../src/registry/components.ts';
import { ROUTES } from '../src/registry/routes.ts';
import { PATTERNS, TEMPLATES } from '../src/registry/templates.ts';

const here = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const root = resolve(here, '../..');
const ui = join(root, 'packages/ui/src');
const web = join(root, 'apps/web/app');
const out = { json: join(here, 'src/generated/catalog.json'), inventory: join(root, 'docs/design-system/showroom/INVENTORY.md'), matrix: join(root, 'docs/design-system/showroom/ROUTE-MATRIX.md') };
const check = process.argv.includes('--check');
const errors = [];
const read = (p) => readFileSync(p, 'utf8');
const rel = (p) => relative(root, p).split('\\').join('/');
const sort = (it) => [...new Set(it)].sort((a, b) => a.localeCompare(b, 'pt-BR'));
const walk = (dir, ok) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name), ok) : ok(e.name) ? [join(dir, e.name)] : [])).sort();
const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/[^\n]*/g, '$1');

// ---------- Components: every PascalCase component exported by packages/ui/src ----------
const EXPORT = /^export (?:function|const) ([A-Z][A-Za-z]*[a-z][A-Za-z]*)\b(?!_)/gm;
const chunks = new Map(); // name → { file, text }
for (const f of walk(ui, (n) => n.endsWith('.tsx'))) {
  const t = strip(read(f));
  const marks = [...t.matchAll(EXPORT)].filter((m) => !/^[A-Z_]+$/.test(m[1]));
  const ends = [...t.matchAll(/^(?:export )?(?:function|const) /gm)].map((m) => m.index);
  const span = (m) => [m.index, ends.find((e) => e > m.index) ?? t.length];
  const own = marks.map(span);
  // Private helpers and constants count only for the components that reference them (transitively).
  const priv = [...t.matchAll(/^(?:export )?(?:function|const) (\w+)/gm)].filter((m) => !own.some(([a]) => a === m.index)).map((m) => ({ name: m[1], text: t.slice(...span(m)) }));
  const withPrivate = (text) => {
    const used = new Set();
    for (let grew = true; grew;) {
      grew = false;
      for (const p of priv) if (!used.has(p) && new RegExp(`\\b${p.name}\\b`).test([text, ...[...used].map((u) => u.text)].join('\n'))) { used.add(p); grew = true; }
    }
    return [text, ...[...used].map((u) => u.text)].join('\n');
  };
  marks.forEach((m, i) => chunks.set(m[1], { file: f, text: withPrivate(t.slice(...own[i])) }));
}
const names = new Set(chunks.keys());
for (const n of names) if (!COMPONENTS[n]) errors.push(`componente sem registro: ${n} (${rel(chunks.get(n).file)}) → src/registry/components.ts`);
for (const n of Object.keys(COMPONENTS)) if (!names.has(n)) errors.push(`registro sem componente: ${n} não é exportado por @organon/ui`);

// ---------- Tokens: CSS vars and Tailwind utilities bound to a token by @theme ----------
const theme = read(join(root, 'packages/design-system/src/generated/theme.css'));
const UTIL = { color: '(?:bg|text|border|ring|fill|stroke|accent|outline|marker:text)', radius: 'rounded(?:-[trbl]{1,2})?', shadow: 'shadow', text: 'text', ease: 'ease' };
const utilities = [...theme.matchAll(/^\s*--(color|radius|shadow|text|ease)-([a-z0-9-]+):\s*([^;]+);/gm)]
  .filter((m) => !m[2].includes('--'))
  .map(([, kind, name, value]) => ({ re: new RegExp(`(?<![\\w-])${UTIL[kind]}-${name}(?![\\w-])`), token: value.match(/^var\((--[a-z0-9-]+)\)$/)?.[1] ?? `--${kind}-${name}` }));
const tokensOf = (t) => sort([...[...t.matchAll(/var\((--[a-z0-9-]+)/g)].map((m) => m[1]).filter((v) => !v.startsWith('--spacing')), ...utilities.filter((u) => u.re.test(t)).map((u) => u.token)]);

// ---------- Stories ----------
const storyOf = new Map(); // component → [{ title, id }]
const screenOf = new Map(); // screen id → { title, id }
const storyFiles = walk(join(here, 'stories'), (n) => n.endsWith('.stories.tsx'));
let storyCount = 0;
for (const f of storyFiles) {
  const t = read(f);
  const title = t.match(/title:\s*'([^']+)'/)?.[1];
  if (!title) { errors.push(`story sem title literal: ${rel(f)}`); continue; }
  const exports = [...t.matchAll(/^export const (\w+)(?:: Story)? = ([\s\S]*?)(?=^export |^const |^function |(?![\s\S]))/gm)];
  storyCount += exports.length;
  for (const c of (t.match(/components:\s*\[([^\]]*)\]/)?.[1] ?? '').matchAll(/'(\w+)'/g)) {
    if (!names.has(c[1])) errors.push(`${rel(f)}: components cita ${c[1]}, que não existe`);
    storyOf.set(c[1], [...(storyOf.get(c[1]) ?? []), { title, id: toId(title, exports[0]?.[1] ?? 'default') }]);
  }
  for (const [, name, body] of exports) {
    const s = body.match(/screen\('([\w-]+)'/)?.[1];
    if (s && !screenOf.has(s)) screenOf.set(s, { title, id: toId(title, name) });
  }
}
for (const n of names) if (!storyOf.has(n)) errors.push(`componente sem story: ${n}`);

// ---------- Routes ----------
const routeTree = JSON.parse(execFileSync('pnpm', ['--silent', '--filter', 'web', 'exec', 'react-router', 'routes', '--json'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1e7 }).replace(/^[^[]*/, ''));
const flat = [];
(function visit(list, base) {
  for (const r of list) {
    const path = r.path ? `${base}/${r.path}`.replace(/\/+/g, '/') : base;
    const isIndex = r.index === true;
    const layoutWithIndex = r.children?.some((c) => c.index);
    if ((r.path || isIndex) && !layoutWithIndex) flat.push({ path: path || '/', file: r.file });
    if (r.children) visit(r.children, path);
  }
})(routeTree, '');

const resolveImport = (from, spec) => ['.tsx', '.ts', '/index.tsx', '/index.ts', ''].map((e) => join(dirname(from), spec) + e).find((p) => /\.tsx?$/.test(p) && existsSync(p));
function componentsOf(file, seen = new Set(), acc = new Set()) {
  if (seen.has(file) || file.includes('/layouts/') || /\.server\.tsx?$/.test(file)) return acc;
  seen.add(file);
  const t = strip(read(file));
  for (const m of t.matchAll(/(?:import|export)\s*(?:type\s+)?\{([^}]*)\}\s*from\s*'@organon\/ui(?:\/\w+)?'/g)) {
    for (const n of m[1].split(',').map((x) => x.trim().split(/\s+as\s+/))) if (names.has(n[0]) && new RegExp(`<${n[1] ?? n[0]}\\b`).test(t)) acc.add(n[0]);
  }
  for (const m of t.matchAll(/(?:import|export)[^'"]*?from\s*'(\.[^']+)'/g)) {
    const next = resolveImport(file, m[1]);
    if (next) componentsOf(next, seen, acc);
  }
  return acc;
}
/** Components of the global shell (apps/web/app/layouts), present in every route under app-layout. */
function shellComponents() {
  const acc = new Set();
  for (const f of walk(join(web, 'layouts'), (n) => n.endsWith('.tsx'))) for (const n of names) if (new RegExp(`<${n}\\b`).test(strip(read(f)))) acc.add(n);
  return acc;
}
const shell = sort(shellComponents());
const routes = flat.map(({ path, file }) => {
  const note = ROUTES[path];
  if (!note) { errors.push(`rota sem registro: ${path} (${file}) → src/registry/routes.ts`); return { path, file, template: null, patterns: [], components: [], story: null }; }
  if (!note.screen && !note.noScreen) errors.push(`rota ${path}: informe screen ou noScreen`);
  if (note.screen && !screenOf.has(note.screen)) errors.push(`rota ${path}: tela "${note.screen}" sem story em 07 Page Storyboard`);
  return { path, file, template: note.template, patterns: note.patterns, components: note.noScreen ? [] : sort(componentsOf(join(web, file))), story: note.screen ? screenOf.get(note.screen) ?? null : null, ...(note.noScreen ? { noScreen: note.noScreen } : {}) };
}).sort((a, b) => a.path.localeCompare(b.path));
for (const p of Object.keys(ROUTES)) if (!routes.some((r) => r.path === p)) errors.push(`registro sem rota: ${p}`);

// ---------- Component graph ----------
const uses = (t, self) => sort([...names].filter((n) => n !== self && new RegExp(`<${n}\\b`).test(t)));
const components = sort(names).map((name) => {
  const { file, text } = chunks.get(name);
  return { name, group: COMPONENTS[name]?.group ?? '—', file: rel(file), dependsOn: uses(text, name), usedBy: [], tokens: tokensOf(text), routes: routes.filter((r) => r.components.includes(name)).map((r) => r.path), shell: shell.includes(name), stories: storyOf.get(name) ?? [] };
});
for (const c of components) c.usedBy = components.filter((o) => o.dependsOn.includes(c.name)).map((o) => o.name);
const orphans = components.filter((c) => !c.routes.length && !c.shell && !c.usedBy.length).map((c) => c.name);

const totals = { components: components.length, storyFiles: storyFiles.length, stories: storyCount, routes: routes.length, screens: screenOf.size, templates: Object.keys(TEMPLATES).length, patterns: Object.keys(PATTERNS).length };
const catalog = { $comment: 'GERADO por apps/showroom/scripts/catalog.mjs. Não edite: rode `pnpm showroom:catalog`.', totals, shell, unused: orphans, components, routes };

// ---------- Markdown ----------
const HEAD = '> GERADO por `apps/showroom/scripts/catalog.mjs` a partir do código. Não edite: rode `pnpm showroom:catalog`.\n';
const code = (xs) => (xs.length ? xs.map((x) => `\`${x}\``).join(' ') : '—');
const groups = sort(components.map((c) => c.group));
const inventory = `# Inventário de componentes\n\n${HEAD}\n${totals.components} componentes · ${totals.stories} stories · ${orphans.length} ainda sem uso em rota: ${code(orphans)}\n\n## Mapa de dependências (grupos)\n\n\`\`\`mermaid\nflowchart LR\n  T[tokens · @organon/design-system] --> U[@organon/ui]\n${groups.map((g, i) => `  U --> G${i}["${g} (${components.filter((c) => c.group === g).length})"]`).join('\n')}\n${sort(components.flatMap((c) => c.dependsOn.map((d) => [groups.indexOf(components.find((x) => x.name === d).group), groups.indexOf(c.group)]).filter(([a, b]) => a !== b).map(([a, b]) => `  G${a} --> G${b}`))).join('\n')}\n\`\`\`\n${groups.map((g) => `\n## ${g}\n\n| Componente | Depende de | Usado por | Rotas | Tokens | Story |\n|---|---|---|---|---|---|\n${components.filter((c) => c.group === g).map((c) => `| \`${c.name}\` | ${code(c.dependsOn)} | ${code(c.usedBy)} | ${c.shell ? 'shell global' + (c.routes.length ? ` + ${c.routes.length}` : '') : c.routes.length || '—'} | ${c.tokens.length} | ${c.stories[0]?.title ?? '**falta**'} |`).join('\n')}`).join('\n')}\n`;
const matrix = `# Matriz Route → Page Template → Pattern → Component → Story\n\n${HEAD}\nComponentes do shell global (todas as rotas com \`app-layout\`): ${code(shell)}\n\n| Rota | Template | Padrões | Componentes de \`@organon/ui\` | Story |\n|---|---|---|---|---|\n${routes.map((r) => `| \`${r.path}\` | ${r.template ? TEMPLATES[r.template].name : '—'} | ${r.patterns.map((p) => PATTERNS[p]).join(', ') || '—'} | ${r.noScreen ? `_${r.noScreen}_` : code(r.components)} | ${r.story ? `\`${r.story.id}\`` : '—'} |`).join('\n')}\n`;

// ---------- Write or check ----------
const files = { [out.json]: JSON.stringify(catalog, null, 1) + '\n', [out.inventory]: inventory, [out.matrix]: matrix };
for (const [file, content] of Object.entries(files)) {
  if (check) { if (!existsSync(file) || read(file) !== content) errors.push(`desatualizado: ${rel(file)} → rode \`pnpm showroom:catalog\``); }
  else { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, content); }
}
if (errors.length) { console.error(`showroom-catalog: ${errors.length} problema(s)\n  ${errors.join('\n  ')}`); if (check) process.exit(1); }
else console.log(`showroom-catalog: ok · ${totals.components} componentes · ${totals.stories} stories · ${totals.routes} rotas · ${totals.screens} telas`);
