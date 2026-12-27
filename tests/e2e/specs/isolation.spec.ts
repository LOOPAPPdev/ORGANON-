// Isolamento entre clientes (T2.5 · T4.2 · §6 "dados de clientes isolados (teste 403)").
// Modelo real (ABAP, ADR-011): o convidado só enxerga o studio dos projetos de que é membro.
// Seed: pnpm --filter web db:seed:e2e (docs/contracts/services.md "Seed e2e local"); o
// playwright.config.ts prepara .dev.vars fictício + seed quando sobe o servidor.
//
// O cookie de sessão é `Secure`. Em http://127.0.0.1 o Chromium o envia (contexto seguro), mas o
// cookie jar do APIRequestContext do Playwright não. Por isso o login é por POST no contexto da
// página e as chamadas à API saem de fetch() dentro da página (mesma origem).
import { test, expect, type Page } from '@playwright/test';
import { creds, login } from '../auth';

async function apiStatus(page: Page, path: string) {
  return page.evaluate((p) => fetch(p, { redirect: 'manual', credentials: 'same-origin' }).then((r) => r.status), path);
}
async function asGuest(page: Page, baseURL: string) {
  await login(page.request, baseURL, { email: creds.guestEmail, password: creds.guestPassword! });
  await page.goto('/login'); // origem carregada; o convidado logado pode ser redirecionado ao studio
}

test.describe('isolamento por projeto (API /api/v1)', () => {
  // Não depende de viewport: roda uma vez.
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'desktop-1440', 'roda só em desktop-1440'));
  test.skip(!creds.guestEmail || !creds.guestPassword || !creds.own || !creds.other, 'sem credenciais do seed e2e');

  test('sem sessão → 401', async ({ request }) => {
    for (const path of [`/api/v1/studio/${creds.own}`, `/api/v1/studio/${creds.other}`, `/api/v1/activities?project=${creds.other}`]) {
      const res = await request.get(path, { maxRedirects: 0 });
      expect(res.status(), path).toBe(401);
    }
  });

  test('convidado: studio próprio → 200', async ({ page, baseURL }) => {
    await asGuest(page, baseURL!);
    expect(await apiStatus(page, `/api/v1/studio/${creds.own}`)).toBe(200);
  });

  test('convidado: studio alheio → 403', async ({ page, baseURL }) => {
    await asGuest(page, baseURL!);
    expect(await apiStatus(page, `/api/v1/studio/${creds.other}`)).toBe(403);
  });

  test('convidado: atividades de projeto alheio → 403', async ({ page, baseURL }) => {
    await asGuest(page, baseURL!);
    expect(await apiStatus(page, `/api/v1/activities?project=${creds.other}`)).toBe(403);
  });

  test('execuções e clientes: sem sessão → 401; convidado → 403, inclusive no próprio projeto', async ({ page, request, baseURL }) => {
    const paths = [creds.own, creds.other].flatMap((id) => ['runs', 'deliverables', 'client', 'study'].map((r) => `/api/v1/projects/${id}/${r}`)).concat('/api/v1/clients', '/api/v1/runs/qualquer', '/api/v1/runs/qualquer/events');
    for (const path of paths) expect((await request.get(path, { maxRedirects: 0 })).status(), path).toBe(401);
    await asGuest(page, baseURL!);
    for (const path of paths) expect(await apiStatus(page, path), path).toBe(403);
    await page.goto(`/projects/${creds.own}/runs`);
    expect(new URL(page.url()).pathname).toBe(`/projects/${creds.own}/studio`);
  });

  test('convidado: /hub e /sts5 voltam ao próprio studio, sem conteúdo da equipe', async ({ page, baseURL }) => {
    await asGuest(page, baseURL!);
    for (const path of ['/hub', '/sts5', `/sts5/mapping?projeto=${creds.own}`, `/projects/${creds.own}/diagnostico`]) {
      await page.goto(path);
      expect(new URL(page.url()).pathname, path).toBe(`/projects/${creds.own}/studio`);
      await expect(page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'STS5' })).toHaveCount(0);
    }
    await expect(page.getByTestId('current-project')).toBeVisible();
  });

  test('convidado com senha errada não entra', async ({ request, baseURL }) => {
    const res = await request.post('/auth/password/login', {
      form: { email: creds.guestEmail!, password: 'senha-errada-000000000000000', returnTo: '/' },
      headers: { origin: new URL(baseURL!).origin },
      maxRedirects: 0,
    });
    expect(res.status()).toBe(303);
    expect(res.headers()['location']).toContain('error=invalid_credentials');
  });
});
