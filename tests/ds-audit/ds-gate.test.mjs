// Testes do modo --gate de scripts/ds-audit.mjs (T1.9).
// Rodar: node --test tests/ds-audit/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { scanText, parseExceptions, isExcepted, runGate } from '../../scripts/ds-audit.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '../..');
const script = join(repo, 'scripts/ds-audit.mjs');
const fx = (name) => join(here, 'fixtures', name);
const gate = (...args) => spawnSync(process.execPath, [script, '--gate', ...args], { encoding: 'utf8' });
const rules = (hits) => hits.map((h) => h.rule).sort();

test('fixture limpa: exit 0', () => {
  const r = gate('--root', fx('clean'));
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /ds-gate: ok/);
});

test('fixture suja: exit 1 e lista cada violação', () => {
  const r = gate('--root', fx('dirty'));
  assert.equal(r.status, 1, r.stdout + r.stderr);
  for (const s of ['#ff0000', '#abc', '--brand', 'width: 120', '8px', 'padding: 4px', '--local', '--other', '#00FF00CC', '--chip-w', 'padding: 16']) {
    assert.ok(r.stderr.includes(s), `esperava "${s}" em:\n${r.stderr}`);
  }
});

test('cleansea-tokens é aviso, não erro', () => {
  const res = runGate({ root: fx('dirty') });
  assert.equal(res.warnings.length, 1);
  assert.equal(res.warnings[0].rule, 'cleansea');
  assert.ok(!res.errors.some((e) => e.rule === 'cleansea'));
});

test('EXCEPTIONS.md: arquivo e glob ficam fora dos erros', () => {
  const res = runGate({ root: fx('dirty') });
  const files = res.excepted.map((e) => e.file).sort();
  assert.deepEqual(files, ['apps/web/app/legacy-ok.css', 'packages/ui/vendor/x/v.css']);
  assert.ok(!res.errors.some((e) => e.file === 'apps/web/app/legacy-ok.css'));
});

test('sem --gate a saída antiga continua (relatório de auditoria)', () => {
  const r = spawnSync(process.execPath, [script], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /^TOKENS /m);
  assert.doesNotMatch(r.stdout, /ds-gate/);
});

test('parseExceptions: ignora cabeçalho/separador e aceita caminho sem crase na 1ª coluna', () => {
  const md = '| O quê | Por quê |\n|---|---|\n| `apps/web/a.css` | x |\n| apps/web/b/ | y |\n| texto | `packages/ui/c/**` |\nfora `apps/z.css`';
  assert.deepEqual(parseExceptions(md), ['apps/web/a.css', 'apps/web/b/', 'packages/ui/c/**']);
  assert.ok(isExcepted('apps/web/b/x/y.css', ['apps/web/b/']));
  assert.ok(isExcepted('packages/ui/c/d/e.tsx', ['packages/ui/c/**']));
  assert.ok(!isExcepted('packages/ui/cc/e.tsx', ['packages/ui/c/**']));
});

test('scanText: falsos positivos comuns não contam', () => {
  const ok = [
    ['<a href="#main">x</a>', '.tsx'],
    ['const u = "https://x.dev/#abc";', '.ts'],
    ['// #ffffff em comentário', '.ts'],
    ['/* #ffffff --a: 1 */ .a{color:var(--color-text)}', '.css'],
    ['<p style={{ opacity: 0.4, zIndex: 3, margin: 0, flex: 1 }} />', '.tsx'],
    ['<p style={{ inlineSize: "var(--hit-min)" }} />', '.tsx'],
    ['.a { width: calc(100% - var(--space-4)); }', '.css'],
  ];
  for (const [src, ext] of ok) assert.deepEqual(scanText(src, ext), [], src);
});

test('scanText: detecta cada regra', () => {
  assert.deepEqual(rules(scanText('.a{color:#0af}', '.css')), ['hex']);
  assert.deepEqual(rules(scanText('<p style={{ width: 12 }} />', '.tsx')), ['style-px']);
  assert.deepEqual(rules(scanText('<p style={{ width: "12px" }} />', '.tsx')), ['style-px']);
  assert.deepEqual(rules(scanText('<p style="top: 3px" />', '.html')), ['style-px']);
  assert.deepEqual(rules(scanText(':root{--x: 1}', '.css')), ['custom-prop']);
  assert.deepEqual(rules(scanText('el.style.setProperty("--x", "1")', '.ts')), ['custom-prop']);
  assert.deepEqual(rules(scanText("@import '@organon/cleansea-tokens/tokens.css';", '.css')), ['cleansea']);
});

test('linha reportada é a linha real', () => {
  const hits = scanText('a\nb\n.c{color:#123}', '.css');
  assert.equal(hits[0].line, 3);
});
