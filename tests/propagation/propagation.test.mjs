// Testes da lógica de scripts/propagation-check.mjs (T2.7) com monorepo-fixture temporário.
// Rodar: node --test 'tests/propagation/*.test.mjs'
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { detectSource, mutate, findConsumers, runPropagation, SENTINEL } from '../../scripts/propagation-check.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const script = resolve(here, '../../scripts/propagation-check.mjs');
const TOKENS = ':root {\n  --color-action: #005AC0;\n  --color-bg: #FCFCFC;\n}\n[data-theme="dark"] { --color-bg: #17171A; }\n';
const quiet = () => {};

function write(p, c) { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, c); }
function pkg(name, deps, build = true) {
  return JSON.stringify({ name, private: true, scripts: build ? { build: 'node build.mjs' } : {}, dependencies: deps });
}
// "Build" de app que consome o token: copia tokens.css para dist/app.css.
const CONSUMES = "import{readFileSync,mkdirSync,writeFileSync}from'node:fs';mkdirSync('dist',{recursive:true});writeFileSync('dist/app.css',readFileSync('../../packages/design-system/src/tokens.css','utf8')+'.a{color:var(--color-action)}');";
// "Build" de app que ignora o DS (CSS próprio): não muda.
const IGNORES = "import{mkdirSync,writeFileSync}from'node:fs';mkdirSync('dist',{recursive:true});writeFileSync('dist/app.css','.a{color:red}');";

function fixture({ git = false, consumers = { web: CONSUMES } } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'organon-prop-'));
  write(join(root, 'packages/design-system/src/tokens.css'), TOKENS);
  for (const [name, code] of Object.entries(consumers)) {
    write(join(root, `apps/${name}/package.json`), pkg(name, { '@organon/design-system': 'workspace:*' }));
    write(join(root, `apps/${name}/build.mjs`), code);
  }
  write(join(root, 'apps/legacy-next/package.json'), pkg('legacy-next', { next: '16' }));
  if (git) {
    const g = (...a) => spawnSync('git', a, { cwd: root, encoding: 'utf8' });
    g('init', '-q'); g('-c', 'user.email=t@t', '-c', 'user.name=t', 'add', '-A');
    g('-c', 'user.email=t@t', '-c', 'user.name=t', 'commit', '-qm', 'init');
    write(join(root, '.gitignore'), 'dist\n');
  }
  return root;
}
const nodeBuild = (c) => {
  const r = spawnSync(process.execPath, ['build.mjs'], { cwd: c.dir, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr);
};

test('detectSource prefere DTCG e cai para tokens.css', () => {
  const root = fixture();
  assert.equal(detectSource(root).kind, 'css');
  write(join(root, 'packages/design-system/tokens/colors.json'), JSON.stringify({ color: { action: { $type: 'color', $value: '#005AC0' } } }));
  assert.equal(detectSource(root).kind, 'dtcg');
  rmSync(root, { recursive: true, force: true });
});

test('mutate troca só a primeira --color-action (CSS) e color.action.$value (DTCG)', () => {
  const css = mutate({ kind: 'css' }, TOKENS);
  assert.match(css, new RegExp(`--color-action: ${SENTINEL};`));
  assert.match(css, /--color-bg: #FCFCFC;/);
  const j = JSON.parse(mutate({ kind: 'dtcg' }, JSON.stringify({ color: { action: { $value: '#005AC0' } } })));
  assert.equal(j.color.action.$value, SENTINEL);
  assert.throws(() => mutate({ kind: 'css' }, ':root{}'));
});

test('findConsumers ignora app que não depende do DS', () => {
  const root = fixture();
  const c = findConsumers(root);
  assert.deepEqual(c.filter((x) => !x.skip).map((x) => x.name), ['web']);
  assert.match(c.find((x) => x.name === 'legacy-next').skip, /não depende/);
  rmSync(root, { recursive: true, force: true });
});

test('passa quando todos os consumidores mudam; fonte restaurada; apps intactos', () => {
  const root = fixture({ git: true, consumers: { web: CONSUMES, mobile: CONSUMES } });
  const res = runPropagation({ root, build: nodeBuild, log: quiet });
  assert.equal(res.status, 0, JSON.stringify(res));
  assert.ok(res.results.every((r) => r.changed && r.sentinelInBuild));
  assert.equal(res.appsUntouched, true);
  assert.equal(readFileSync(join(root, 'packages/design-system/src/tokens.css'), 'utf8'), TOKENS);
  rmSync(root, { recursive: true, force: true });
});

test('falha quando um consumidor não muda', () => {
  const root = fixture({ consumers: { web: CONSUMES, rogue: IGNORES } });
  const res = runPropagation({ root, build: nodeBuild, log: quiet });
  assert.equal(res.status, 1);
  assert.deepEqual(res.results.filter((r) => !r.changed).map((r) => r.name), ['rogue']);
  rmSync(root, { recursive: true, force: true });
});

test('falha quando o build edita um app (git)', () => {
  const root = fixture({ git: true });
  let n = 0;
  const res = runPropagation({ root, log: quiet, build: (c) => { nodeBuild(c); if (n++ === 1) writeFileSync(join(c.dir, 'build.mjs'), CONSUMES + '\n//x'); } });
  assert.equal(res.status, 1);
  assert.equal(res.appsUntouched, false);
  rmSync(root, { recursive: true, force: true });
});

test('restaura a fonte mesmo se o build "depois" lançar erro', () => {
  const root = fixture();
  let n = 0;
  assert.throws(() => runPropagation({ root, log: quiet, build: (c) => { if (n++ === 1) throw new Error('boom'); nodeBuild(c); } }), /boom/);
  assert.equal(readFileSync(join(root, 'packages/design-system/src/tokens.css'), 'utf8'), TOKENS);
  rmSync(root, { recursive: true, force: true });
});

test('CLI: sem consumidores → exit 2; com --allow-missing → 0; com consumidor → 0', () => {
  const empty = mkdtempSync(join(tmpdir(), 'organon-prop-'));
  write(join(empty, 'packages/design-system/src/tokens.css'), TOKENS);
  write(join(empty, 'apps/web/package.json'), pkg('web', { next: '16' }));
  assert.equal(spawnSync(process.execPath, [script, '--root', empty], { encoding: 'utf8' }).status, 2);
  assert.equal(spawnSync(process.execPath, [script, '--root', empty, '--allow-missing'], { encoding: 'utf8' }).status, 0);
  rmSync(empty, { recursive: true, force: true });

  const root = fixture();
  const r = spawnSync(process.execPath, [script, '--root', root], { encoding: 'utf8', env: { ...process.env, PROPAGATION_BUILD_CMD: `cd {dir} && "${process.execPath}" build.mjs` } });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /MUDOU\s+web/);
  assert.match(r.stdout, /PASSOU/);
  rmSync(root, { recursive: true, force: true });
});

test('repo real: build que falha → exit ≠ 0 e packages/design-system intacto', () => {
  const repo = resolve(here, '../..');
  const st = () => spawnSync('git', ['status', '--porcelain', '--', 'packages/design-system'], { cwd: repo, encoding: 'utf8' }).stdout;
  const before = st();
  const r = spawnSync(process.execPath, [script, '--allow-missing'], { encoding: 'utf8', env: { ...process.env, PROPAGATION_BUILD_CMD: 'false' } });
  // 0 só se não houver consumidor (tolerado); com consumidor o build "false" falha fechado.
  if (/NÃO APLICÁVEL/.test(r.stderr)) assert.equal(r.status, 0);
  else assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.equal(st(), before);
});

test('DTCG: prefere themes/light.json com color.action e restaura src/generated', () => {
  const root = fixture({ consumers: {} });
  const theme = JSON.stringify({ color: { action: { $type: 'color', $value: '{color.palette.blue}' } } }, null, 2) + '\n';
  write(join(root, 'packages/design-system/tokens/colors.json'), JSON.stringify({ color: { palette: { blue: { $value: '#005AC0' } } } }));
  write(join(root, 'packages/design-system/themes/light.json'), theme);
  // "build" do DS: gera src/generated/tokens.css a partir do tema; o app copia o gerado.
  const gen = join(root, 'packages/design-system/src/generated/tokens.css');
  write(gen, ':root{--color-action:#005AC0}');
  write(join(root, 'apps/web/package.json'), pkg('web', { '@organon/design-system': 'workspace:*' }));
  write(join(root, 'apps/web/build.mjs'), "import{readFileSync,mkdirSync,writeFileSync}from'node:fs';mkdirSync('dist',{recursive:true});writeFileSync('dist/a.css',readFileSync('../../packages/design-system/src/generated/tokens.css','utf8'));");
  assert.equal(detectSource(root).file, join(root, 'packages/design-system/themes/light.json'));
  const build = (c) => {
    const v = JSON.parse(readFileSync(join(root, 'packages/design-system/themes/light.json'), 'utf8')).color.action.$value;
    writeFileSync(gen, `:root{--color-action:${v.startsWith('{') ? '#005AC0' : v}}`);
    if (!v.startsWith('{')) write(join(root, 'packages/design-system/src/generated/extra.css'), '/* novo */');
    nodeBuild(c);
  };
  const res = runPropagation({ root, build, log: quiet });
  assert.equal(res.status, 0, JSON.stringify(res));
  assert.equal(readFileSync(gen, 'utf8'), ':root{--color-action:#005AC0}');
  assert.equal(readFileSync(join(root, 'packages/design-system/themes/light.json'), 'utf8'), theme);
  assert.equal(existsSync(join(root, 'packages/design-system/src/generated/extra.css')), false);
  rmSync(root, { recursive: true, force: true });
});
