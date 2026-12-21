#!/usr/bin/env node
// Auditoria do Design System ORGANON (ORGANON-DS-VALIDATION-001).
// Mede, por fonte, de onde vêm tokens, estilos e componentes, e se os apps do ORGANON
// consomem os pacotes oficiais. Só lê arquivos; não altera nada.
// Uso: node scripts/ds-audit.mjs [--json docs/design-system/audit.json]
//      SOT: legacy/admin-polis (ADMIN_POLIS importado via git subtree)
import { readFileSync, readdirSync, statSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, relative, resolve, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const adminPolis = resolve(process.env.ADMIN_POLIS_DIR ?? join(root, 'legacy/admin-polis'));
const clemaDir = join(root, 'legacy/abap/clients/prj-01-cleansea/reference/design-handoff-cleansea-app');

// Saídas de build e caches nunca contam (build/ do RR7, .react-router/, .wrangler/, node_modules).
const SKIP = new Set(['node_modules', 'dist', 'build', '.react-router', '.wrangler', '.expo', 'coverage', '.git', '.turbo', '.next', 'reference', 'storybook-static', 'test-results', 'playwright-report']);
// The CleanSea presentation is a byte-for-byte clone of clema with its own design system (ADR-0003):
// its generated copy under apps/web/public/apresentacao is outside the ORGANON DS gate.
const SKIP_PATHS = new Set([join(root, 'apps/web/public/apresentacao')]);
function walk(dir, exts, out = []) {
  if (!existsSync(dir) || SKIP_PATHS.has(dir)) return out;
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
    const src = walk(join(apps, a), ['.ts', '.tsx', '.css', '.js', '.mjs']).filter((f) => !relative(root, f).includes('/.'));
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

// --- Gate (T1.9) -----------------------------------------------------------
// node scripts/ds-audit.mjs --gate [--root <dir>] [--exceptions <arquivo>]
// Falha (exit 1) quando, em apps/** e packages/ui/**, houver:
//   hex        cor hex literal (#rgb, #rgba, #rrggbb, #rrggbbaa)
//   style-px   atributo/objeto style com px literal (ou número cru em style={{ }})
//   custom-prop definição de variável CSS --* fora de packages/design-system
// Aviso (não falha) até T3.5:
//   cleansea   import de @organon/cleansea-tokens
// Exceções: linhas de tabela em packages/design-system/EXCEPTIONS.md com o caminho
// (em `crase`). Aceita arquivo, diretório terminado em / e glob com * e **.
const GATE_SCOPE = ['apps', 'packages/ui'];
const GATE_EXT = ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.css', '.html', '.mdx'];
const GATE_SKIP = new Set([...SKIP, 'out']);
// Propriedades sem unidade no React (número cru não vira px).
const UNITLESS = new Set(['opacity', 'zIndex', 'flex', 'flexGrow', 'flexShrink', 'order', 'fontWeight', 'lineHeight', 'zoom', 'aspectRatio', 'scale', 'fillOpacity', 'strokeOpacity', 'gridRow', 'gridColumn', 'columnCount', 'animationIterationCount', 'tabSize', 'orphans', 'widows', 'floodOpacity', 'stopOpacity', 'strokeMiterlimit', 'gridArea', 'WebkitLineClamp', 'lineClamp']);

function gateWalk(dir, out = []) {
  if (!existsSync(dir) || SKIP_PATHS.has(dir)) return out;
  for (const n of readdirSync(dir)) {
    if (GATE_SKIP.has(n) || n.startsWith('.')) continue;
    const p = join(dir, n);
    const s = statSync(p);
    if (s.isDirectory()) gateWalk(p, out);
    else if (GATE_EXT.includes(extname(n))) out.push(p);
  }
  return out;
}

export function parseExceptions(md) {
  const pats = [];
  for (const line of md.split('\n')) {
    const t = line.trim();
    if (!t.startsWith('|') || /^\|[\s:|-]+\|?$/.test(t)) continue; // não é linha de tabela ou é separador
    for (const m of t.matchAll(/`([^`]+)`/g)) {
      const v = m[1].trim();
      if (/^(apps|packages)\//.test(v)) pats.push(v);
    }
    const first = t.split('|')[1]?.trim().replace(/`/g, '');
    if (first && /^(apps|packages)\/\S+$/.test(first) && !pats.includes(first)) pats.push(first);
  }
  return pats;
}

function globToRe(p) {
  const esc = p.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*\*/g, '\u0000').replace(/\*/g, '[^/]*').replace(/\u0000/g, '.*');
  return new RegExp(`^${esc}$`);
}
export function isExcepted(relPath, pats) {
  return pats.some((p) => (p.endsWith('/') ? relPath.startsWith(p) : p.includes('*') ? globToRe(p).test(relPath) : relPath === p));
}

const lineOf = (txt, idx) => txt.slice(0, idx).split('\n').length;
// Remove comentários preservando quebras de linha (para manter o número da linha).
const blank = (s) => s.replace(/[^\n]/g, ' ');
function stripComments(txt, ext) {
  let t = txt.replace(/\/\*[\s\S]*?\*\//g, blank);
  if (ext !== '.css') t = t.replace(/(^|[^:"'`\\])\/\/[^\n]*/g, (m, pre) => pre + blank(m.slice(pre.length)));
  if (ext === '.html' || ext === '.mdx') t = t.replace(/<!--[\s\S]*?-->/g, blank);
  return t;
}

// Extrai o conteúdo balanceado a partir de um '{' em txt[start].
function balanced(txt, start) {
  let depth = 0;
  for (let i = start; i < txt.length; i++) {
    if (txt[i] === '{') depth++;
    else if (txt[i] === '}' && --depth === 0) return txt.slice(start, i + 1);
  }
  return txt.slice(start);
}

const HEX_LIT = /(?<![\w&#/?=-])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g;
const PX_LIT = /(?<![\w.-])-?\d+(?:\.\d+)?px\b/;

export function scanText(txt, ext) {
  const hits = [];
  const t = stripComments(txt, ext);
  for (const m of t.matchAll(HEX_LIT)) hits.push({ rule: 'hex', line: lineOf(t, m.index), text: m[0] });

  // style="...px..." (HTML/JSX string)
  for (const m of t.matchAll(/\bstyle\s*=\s*(["'])([^"']*)\1/g)) {
    if (PX_LIT.test(m[2])) hits.push({ rule: 'style-px', line: lineOf(t, m.index), text: m[0].slice(0, 80) });
  }
  // style={{ ... }}, style: { ... } e const xStyle = { ... }
  for (const m of t.matchAll(/\bstyle\s*=\s*\{\s*(?=\{)|\b[sS]tyle\s*:\s*(?=\{)|\b\w*[sS]tyles?\s*(?::\s*[\w.<>[\]]+\s*)?=\s*(?=\{)/g)) {
    const body = balanced(t, m.index + m[0].length);
    const px = body.match(PX_LIT);
    let bad = px ? px[0] : null;
    if (!bad && (ext === '.tsx' || ext === '.jsx' || ext === '.ts' || ext === '.js')) {
      for (const kv of body.matchAll(/(?:^|[{,\s])['"]?([A-Za-z]+)['"]?\s*:\s*(-?\d+(?:\.\d+)?)\s*(?=[,}\n])/g)) {
        if (!UNITLESS.has(kv[1]) && Number(kv[2]) !== 0) { bad = `${kv[1]}: ${kv[2]}`; break; }
      }
    }
    if (bad) hits.push({ rule: 'style-px', line: lineOf(t, m.index), text: `${m[0].trim()}… ${bad}` });
  }

  // --x: valor (CSS) e '--x': valor (objetos JS) e setProperty('--x', …)
  const defRe = ext === '.css' ? /(?:^|[;{\s])(--[A-Za-z0-9_-]+)\s*:/g : /(?:['"`](--[A-Za-z0-9_-]+)['"`](?:\s+as\s+\w+)?\s*\]?\s*:)|setProperty\(\s*['"`](--[A-Za-z0-9_-]+)/g;
  for (const m of t.matchAll(defRe)) hits.push({ rule: 'custom-prop', line: lineOf(t, m.index + (m[0].search(/--/))), text: m[1] ?? m[2] });

  for (const m of t.matchAll(/(?:from\s+|import\s*\(\s*|require\(\s*|@import\s+(?:url\()?)['"]@organon\/cleansea-tokens[^'"]*['"]/g)) {
    hits.push({ rule: 'cleansea', line: lineOf(t, m.index), text: m[0] });
  }
  return hits;
}

export function runGate({ root: base = root, exceptionsFile } = {}) {
  const excFile = exceptionsFile ?? join(base, 'packages/design-system/EXCEPTIONS.md');
  const pats = existsSync(excFile) ? parseExceptions(readFileSync(excFile, 'utf8')) : [];
  const errors = [], warnings = [], excepted = [];
  let scanned = 0;
  for (const scope of GATE_SCOPE) {
    for (const f of gateWalk(join(base, scope))) {
      scanned++;
      const r = relative(base, f).split('\\').join('/');
      for (const h of scanText(readFileSync(f, 'utf8'), extname(f))) {
        const item = { file: r, ...h };
        if (h.rule === 'cleansea') warnings.push(item);
        else if (isExcepted(r, pats)) excepted.push(item);
        else errors.push(item);
      }
    }
  }
  return { scanned, exceptions: pats, errors, warnings, excepted };
}

function printGate(res) {
  const fmt = (h) => `  ${h.file}:${h.line}  [${h.rule}] ${h.text}`;
  const by = (rule) => res.errors.filter((e) => e.rule === rule).length;
  console.log(`ds-gate: ${res.scanned} arquivos em ${GATE_SCOPE.join(', ')} · exceções ${res.exceptions.length}`);
  if (res.errors.length) console.error(`ds-gate: FALHOU — ${res.errors.length} violação(ões) (hex ${by('hex')} · style-px ${by('style-px')} · custom-prop ${by('custom-prop')})\n` + res.errors.map(fmt).join('\n'));
  if (res.warnings.length) console.warn(`ds-gate: aviso — ${res.warnings.length} import(s) de @organon/cleansea-tokens (vira erro em T3.5)\n` + res.warnings.map(fmt).join('\n'));
  if (res.excepted.length) console.log(`ds-gate: ${res.excepted.length} ocorrência(s) coberta(s) por EXCEPTIONS.md`);
  if (!res.errors.length) console.log('ds-gate: ok');
}

const argVal = (flag) => {
  const k = process.argv.indexOf(flag);
  return k > 0 ? process.argv[k + 1] : undefined;
};
const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain && process.argv.includes('--gate')) {
  const base = argVal('--root') ? resolve(argVal('--root')) : root;
  const res = runGate({ root: base, exceptionsFile: argVal('--exceptions') && resolve(argVal('--exceptions')) });
  if (process.argv.includes('--json')) {
    const out = resolve(argVal('--json'));
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, JSON.stringify(res, null, 2) + '\n');
  }
  printGate(res);
  process.exit(res.errors.length ? 1 : 0);
}
if (!isMain) {
  // Importado (testes): não roda a auditoria completa.
} else {
// --- Fontes ---------------------------------------------------------------
const musetokens = [join(adminPolis, 'src/styles/tokens.css')];
const clemaBundle = readdirSync(join(clemaDir, '_ds')).map((d) => join(clemaDir, '_ds', d, '_ds_bundle.css'));
const abapTokens = [join(root, 'legacy/abap/apps/abap/app/app.css')];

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
  adminPolisFound: existsSync(adminPolis),
  tokens: [
    tokenSource('SOT POLIS Landing + Dashboard (ADMIN_POLIS tokens.css, Muse)', musetokens),
    tokenSource('SOT CLEMA /app (_ds_bundle.css)', clemaBundle),
    tokenSource('FORA (não usar) ABAP (app.css, shadcn)', abapTokens),
    tokenSource('ORGANON @organon/design-system (src/generated/tokens.css)', [join(root, 'packages/design-system/src/generated/tokens.css')]),
    tokenSource('ORGANON @organon/cleansea-tokens (transitório)', [join(root, 'packages/cleansea-tokens/dist/tokens.css')]),
  ],
  adminPolisSharedSource: sharedSource(),
  styles: [
    styleUsage('SOT POLIS Landing (ADMIN_POLIS src/landing + pages)', files(LANDING)),
    styleUsage('SOT POLIS Dashboard (ADMIN_POLIS workspace/viz/document/deliverables/presenter)', files(DASHBOARD)),
    styleUsage('SOT CLEMA /app (Cleansea App.dc.html)', [join(clemaDir, 'Cleansea App.dc.html')]),
    styleUsage('FORA (não usar) ABAP (app + src)', walk(join(root, 'legacy/abap/apps/abap/app'), ['.tsx', '.css']).concat(walk(join(root, 'legacy/abap/apps/abap/src/components'), ['.tsx'])), abapTokens),
  ],
  components: [
    components('SOT ADMIN_POLIS primitives (compartilhados Landing+Dashboard)', [ap('design-system/primitives')]),
    components('SOT POLIS Landing (sections/layout/mockups)', [ap('landing')]),
    components('SOT POLIS Dashboard (workspace + viz + document + deliverables + presenter)', DASHBOARD),
    components('FORA (não usar) ABAP ui + patterns + canvas', [join(root, 'legacy/abap/apps/abap/src/components'), join(root, 'legacy/abap/apps/abap/app/components')]),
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
}
