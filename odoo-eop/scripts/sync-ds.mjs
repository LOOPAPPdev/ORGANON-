#!/usr/bin/env node
// Generates the Odoo SCSS tokens of eop_theme from @organon/design-system (ADR-0001).
// The DS is the only visual source: this file only resolves tokens; it writes no own values.
// Output is gitignored and rebuilt by run.sh / test.sh.
// Usage: node odoo-eop/scripts/sync-ds.mjs [--check]
import { writeFileSync, mkdirSync, readFileSync, existsSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSources, valueMap, resolveValue, parseColor, toHex } from '../../packages/design-system/scripts/lib.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '..', 'addons', 'eop_theme', 'static', 'src', 'scss', 'generated', '_organon_tokens.scss');

// Brand assets (BRAND-1) copied from the DS: logo, symbol, favicon. Also gitignored.
const BRAND_DIR = join(here, '..', '..', 'packages', 'design-system', 'brand');
const BRAND_OUT = join(here, '..', 'addons', 'eop_theme', 'static', 'src', 'img', 'generated');
const BRAND_FILES = ['organon-lockup-blue.png', 'organon-symbol-blue.png', 'organon-wordmark.png', 'organon-icon-512.png', 'favicon.ico'];

const src = loadSources();
const map = valueMap(src, 'light');
const hex = (p) => toHex(parseColor(resolveValue(map, p)));
const raw = (p) => resolveValue(map, p);
const rgba = (p) => { const c = parseColor(resolveValue(map, p)); return `rgba(${[c.r, c.g, c.b].map(Math.round).join(', ')}, ${+c.a.toFixed(3)})`; };
const fonts = (p) => raw(p).map((f) => (/\s/.test(f) ? `"${f}"` : f)).join(', ');

// Odoo SCSS variable  <-  DS token path. Odoo derives hover/active shades itself (darken/mix).
const COLORS = {
  'o-community-color': 'color.action',
  'o-enterprise-color': 'color.action',
  'o-enterprise-action-color': 'color.action',
  'o-brand-primary': 'color.action',
  'o-brand-odoo': 'color.action',
  'o-action': 'color.action',
  'o-success': 'color.success',
  'o-warning': 'color.warning',
  'o-danger': 'color.danger',
  'o-main-text-color': 'color.text',
  'o-view-background-color': 'color.surface',
  'o-webclient-background-color': 'color.bg',
  'o-gray-100': 'color.bg', // Odoo's bg-100 (login, sheets) = brand canvas
  // Navbar: neutral surface, action color stays scarce (ADR-0001).
  'o-navbar-background': 'color.surface',
  'o-navbar-entry-color': 'color.text',
  'o-navbar-entry-color--hover': 'color.action',
  'o-navbar-badge-bg': 'color.action',
};
const DIMS = {
  'o-border-radius': 'radius.hair',
  'o-border-radius-lg': 'radius.field',
};

const lines = [
  '// GERADO por odoo-eop/scripts/sync-ds.mjs a partir de packages/design-system. Não edite.',
  '// Entra em web._assets_primary_variables ANTES dos !default do Odoo.',
  ...Object.entries(COLORS).map(([k, p]) => `$${k}: ${hex(p)};`),
  ...Object.entries(DIMS).map(([k, p]) => `$${k}: ${raw(p)};`),
  `$o-navbar-border-bottom: thin solid ${rgba('color.border')};`,
  `$o-navbar-entry-bg--hover: ${rgba('color.border')};`,
  // Frontend (login, portal) reads the html_editor palette, not $o-brand-primary.
  `$o-color-palettes: ('organon': ('o-color-1': ${hex('color.action')}, 'o-color-2': ${hex('color.field')}, 'o-color-3': ${hex('color.bgSubtle')}, 'o-color-4': ${hex('color.surface')}, 'o-color-5': ${hex('color.text')}));`,
  `$o-color-palette-name: 'organon';`,
  `$o-system-fonts: (${fonts('font.family.sans')});`,
  `$organon-font-mono: ${fonts('font.family.mono')};`,
  `$organon-radius-pill: ${raw('radius.pill')};`,
  `$organon-radius-panel: ${raw('radius.panel')};`,
  // Auditoria 2026-12-22 (C5): alvo de toque (Apple HIG), anel de foco e tempos de painel do App Shell.
  `$organon-hit-min: ${raw('control.hitMin')};`,
  `$organon-focus: ${hex('color.focus')};`,
  `$organon-dur-panel: ${raw('motion.panel.dur')};`,
  '',
].join('\n');

if (process.argv.includes('--check')) {
  const cur = existsSync(out) ? readFileSync(out, 'utf8') : '';
  if (cur !== lines) { console.error('sync-ds: tokens Odoo desatualizados; rode node odoo-eop/scripts/sync-ds.mjs'); process.exit(1); }
  console.log('sync-ds: ok');
} else {
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, lines);
  mkdirSync(BRAND_OUT, { recursive: true });
  for (const f of BRAND_FILES) copyFileSync(join(BRAND_DIR, f), join(BRAND_OUT, f));
  console.log(`sync-ds: ${Object.keys(COLORS).length + Object.keys(DIMS).length + 11} variáveis -> ${out}`);
}
