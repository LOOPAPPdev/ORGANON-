// Cada rota responde (sem 4xx/5xx) e não tem overflow horizontal em nenhum viewport.
import { test, expect } from '@playwright/test';
import { ROUTES, PAGE_ROUTES } from '../routes';

// Endpoints não-HTML (ex.: /health) via request: page.goto trataria JSON como download.
for (const r of ROUTES.filter((x) => !PAGE_ROUTES.includes(x))) {
  test(`responde (endpoint): ${r.path}`, async ({ request }) => {
    const res = await request.get(r.path);
    expect(res.status(), `${r.path} → ${res.status()}`).toBe(200);
  });
}

for (const r of PAGE_ROUTES) {
  test(`responde: ${r.path}`, async ({ page }) => {
    const res = await page.goto(r.path, { waitUntil: 'domcontentloaded' });
    expect(res, 'sem resposta').not.toBeNull();
    expect(res!.status(), `${r.path} → ${res!.status()}`).toBeLessThan(400);
    if (r.access === 'protected' && process.env.E2E_AUTH === 'required') {
      // Com login configurado (AUTH_PASSWORD etc.), rota protegida sem sessão cai no /login.
      // Sem isso, em development o authGate usa dev-bypass (comportamento do ABAP preservado).
      expect(new URL(page.url()).pathname).toBe('/login');
    }
  });
}

for (const r of PAGE_ROUTES) {
  test(`sem overflow horizontal: ${r.path}`, async ({ page }) => {
    await page.goto(r.path, { waitUntil: 'load' });
    const m = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
      offenders: [...document.querySelectorAll('body *')]
        .filter((el) => el.getBoundingClientRect().right > document.documentElement.clientWidth + 1)
        .slice(0, 5)
        .map((el) => `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}.${[...el.classList].slice(0, 3).join('.')}`),
    }));
    expect(m.scroll, `scrollWidth ${m.scroll} > clientWidth ${m.client}; ex.: ${m.offenders.join(', ')}`).toBeLessThanOrEqual(m.client);
  });
}
