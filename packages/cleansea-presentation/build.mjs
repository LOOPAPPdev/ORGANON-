#!/usr/bin/env node
// Writes the cloned clema prototype under <outDir>/apresentacao/ (ADR-0003).
// The files in src/ stay byte-identical to the source (see SOURCE.json). This script only:
//   1. maps the clema paths to the ORGANON paths (/ → /apresentacao/, /app → /apresentacao/app, ...);
//   2. adds the same visible notice and noindex the clema Worker added at request time;
//   3. adds a small accessibility layer (ADR-0003, amendment 2026-12-22: WCAG 2.1 AA wins over byte fidelity
//      of the output; src/ stays byte-identical). See A11Y_CSS and fixA11y().
// Tokens, styles and scripts in src/ are never changed.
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
// A11Y: <aside> with a name (axe "region") and 44 px link targets (Apple HIG / WCAG 2.5.8).
const LINK = 'color:#6cb6ff;margin-left:8px;display:inline-flex;align-items:center;min-height:44px;padding:0 4px';
const BANNER = `<aside aria-label="Aviso do protótipo" data-organon-notice style="font:600 13px/1.4 system-ui,sans-serif;background:#1d1d1f;color:#fff;padding:0 16px;text-align:center">${NOTICE} <a href="${ROUTES['/']}" style="${LINK}">Painel</a> <a href="${ROUTES['/apresentacao']}" style="${LINK}">Apresentação guiada</a></aside>`;

/**
 * Accessibility layer (audit 2026-12-22, findings P4 and R1):
 * - `.tag` on the light cards: #0071e3 on its 12% tint is under 4.5:1 → darker blue; dark theme rules keep winning (higher specificity).
 * - `.main .tag` and `.main p`: light text over #0071e3 is under 4.5:1 → dark overlay / white text.
 * - Act color "Inteligência e fecho" #2f8f9d with white text is 3.79:1 → same hue, darker #23707b (5.6:1),
 *   wherever the inline style uses it (hub steps, roteiro acts and bar).
 * - Guided primary buttons (play, start): #f5f7fa on --acc is 4.37:1 → #0062c4.
 * - Prototype notifications: muted header text over the blue backdrop → main text color.
 * - Prototype tracking widget: info chip → #0058b8; links inside text get an underline (1.4.1).
 * - Tracking widget "AO VIVO" tag (only when Open-Meteo answers): success green on its tint is 3.6:1 → mixed with the text color.
 * - Roteiro: links and `.who` in #0071e3 on light backgrounds are 4.1–4.3:1 → #0058b8 (dark theme keeps its blue).
 */
const A11Y_CSS = '<style id="organon-a11y">html .cst-tag.live{color:color-mix(in srgb,var(--color-success) 70%,var(--color-text))}.cards .tag{color:#0058b8}.main .tag{background:#00000033}.main p{color:#fff}[style*="#2f8f9d"]{background-color:#23707b!important}.b.pri{background:#0062c4!important;border-color:#0062c4!important}.cst-banner .t,.cst-banner .t *{color:var(--color-text)!important}.cst-chip.warn{color:#8a3d00!important}.cst-chip.info{color:light-dark(#0058b8,#6cb6ff)!important}a[href*="open-meteo.com"],a[href*="openstreetmap.org"]{text-decoration:underline!important}main a:not(.card):not(.b),.top>.who{color:light-dark(#0058b8,#6cb6ff)}</style>';

/** Prototype markup: main landmark and a focusable, named scroll area (axe scrollable-region-focusable, WCAG 2.1.1). */
export const APP_MARKUP = [
  ['<div data-theme="{{ theme }}"', '<div role="main" data-theme="{{ theme }}"'],
  ['<div style="overflow-x:auto;background:var(--color-bg);', '<div tabindex="0" role="region" aria-label="Permissões por papel" style="overflow-x:auto;background:var(--color-bg);'],
];
/** The tracking widget draws maps as role="img" with focusable controls inside (WCAG 4.1.2): role becomes "region". */
export const APP_A11Y_JS =
  '<script id="organon-a11y-js">(()=>{const f=()=>document.querySelectorAll(\'.cst-map[role="img"]\').forEach((e)=>e.setAttribute("role","region"));new MutationObserver(f).observe(document.body,{childList:true,subtree:true});f()})()</script>';

/** Prototype: <html> without lang and without <title> (WCAG 3.1.1, 2.4.2). */
export const APP_TITLE = '<title>Protótipo CleanSea · Apresentação ÓRGANON</title>';
export function fixAppA11y(html) {
  let out = html.replace(/<html>/i, '<html lang="pt-BR">').replace(/<\/head>/i, (m) => `${APP_TITLE}\n${m}`);
  for (const [from, to] of APP_MARKUP) out = out.replace(from, to);
  return out.replace(/<\/body>/i, (m) => `${APP_A11Y_JS}\n${m}`);
}

/** Hub and guided steps: aria-label "Etapa N: …" hid the visible text (WCAG 2.5.3). The visible text becomes the name. */
export function fixA11y(html) {
  return html
    .replace(' aria-label="Etapa ${i+1}: ${t}"', '')
    .replace(' aria-label="Etapa ${i+1}: ${s.t}"', '')
    .replace('<div class="ov" id="intro">', '<div class="ov" id="intro" role="region" aria-label="Início da apresentação">');
}
const ROBOTS = '<meta name="robots" content="noindex, nofollow">';

/** Rewrites only quoted absolute clema paths ("/app", '/roteiro', "/apresentacao#3", ...). */
export function rewritePaths(html) {
  return html.replace(/(["'`])(\/(?:app|apresentacao|roteiro)?)(?=["'`#?])/g, (m, q, p) => (p in ROUTES ? q + ROUTES[p] : m));
}

export function decorate(html, { banner = true } = {}) {
  let out = html.replace(/<head([^>]*)>/i, (m) => `${m}\n${ROBOTS}`);
  out = out.replace(/<\/head>/i, (m) => `${A11Y_CSS}\n${m}`);
  if (banner) out = out.replace(/<body([^>]*)>/i, (m) => `${m}${BANNER}`);
  return out;
}

export function build(outDir) {
  const out = join(resolve(outDir), BASE.slice(1));
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  for (const [from, to] of Object.entries(PAGES)) {
    // The guided presentation draws its own frame around the prototype: clema showed the banner there too.
    writeFileSync(join(out, to), decorate(fixA11y(rewritePaths(readFileSync(join(SRC, 'pages', from), 'utf8')))));
  }
  // Prototype: relative asset paths, so it is served at /apresentacao/app with assets beside it.
  cpSync(join(SRC, 'app'), out, { recursive: true, filter: (f) => !f.endsWith(APP_ENTRY) });
  writeFileSync(join(out, 'app.html'), decorate(fixAppA11y(readFileSync(join(SRC, 'app', APP_ENTRY), 'utf8'))));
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
