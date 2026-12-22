// axe (WCAG 2.x A/AA) sem violações sérias ou críticas em cada página e viewport.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { PAGE_ROUTES } from '../routes';
import { creds, login } from '../auth';

const BLOCKING = new Set(['serious', 'critical']);

for (const r of PAGE_ROUTES) {
  test(`axe sem sérias/críticas: ${r.path}`, async ({ page, baseURL }) => {
    // /apresentacao/* is the clema clone (ADR-0003). Since the 2026-12-22 amendment the build adds an
    // accessibility layer: hub, guiada and roteiro must pass. The prototype app keeps template-engine ARIA
    // debt from the source (aria-* bound as "{{ }}"), recorded in ADR-0003.
    test.skip(r.path === '/apresentacao/app', 'protótipo do clema (ADR-0003): dívida de ARIA do motor de templates, registrada');
    if (r.access === 'protected' && creds.adminPassword) await login(page.request, baseURL!, { password: creds.adminPassword });
    await page.goto(r.path, { waitUntil: 'load' });
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    const blocking = result.violations.filter((v) => BLOCKING.has(v.impact ?? ''));
    const summary = blocking.map((v) => `${v.impact} ${v.id} (${v.nodes.length}): ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
    expect(summary, `${blocking.length} violação(ões) séria(s)/crítica(s)`).toEqual([]);
  });
}
