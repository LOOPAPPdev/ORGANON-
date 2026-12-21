#!/usr/bin/env node
// Writes the cloned clema prototype under <outDir>/apresentacao/ (ADR-0003).
// The files in src/ stay byte-identical to the source (see SOURCE.json). This script only:
//   1. maps the clema paths to the ORGANON paths (/ → /apresentacao/, /app → /apresentacao/app, ...);
//   2. adds the same visible notice and noindex the clema Worker added at request time.
// Tokens, styles and scripts are never changed.
import { cpSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const SRC = join(HERE, 'src');
export const BASE = '/apresentacao';

/** clema path → ORGANON path. */
export const ROUTES = {
  '/': `${BASE}/`,
  '/apresentacao': `${BASE}/guiada`,
  '/roteiro': `${BASE}/roteiro`,
  '/app': `${BASE}/app`,
};

/** Page file in src/pages → output file (Workers assets serve x.html at /x and index.html at /). */
const PAGES = { 'hub.html': 'index.html', 'apresentacao.html': 'guiada.html', 'roteiro.html': 'roteiro.html' };
const APP_ENTRY = 'Cleansea App.dc.html';

const NOTICE = 'Protótipo de design — dados simulados (SIMULADO), sem integrações reais. Não é o app de produção.';
// Same markup and inline style as the clema Worker banner (deploy/prototipo/src/worker.js); only the links move.
const BANNER = `<div role="note" style="font:600 13px/1.4 system-ui,sans-serif;background:#1d1d1f;color:#fff;padding:8px 16px;text-align:center">${NOTICE} <a href="${ROUTES['/']}" style="color:#6cb6ff;margin-left:8px">Painel</a> <a href="${ROUTES['/apresentacao']}" style="color:#6cb6ff;margin-left:8px">Apresentação guiada</a></div>`;
const ROBOTS = '<meta name="robots" content="noindex, nofollow">';

/** Rewrites only quoted absolute clema paths ("/app", '/roteiro', "/apresentacao#3", ...). */
export function rewritePaths(html) {
  return html.replace(/(["'`])(\/(?:app|apresentacao|roteiro)?)(?=["'`#?])/g, (m, q, p) => (p in ROUTES ? q + ROUTES[p] : m));
}

export function decorate(html, { banner = true } = {}) {
  let out = html.replace(/<head([^>]*)>/i, (m) => `${m}\n${ROBOTS}`);
  if (banner) out = out.replace(/<body([^>]*)>/i, (m) => `${m}${BANNER}`);
  return out;
}

export function build(outDir) {
  const out = join(resolve(outDir), BASE.slice(1));
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  for (const [from, to] of Object.entries(PAGES)) {
    // The guided presentation draws its own frame around the prototype: clema showed the banner there too.
    writeFileSync(join(out, to), decorate(rewritePaths(readFileSync(join(SRC, 'pages', from), 'utf8'))));
  }
  // Prototype: relative asset paths, so it is served at /apresentacao/app with assets beside it.
  cpSync(join(SRC, 'app'), out, { recursive: true, filter: (f) => !f.endsWith(APP_ENTRY) });
  writeFileSync(join(out, 'app.html'), decorate(readFileSync(join(SRC, 'app', APP_ENTRY), 'utf8')));
  return out;
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  const outDir = process.argv[2];
  if (!outDir) {
    console.error('uso: cleansea-presentation <outDir>');
    process.exit(2);
  }
  console.log(`cleansea-presentation: ${build(outDir)}`);
}
