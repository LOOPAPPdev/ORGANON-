#!/usr/bin/env node
// Teste de propagação do design system (T2.7 · ORGANON-DS-VALIDATION-001, controle "Propagação").
//
// Prova: mudar `color.action` na fonte de `@organon/design-system` muda o build de TODOS os
// consumidores, sem editar nenhum app.
//
// Passos:
//   1. Detecta a fonte de color.action: DTCG `packages/design-system/themes/light.json` ou
//      `tokens/colors.json` (color.action.$value); senão `src/tokens.css` / `src/generated/tokens.css`
//      (primeira `--color-action:`). Fotografa packages/design-system inteiro (fonte + src/generated)
//      e restaura tudo no fim.
//   2. Descobre os consumidores: workspaces em apps/* com script `build` que dependem de
//      @organon/design-system ou @organon/ui.
//   3. Build "antes" → hash dos artefatos (CSS; sem CSS, os demais arquivos de texto do build).
//   4. Troca a cor por uma sentinela, build "depois", hash de novo.
//   5. RESTAURA packages/design-system (finally; também em SIGINT/SIGTERM) e confere byte a byte.
//   6. Confere que `git status` de apps/ não mudou (nenhum app editado) e rebuilda com a fonte
//      original (o build/ não fica com a cor sentinela).
//
// Saída: 0 = todos os consumidores mudaram · 1 = algum não mudou, app editado ou erro ·
//        2 = não aplicável (nenhum consumidor; ex.: apps/web ainda é o starter Next).
//        Com --allow-missing, o caso 2 sai 0 (para o CI enquanto o app RR7 não existe).
//
// Exige o app RR7 (apps/web, T1.4+) consumindo @organon/design-system/tokens.css.
// Build padrão por consumidor: `pnpm turbo run build --force --filter=<nome>...`
// (o `...` inclui o build do design-system, se houver). Sobrescreva com PROPAGATION_BUILD_CMD
// (use {name} e {dir}).
// Uso: node scripts/propagation-check.mjs [--root <dir>] [--allow-missing] [--json <arquivo>]
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { join, resolve, dirname, extname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { execSync, spawnSync } from 'node:child_process';

export const SENTINEL = '#7A00C3'; // cor de teste, distinta de qualquer token
const OUT_DIRS = ['build', 'dist', '.next/static', 'out'];
const CSS_EXT = new Set(['.css']);
const TEXT_EXT = new Set(['.css', '.js', '.mjs', '.cjs', '.html', '.json']);
const DS_DEPS = ['@organon/design-system', '@organon/ui'];

const hasDtcgAction = (file) => {
  try {
    const a = JSON.parse(readFileSync(file, 'utf8'))?.color?.action;
    return !!a && typeof a === 'object' && ('$value' in a || (a.DEFAULT && '$value' in a.DEFAULT));
  } catch { return false; }
};
// Fonte de color.action: DTCG (tema claro semântico, depois tokens/colors.json) ou CSS de origem.
export function detectSource(root) {
  const ds = join(root, 'packages/design-system');
  for (const f of ['themes/light.json', 'tokens/colors.json'].map((x) => join(ds, x))) {
    if (existsSync(f) && hasDtcgAction(f)) return { kind: 'dtcg', file: f };
  }
  for (const f of ['src/tokens.css', 'src/generated/tokens.css'].map((x) => join(ds, x))) {
    if (existsSync(f)) return { kind: 'css', file: f };
  }
  return null;
}

// Foto de packages/design-system (fonte + saídas geradas versionadas) para restaurar tudo.
const SNAP_SKIP = new Set(['node_modules', '.turbo', 'dist']);
export function snapshot(dir, out = new Map()) {
  if (!existsSync(dir)) return out;
  for (const n of readdirSync(dir)) {
    if (SNAP_SKIP.has(n)) continue;
    const p = join(dir, n);
    if (statSync(p).isDirectory()) snapshot(p, out);
    else out.set(p, readFileSync(p));
  }
  return out;
}
export function restoreSnapshot(dir, snap) {
  let changed = 0;
  for (const [p, buf] of snap) {
    if (!existsSync(p) || !readFileSync(p).equals(buf)) { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, buf); changed++; }
  }
  for (const p of snapshot(dir).keys()) if (!snap.has(p)) { rmSync(p); changed++; }
  return changed;
}
const sameSnapshot = (a, b) => a.size === b.size && [...a].every(([p, buf]) => b.get(p)?.equals(buf));

// Devolve o novo conteúdo com color.action = SENTINEL (ou lança se não achar).
export function mutate(src, content, value = SENTINEL) {
  if (src.kind === 'dtcg') {
    const j = JSON.parse(content);
    const node = j?.color?.action;
    if (!node) throw new Error('DTCG sem color.action');
    if (typeof node === 'object' && '$value' in node) node.$value = value;
    else if (typeof node === 'object' && node.DEFAULT && '$value' in node.DEFAULT) node.DEFAULT.$value = value;
    else throw new Error('color.action sem $value');
    return JSON.stringify(j, null, 2) + '\n';
  }
  const re = /(--color-action\s*:\s*)([^;]+)(;)/;
  if (!re.test(content)) throw new Error('tokens.css sem --color-action');
  return content.replace(re, `$1${value}$3`);
}

export function findConsumers(root) {
  const apps = join(root, 'apps');
  const out = [];
  if (!existsSync(apps)) return out;
  for (const a of readdirSync(apps).sort()) {
    const pj = join(apps, a, 'package.json');
    if (!existsSync(pj)) continue;
    const pkg = JSON.parse(readFileSync(pj, 'utf8'));
    const deps = { ...pkg.dependencies, ...pkg.devDependencies };
    const uses = DS_DEPS.filter((d) => d in deps);
    const reason = !uses.length ? `não depende de ${DS_DEPS.join(' nem ')}` : !pkg.scripts?.build ? 'sem script build' : null;
    out.push({ name: pkg.name ?? a, dir: join(apps, a), uses, skip: reason });
  }
  return out;
}

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const n of readdirSync(dir)) {
    if (n === 'node_modules' || n === 'cache') continue;
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

// Hash dos artefatos do build do consumidor. Prefere CSS; sem CSS usa os arquivos de texto.
export function hashOutputs(dir) {
  const all = OUT_DIRS.flatMap((d) => walk(join(dir, d)));
  let files = all.filter((f) => CSS_EXT.has(extname(f)));
  let kind = 'css';
  if (!files.length) { files = all.filter((f) => TEXT_EXT.has(extname(f))); kind = 'text'; }
  files.sort();
  const h = createHash('sha256');
  let text = '';
  for (const f of files) {
    const c = readFileSync(f, 'utf8');
    h.update(relative(dir, f)).update('\0').update(c).update('\0');
    text += c;
  }
  return { kind, files: files.length, hash: files.length ? h.digest('hex').slice(0, 16) : null, hasSentinel: text.toLowerCase().includes(SENTINEL.toLowerCase()) };
}

function gitAppsState(root) {
  const r = spawnSync('git', ['status', '--porcelain', '--', 'apps'], { cwd: root, encoding: 'utf8' });
  if (r.status !== 0) return null;
  const d = spawnSync('git', ['diff', '--', 'apps'], { cwd: root, encoding: 'utf8' });
  return createHash('sha256').update(r.stdout).update(d.stdout ?? '').digest('hex');
}

export function defaultBuild(root) {
  return (c) => {
    const tpl = process.env.PROPAGATION_BUILD_CMD ?? 'pnpm turbo run build --force --filter={name}...';
    const cmd = tpl.replaceAll('{name}', c.name).replaceAll('{dir}', c.dir);
    execSync(cmd, { cwd: root, stdio: ['ignore', 'inherit', 'inherit'], env: { ...process.env, TURBO_UI: 'false' } });
  };
}

// Núcleo testável: build(consumer) é injetado.
export function runPropagation({ root, build = defaultBuild(root), log = console.log }) {
  const src = detectSource(root);
  if (!src) return { status: 2, reason: 'fonte do design-system não encontrada' };
  const consumers = findConsumers(root);
  const active = consumers.filter((c) => !c.skip);
  for (const c of consumers.filter((c) => c.skip)) log(`propagation: SKIP ${c.name} (${c.skip})`);
  if (!active.length) return { status: 2, reason: 'nenhum consumidor de @organon/design-system com build', source: relative(root, src.file), consumers };

  const original = readFileSync(src.file, 'utf8');
  const dsDir = join(root, 'packages/design-system');
  const snap = snapshot(dsDir);
  const restore = () => restoreSnapshot(dsDir, snap);
  const onSignal = (sig) => { restore(); process.exit(sig === 'SIGINT' ? 130 : 143); };
  process.once('SIGINT', onSignal);
  process.once('SIGTERM', onSignal);
  const gitBefore = gitAppsState(root);
  const results = [];
  try {
    log(`propagation: fonte ${relative(root, src.file)} (${src.kind}) · consumidores ${active.map((c) => c.name).join(', ')}`);
    for (const c of active) { build(c); c.before = hashOutputs(c.dir); }
    writeFileSync(src.file, mutate(src, original));
    for (const c of active) { build(c); c.after = hashOutputs(c.dir); }
  } finally {
    restore();
    process.removeListener('SIGINT', onSignal);
    process.removeListener('SIGTERM', onSignal);
  }
  const restored = sameSnapshot(snap, snapshot(dsDir));
  // Rebuild com a fonte original: não deixa build/ com a cor sentinela.
  try { for (const c of active) build(c); } catch (e) { log(`propagation: aviso — rebuild final falhou (${e.message}); rode o build de novo`); }
  const gitAfter = gitAppsState(root);
  const appsUntouched = gitBefore === gitAfter;
  for (const c of active) {
    const changed = !!c.before.hash && c.before.hash !== c.after.hash;
    results.push({ name: c.name, kind: c.after.kind, files: c.after.files, before: c.before.hash, after: c.after.hash, changed, sentinelInBuild: c.after.hasSentinel });
    log(`propagation: ${changed ? 'MUDOU ' : 'IGUAL '} ${c.name} [${c.after.kind}, ${c.after.files} arqs] ${c.before.hash} → ${c.after.hash} · sentinela ${c.after.hasSentinel ? 'presente' : 'ausente'}`);
  }
  log(`propagation: fonte restaurada ${restored} · apps sem edição ${appsUntouched}${gitBefore === null ? ' (sem git: não verificado)' : ''}`);
  const ok = restored && appsUntouched && results.every((r) => r.changed);
  return { status: ok ? 0 : 1, source: relative(root, src.file), restored, appsUntouched, results, skipped: consumers.filter((c) => c.skip).map(({ name, skip }) => ({ name, skip })) };
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const arg = (f) => { const i = process.argv.indexOf(f); return i > 0 ? process.argv[i + 1] : undefined; };
  const root = resolve(arg('--root') ?? join(dirname(fileURLToPath(import.meta.url)), '..'));
  let res;
  try {
    res = runPropagation({ root });
  } catch (e) {
    console.error(`propagation: ERRO ${e.message}`);
    process.exit(1);
  }
  if (arg('--json')) {
    const out = resolve(arg('--json'));
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, JSON.stringify(res, null, 2) + '\n');
  }
  if (res.status === 2) {
    console.warn(`propagation: NÃO APLICÁVEL — ${res.reason}. Exige apps/web (RR7) consumindo @organon/design-system.`);
    process.exit(process.argv.includes('--allow-missing') ? 0 : 2);
  }
  console.log(`propagation: ${res.status === 0 ? 'PASSOU' : 'FALHOU'}`);
  process.exit(res.status);
}
