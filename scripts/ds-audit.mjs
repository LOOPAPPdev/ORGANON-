#!/usr/bin/env node
// Auditoria do Design System ORGANON (ORGANON-DS-VALIDATION-001).
// Mede, por fonte, de onde vêm tokens, estilos e componentes, e se os apps do ORGANON
// consomem os pacotes oficiais. Só lê arquivos; não altera nada.
// Uso: node scripts/ds-audit.mjs [--json docs/design-system/audit.json]
//      ADMIN_POLIS_DIR=/caminho/ADMIN_POLIS (padrão: ../ADMIN_POLIS, até a importação)
import { readFileSync, readdirSync, statSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, relative, resolve, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const adminPolis = resolve(process.env.ADMIN_POLIS_DIR ?? join(root, '..', 'ADMIN_POLIS'));
const clemaDir = join(root, 'ABAP-MANEGEMENT/clients/prj-01-cleansea/reference/design-handoff-cleansea-app');

const SKIP = new Set(['node_modules', 'dist', '.git', '.turbo', '.next', 'reference', 'storybook-static', 'test-results']);
function walk(dir, exts, out = []) {
  if (!existsSync(dir)) return out;
  for (const n of readdirSync(dir)) {
    if (SKIP.has(n)) continue;
    const p = join(dir, n);
    const s = statSync(p);
    if (s.isDirectory()) walk(p, exts, out);
    else if (exts.includes(extname(n))) out.push(p);
  }
  return out;
}
const read = (p) => (existsSync(p) ? readFileSync(p, 'utf8') : '');
const rel = (p) => relative(root, p) || p;
const count = (txt, re) => (txt.match(re) ?? []).length;
const uniq = (txt, re) => [...new Set(txt.match(re) ?? [])];

const HEX = /#[0-9a-fA-F]{3,8}\b/g;
const PX = /\b\d+(\.\d+)?px\b/g;
const DEF = /(?:^|[;{\s])(--[a-z0-9-]+)\s*:/g;
const REF = /var\((--[a-z0-9-]+)/g;
const FONT = /--[a-z-]*font[a-z-]*(?:family|sans|heading|body|display|mono)[a-z-]*\s*:\s*([^;]+);/g;

function tokenSource(label, files) {
  const txt = files.map(read).join('\n');
  const defs = uniq(txt, DEF).map((d) => d.replace(/[\s:;{]/g, ''));
  const prefixes = {};
  for (const d of defs) {
    const p = d.split('-').slice(0, 4).join('-');
    prefixes[p] = (prefixes[p] ?? 0) + 1;
  }
  const fonts = [...txt.matchAll(FONT)].map((m) => m[1].trim().split(',')[0].replace(/['"]/g, '').trim())
    .filter((f) => f && !/^(var\(|clamp\(|\d)/.test(f));
  return { label, files: files.filter(existsSync).map(rel), tokens: defs.length, fonts: [...new Set(fonts)], topPrefixes: Object.entries(prefixes).sort((a, b) => b[1] - a[1]).slice(0, 6) };
}

function styleUsage(label, files, tokenFiles = []) {
  const set = new Set(tokenFiles.map((f) => resolve(f)));
  const used = files.filter((f) => !set.has(resolve(f)));
  const txt = used.map(read).join('\n');
  return {
    label,
    files: used.length,
    hexLiterals: count(txt, HEX),
    pxLiterals: count(txt, PX),
    inlineStyleAttrs: count(txt, /\sstyle=/g),
    tokenRefs: count(txt, REF),
    distinctTokenRefs: uniq(txt, REF).length,
  };
}

function components(label, dirs) {
  const names = new Set();
  for (const d of dirs) {
    if (!existsSync(d)) continue;
    for (const f of walk(d, ['.tsx'])) {
      const n = f.split('/').pop().replace('.tsx', '');
      if (/\.(stories|test|fixtures)$/.test(n) || n === 'index') continue;
      names.add(n);
    }
  }
  return { label, count: names.size, names: [...names].sort() };
}

function consumers() {
  const apps = join(root, 'apps');
  const out = [];
  for (const a of existsSync(apps) ? readdirSync(apps) : []) {
    const pkg = JSON.parse(read(join(apps, a, 'package.json')) || '{}');
    const deps = { ...pkg.dependencies, ...pkg.devDependencies };
    const src = walk(join(apps, a), ['.ts', '.tsx', '.css', '.js', '.mjs']).filter((f) => !f.includes('/.'));
    const txt = src.map(read).join('\n');
    out.push({
      app: a,
      declares: Object.keys(deps).filter((d) => /^@(organon|polis|repo)\//.test(d)),
      imports: uniq(txt, /from\s+["'](@(?:organon|polis|repo)\/[^"']+)["']|@import\s+["'](@(?:organon|polis|repo)\/[^"']+)["']/g).map((s) => s.replace(/^.*["'](@[^"']+)["']$/, '$1')),
      hexLiterals: count(txt, HEX),
    });
  }
  return out;
}

// --- Fontes ---------------------------------------------------------------
const polisTokens = [join(root, 'POLIS/packages/tokens/dist/tokens.css'), join(root, 'POLIS/packages/tokens/dist/theme.css')];
const musetokens = [join(adminPolis, 'src/styles/tokens.css')];
const clemaBundle = readdirSync(join(clemaDir, '_ds')).map((d) => join(clemaDir, '_ds', d, '_ds_bundle.css'));
const abapTokens = [join(root, 'ABAP-MANEGEMENT/apps/abap/app/app.css')];

const ap = (d) => join(adminPolis, 'src', d);
const LANDING = ['landing', 'pages'].map(ap);
const DASHBOARD = ['workspace', 'viz', 'document', 'deliverables', 'presenter'].map(ap);
const files = (dirs, exts = ['.tsx', '.ts', '.css']) => dirs.flatMap((d) => walk(d, exts));

// Prova de fonte única: os dois SOT do ADMIN_POLIS entram por um só CSS de tokens?
function sharedSource() {
  const main = read(ap('main.tsx'));
  const globals = read(join(adminPolis, 'src/styles/globals.css'));
  const defs = new Set(uniq(read(musetokens[0]), DEF).map((d) => d.replace(/[\s:;{]/g, '')));
  const refsOf = (dirs) => new Set(uniq(files(dirs).map(read).join('\n'), REF).map((r) => r.slice(4)));
  const l = refsOf(LANDING), d = refsOf(DASHBOARD);
  const inter = [...l].filter((x) => d.has(x));
  const undefinedRefs = (set) => [...set].filter((x) => !defs.has(x) && !x.startsWith('--tw-'));
  return {
    entry: /import\s+['"]\.\/styles\/globals\.css['"]/.test(main),
    globalsImportsTokens: /@import\s+['"]\.\/tokens\.css['"]/.test(globals),
    landingDistinctRefs: l.size,
    dashboardDistinctRefs: d.size,
    sharedRefs: inter.length,
    landingRefsNotInTokens: undefinedRefs(l),
    dashboardRefsNotInTokens: undefinedRefs(d),
  };
}

const report = {
  generatedFrom: 'scripts/ds-audit.mjs',
  sot: { principal: 'ADMIN_POLIS (Muse): POLIS Landing + POLIS Dashboard', mobile: 'CLEMA /app', complementares: ['POLIS site (Astro, Starlink)', 'ABAP (admin)'] },
  adminPolisFound: existsSync(adminPolis),
  tokens: [
    tokenSource('SOT POLIS Landing + Dashboard (ADMIN_POLIS tokens.css, Muse)', musetokens),
    tokenSource('SOT CLEMA /app (_ds_bundle.css)', clemaBundle),
    tokenSource('compl. POLIS site (@polis/tokens, DTCG)', polisTokens),
    tokenSource('compl. ABAP (app.css, shadcn)', abapTokens),
    tokenSource('ORGANON @organon/cleansea-tokens', [join(root, 'packages/cleansea-tokens/dist/tokens.css')]),
  ],
  adminPolisSharedSource: sharedSource(),
  styles: [
    styleUsage('SOT POLIS Landing (ADMIN_POLIS src/landing + pages)', files(LANDING)),
    styleUsage('SOT POLIS Dashboard (ADMIN_POLIS workspace/viz/document/deliverables/presenter)', files(DASHBOARD)),
    styleUsage('SOT CLEMA /app (Cleansea App.dc.html)', [join(clemaDir, 'Cleansea App.dc.html')]),
    styleUsage('compl. POLIS site (packages/ui + apps/web)', walk(join(root, 'POLIS/packages/ui/src'), ['.tsx', '.css']).concat(walk(join(root, 'POLIS/apps/web/src'), ['.astro', '.tsx', '.css']))),
    styleUsage('compl. ABAP (app + src)', walk(join(root, 'ABAP-MANEGEMENT/apps/abap/app'), ['.tsx', '.css']).concat(walk(join(root, 'ABAP-MANEGEMENT/apps/abap/src/components'), ['.tsx'])), abapTokens),
  ],
  components: [
    components('SOT ADMIN_POLIS primitives (compartilhados Landing+Dashboard)', [ap('design-system/primitives')]),
    components('SOT POLIS Landing (sections/layout/mockups)', [ap('landing')]),
    components('SOT POLIS Dashboard (workspace + viz + document + deliverables + presenter)', DASHBOARD),
    components('compl. POLIS site @polis/ui', [join(root, 'POLIS/packages/ui/src/components'), join(root, 'POLIS/packages/ui/src/patterns'), join(root, 'POLIS/packages/ui/src/blocks')]),
    components('compl. ABAP ui + patterns + canvas', [join(root, 'ABAP-MANEGEMENT/apps/abap/src/components'), join(root, 'ABAP-MANEGEMENT/apps/abap/app/components')]),
  ],
  organonPackages: ['design-system', 'ui'].map((p) => ({ pkg: `packages/${p}`, name: JSON.parse(read(join(root, 'packages', p, 'package.json')) || '{}').name ?? null })),
  consumers: consumers(),
};

const i = process.argv.indexOf('--json');
if (i > 0) {
  const out = resolve(root, process.argv[i + 1]);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify(report, null, 2) + '\n');
  console.log(`audit: ${rel(out)}`);
}
for (const t of report.tokens) console.log(`TOKENS  ${t.label}: ${t.tokens} defs · fontes ${t.fonts.join(' | ') || '—'}`);
for (const s of report.styles) console.log(`STYLES  ${s.label}: ${s.files} arqs · hex ${s.hexLiterals} · px ${s.pxLiterals} · style= ${s.inlineStyleAttrs} · var() ${s.tokenRefs}`);
const sh = report.adminPolisSharedSource;
console.log(`SHARED  ADMIN_POLIS: main→globals ${sh.entry} · globals→tokens ${sh.globalsImportsTokens} · refs Landing ${sh.landingDistinctRefs} · Dashboard ${sh.dashboardDistinctRefs} · em comum ${sh.sharedRefs} · fora de tokens.css L[${sh.landingRefsNotInTokens.join(' ')}] D[${sh.dashboardRefsNotInTokens.join(' ')}]`);
for (const c of report.components) console.log(`COMPS   ${c.label}: ${c.count}`);
for (const p of report.organonPackages) console.log(`PKG     ${p.pkg}: ${p.name ?? 'AUSENTE'}`);
for (const c of report.consumers) console.log(`APP     ${c.app}: declara [${c.declares.join(', ')}] · importa [${c.imports.join(', ')}] · hex ${c.hexLiterals}`);
