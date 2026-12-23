#!/usr/bin/env node
// Visual index for audits: one desktop and one phone capture of every template and real screen, plus VISUAL-INDEX.md.
// Usage (after the build): pnpm showroom:index
import { chromium } from '@playwright/test';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { preview } from 'vite';

const here = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(here, '../../docs/design-system/showroom');
const entries = Object.values(JSON.parse(readFileSync(resolve(here, 'dist/index.json'), 'utf8')).entries).filter((e) => e.type === 'story' && /^0[67]-/.test(e.id));
const file = (e, w) => `visual/${e.id.normalize('NFD').replace(/[^\w-]/g, '')}-${w}.jpg`;
const SIZES = [{ w: 1440, h: 900, scale: 0.5 }, { w: 390, h: 844, scale: 1 }];

const server = await preview({ root: here, build: { outDir: 'dist' }, preview: { port: 6008, host: '127.0.0.1', strictPort: true } });
const browser = await chromium.launch();
rmSync(resolve(out, 'visual'), { recursive: true, force: true });
mkdirSync(resolve(out, 'visual'), { recursive: true });
const jobs = entries.flatMap((e) => SIZES.map((s) => ({ e, s })));
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const { e, s } = job;
    const context = await browser.newContext({ viewport: { width: s.w, height: s.h }, deviceScaleFactor: s.scale, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto(`http://127.0.0.1:6008/iframe.html?id=${encodeURIComponent(e.id)}&viewMode=story&globals=a11y.manual:!true`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#storybook-root > *');
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: resolve(out, file(e, s.w)), type: 'jpeg', quality: 70 });
    await context.close();
  }
}));
await browser.close();
await server.close();

let md = '# Índice visual\n\n> GERADO por `apps/showroom/scripts/visual-index.mjs`. Regerar: `pnpm showroom:index`, depois do build.\n\nTema claro, dados fictícios. O tema escuro é conferido por teste e pela barra do Storybook.\n';
for (const title of [...new Set(entries.map((e) => e.title))]) {
  md += `\n## ${title}\n\n| Tela | 1440 | 390 |\n|---|---|---|\n`;
  for (const e of entries.filter((x) => x.title === title)) md += `| ${e.name} | <img src="${file(e, 1440)}" width="480" alt="${e.title}, ${e.name}, 1440"> | <img src="${file(e, 390)}" width="150" alt="${e.title}, ${e.name}, 390"> |\n`;
}
writeFileSync(resolve(out, 'VISUAL-INDEX.md'), md);
console.log(`visual-index: ${entries.length} telas × ${SIZES.length} larguras`);
