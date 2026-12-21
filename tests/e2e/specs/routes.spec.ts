// Cada rota responde (sem 4xx/5xx), abre a tela real (sem cair no /login) e não tem overflow
// horizontal em nenhum viewport. Rotas protegidas são visitadas logado como admin.
import { test, expect, type Page, type APIRequestContext } from '@playwright/test';
import { ROUTES, PAGE_ROUTES, type RouteCase } from '../routes';
import { creds, login } from '../auth';

const authRequired = process.env.E2E_AUTH === 'required';

async function asAdmin(r: RouteCase, request: APIRequestContext, baseURL: string) {
  if (r.access === 'protected' && creds.adminPassword) await login(request, baseURL, { password: creds.adminPassword });
}
async function open(page: Page, r: RouteCase, baseURL: string, waitUntil: 'load' | 'domcontentloaded') {
  await asAdmin(r, page.request, baseURL);
  return page.goto(r.path, { waitUntil });
}

// Endpoints não-HTML (ex.: /health) via request: page.goto trataria JSON como download.
for (const r of ROUTES.filter((x) => !PAGE_ROUTES.includes(x))) {
  test(`responde (endpoint): ${r.path}`, async ({ request }) => {
    const res = await request.get(r.path);
    expect(res.status(), `${r.path} → ${res.status()}`).toBe(200);
  });
}

for (const r of PAGE_ROUTES) {
  test(`responde: ${r.path}`, async ({ page, baseURL }) => {
    const res = await open(page, r, baseURL!, 'domcontentloaded');
    expect(res, 'sem resposta').not.toBeNull();
    expect(res!.status(), `${r.path} → ${res!.status()}`).toBeLessThan(400);
    if (r.access === 'protected' && creds.adminPassword) {
      expect(new URL(page.url()).pathname, 'logado, não deve cair no /login').not.toBe('/login');
    }
  });

  test(`sem overflow horizontal: ${r.path}`, async ({ page, baseURL }) => {
    await open(page, r, baseURL!, 'load');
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

// Sem sessão: com login configurado, rota protegida cai no /login (auth centralizada).
// Em development sem senha o authGate usa dev-bypass (comportamento do ABAP), então só roda com E2E_AUTH=required.
test.describe('sem sessão', () => {
  test.skip(!authRequired, 'E2E_AUTH != required (dev-bypass)');
  for (const r of PAGE_ROUTES.filter((x) => x.access === 'protected')) {
    test(`→ /login: ${r.path}`, async ({ page }) => {
      const res = await page.goto(r.path, { waitUntil: 'domcontentloaded' });
      expect(res!.status()).toBeLessThan(400);
      expect(new URL(page.url()).pathname).toBe('/login');
    });
  }
});

// Público (decisão do dono, 2026-12-21): abre sem sessão mesmo com login configurado.
test.describe('público sem sessão', () => {
  test.skip(!authRequired, 'E2E_AUTH != required (dev-bypass)');
  for (const r of PAGE_ROUTES.filter((x) => x.access === 'public' && x.path !== '/login')) {
    test(`abre sem login: ${r.path}`, async ({ page }) => {
      const res = await page.goto(r.path, { waitUntil: 'domcontentloaded' });
      expect(res!.status()).toBeLessThan(400);
      expect(new URL(page.url()).pathname).not.toBe('/login');
    });
  }
});
