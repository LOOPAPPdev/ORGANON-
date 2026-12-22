// The clone must stay byte-identical to the clema source, and the build must only move paths.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { APP_A11Y_JS, APP_MARKUP, build, rewritePaths, ROUTES } from '../build.mjs';

const SRC = join(dirname(fileURLToPath(import.meta.url)), '..', 'src');
const SOURCE = JSON.parse(readFileSync(join(SRC, 'SOURCE.json'), 'utf8'));
const sha = (f) => createHash('sha256').update(readFileSync(join(SRC, f))).digest('hex');

test('src/ é idêntico ao clema (sha256 de cada arquivo)', () => {
  assert.ok(Object.keys(SOURCE.sha256).length >= 10);
  for (const [f, h] of Object.entries(SOURCE.sha256)) assert.equal(sha(f), h, f);
});

test('rewritePaths só troca caminhos do clema', () => {
  assert.equal(rewritePaths('<a href="/app">'), `<a href="${ROUTES['/app']}">`);
  assert.equal(rewritePaths('<a href="/">'), '<a href="/apresentacao/">');
  assert.equal(rewritePaths('<a href="/apresentacao#3">'), '<a href="/apresentacao/guiada#3">');
  assert.equal(rewritePaths('<a href="/roteiro">'), '<a href="/apresentacao/roteiro">');
  assert.equal(rewritePaths('src="/apps" href="/x" "/app/y"'), 'src="/apps" href="/x" "/app/y"');
});

test('build: páginas e assets em /apresentacao, tokens e estilos sem mudança', () => {
  const out = build(mkdtempSync(join(tmpdir(), 'cleansea-')));
  for (const f of ['index.html', 'guiada.html', 'roteiro.html', 'app.html', 'support.js', 'cleansea-tracking/widget.css']) {
    assert.ok(existsSync(join(out, f)), f);
  }
  for (const f of Object.keys(SOURCE.sha256).filter((x) => x.startsWith('app/') && !x.endsWith('.html'))) {
    const rel = f.slice('app/'.length);
    assert.equal(createHash('sha256').update(readFileSync(join(out, rel))).digest('hex'), SOURCE.sha256[f], rel);
  }
  const hub = readFileSync(join(out, 'index.html'), 'utf8');
  assert.match(hub, /href="\/apresentacao\/guiada"/);
  assert.match(hub, /noindex/);
  assert.match(hub, /SIMULADO/);
  assert.match(hub, /<aside aria-label="Aviso do protótipo"/);
  assert.match(hub, /id="organon-a11y"/);
  assert.doesNotMatch(hub, /aria-label="Etapa \$\{i\+1\}/);
  assert.doesNotMatch(hub, /["']\/(app|roteiro)["']/);
  const guiada = readFileSync(join(out, 'guiada.html'), 'utf8');
  assert.doesNotMatch(guiada, /aria-label="Etapa \$\{i\+1\}/);
  assert.match(guiada, /<iframe[^>]+src="\/apresentacao\/app"/);
  // The prototype HTML differs from the source only by the notice, the robots meta and the accessibility layer.
  const app = readFileSync(join(out, 'app.html'), 'utf8');
  const original = readFileSync(join(SRC, 'app', 'Cleansea App.dc.html'), 'utf8');
  let undone = app.replace(`${APP_A11Y_JS}\n`, '');
  for (const [from, to] of APP_MARKUP) {
    assert.ok(undone.includes(to), to);
    undone = undone.replace(to, from);
  }
  const stripped = undone.replace(/\n<meta name="robots" content="noindex, nofollow">/, '').replace(/<aside aria-label="Aviso do protótipo"[^]*?<\/aside>/, '').replace(/<style id="organon-a11y">[^]*?<\/style>\n/, '').replace('<html lang="pt-BR">', '<html>').replace(/<title>Protótipo CleanSea[^<]*<\/title>\n/, '');
  assert.equal(stripped, original);
});
