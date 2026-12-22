// axe (WCAG 2.x A/AA) sem violações sérias ou críticas em cada página e viewport.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { PAGE_ROUTES } from '../routes';
import { creds, login } from '../auth';

const BLOCKING = new Set(['serious', 'critical']);

for (const r of PAGE_ROUTES) {
  test(`axe sem sérias/críticas: ${r.path}`, async ({ page, baseURL }) => {
    // /apresentacao/* is the clema clone (ADR-0003); since the 2026-12-22 amendment the build adds an accessibility layer.
    if (r.access === 'protected' && creds.adminPassword) await login(page.request, baseURL!, { password: creds.adminPassword });
    await page.goto(r.path, { waitUntil: 'load' });
    if (r.path === '/apresentacao/app') {
      // The prototype loads React from unpkg.com. Without that network it never renders and axe would read raw templates.
      const rendered = await page.waitForFunction(() => 'ReactDOM' in window, null, { timeout: 10_000 }).then(() => true, () => false);
      test.skip(!rendered, 'unpkg.com inacessível: o protótipo não carregou');
      await page.locator('[role=main]').waitFor();
    }
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    const blocking = result.violations.filter((v) => BLOCKING.has(v.impact ?? ''));
    const summary = blocking.map((v) => `${v.impact} ${v.id} (${v.nodes.length}): ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
    expect(summary, `${blocking.length} violação(ões) séria(s)/crítica(s)`).toEqual([]);
  });
}
