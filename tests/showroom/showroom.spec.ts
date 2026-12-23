import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { ENTRIES, open, setTheme } from './stories';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
/** Storybook's own chrome (controls table, code viewer, story frame). Stories are checked one by one, outside of it. */
const CHROME = ['.docs-story', '.docblock-argstable', '.docblock-source', '.rejt-tree', 'pre'];
/**
 * Known defects of @organon/ui, waiting for the owner (docs/design-system/showroom/AUDIT.md). Each one names the exact cause.
 * A new violation still fails; a fixed defect fails too ("known defects still exist"), so this list cannot go stale.
 */
const KNOWN: { id: string; rule: string; cause: string; proof: string; theme?: string }[] = [
  { id: 'A11Y-1', rule: 'color-contrast', cause: '.bg-viz-1.text-on-action', theme: 'dark', proof: '04-components-feedback-evidencetag--padrao' },
  { id: 'A11Y-2', rule: 'aria-valid-attr-value', cause: '[aria-label="Modo de sincronização"], [aria-label="Visão do diagrama"]', proof: '07-page-storyboard-detalhamento--modelo' },
  { id: 'A11Y-3', rule: 'label-content-name-mismatch', cause: 'svg g[aria-label]', proof: '07-page-storyboard-detalhamento--modelo' },
  { id: 'A11Y-4', rule: 'scrollable-region-focusable', cause: ':has(> table)', proof: '07-page-storyboard-detalhamento--modelo' },
];

async function axe(page: Page, docs = false) {
  let builder = new AxeBuilder({ page }).withTags(TAGS);
  if (docs) for (const c of CHROME) builder = builder.exclude(c);
  const { violations } = await builder.analyze();
  const theme = await page.locator('html').getAttribute('data-theme');
  const found: string[] = [];
  const known: string[] = [];
  for (const v of violations) for (const n of v.nodes) {
    const target = n.target.join(' ');
    const k = KNOWN.find((d) => d.rule === v.id && (d.theme ?? theme) === theme);
    if (k && (await page.locator(target).first().evaluate((el, sel) => !!el.closest(sel), k.cause))) known.push(k.id);
    else found.push(`${v.id}: ${target} ${n.any[0]?.message ?? ''}`);
  }
  return { found, known };
}
/** Whole screens: also checked for horizontal overflow at the three reference widths. */
const SCREENS = /^(05|06|07|08)-/;

async function widths(page: Page) {
  await setTheme(page, 'light');
  for (const width of [1024, 768, 390]) {
    await page.setViewportSize({ width, height: 844 });
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect.soft(over, `rolagem horizontal em ${width}`).toBeLessThanOrEqual(1);
  }
  const { found, known } = await axe(page);
  expect.soft(found, 'axe · 390').toEqual([]);
  return known;
}

test('o índice não está vazio', () => { expect(ENTRIES.length).toBeGreaterThan(0); });

for (const e of ENTRIES) {
  test(`${e.id} · ${e.type}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const r = await open(page, e);
    expect(r.status, 'renderização e play').toBe('success');
    expect(r.errors, 'erros no console').toEqual([]);
    const light = await axe(page, e.type === 'docs');
    expect.soft(light.found, 'axe · claro').toEqual([]);
    if (e.type === 'docs') return;

    await setTheme(page, 'dark');
    const dark = await axe(page);
    expect.soft(dark.found, 'axe · escuro').toEqual([]);
    const known = [...light.known, ...dark.known];

    if (SCREENS.test(e.id)) known.push(...(await widths(page)));
    for (const k of KNOWN.filter((d) => d.proof === e.id)) expect.soft(known, `${k.id} foi corrigido? Tire da lista KNOWN.`).toContain(k.id);
  });
}
