// Isolamento entre clientes (T2.5 · T4.2 · critério §6 "dados de clientes isolados (teste 403)").
// Pendente de seed: precisa de dois projetos e um usuário com acesso a só um deles.
// Variáveis esperadas quando o seed existir (sem segredos no Git; valores do seed local):
//   E2E_USER_EMAIL, E2E_USER_PASSWORD  usuário de teste com acesso só a E2E_OWN_PROJECT
//   E2E_OWN_PROJECT, E2E_OTHER_PROJECT  slugs dos projetos do seed
import { test, expect, type Page } from '@playwright/test';

const env = {
  email: process.env.E2E_USER_EMAIL,
  password: process.env.E2E_USER_PASSWORD,
  own: process.env.E2E_OWN_PROJECT,
  other: process.env.E2E_OTHER_PROJECT,
};

async function login(page: Page) {
  await page.goto('/login');
  await page.getByLabel(/e-?mail/i).fill(env.email ?? '');
  await page.getByLabel(/senha|password/i).fill(env.password ?? '');
  await page.getByRole('button', { name: /entrar|log ?in/i }).click();
  await page.waitForURL((u) => !u.pathname.startsWith('/login'));
}

test.describe('isolamento por projeto', () => {
  test.fixme(true, 'aguarda seed de usuário + 2 projetos (services-engineer, T2.5)');

  test('UI: projeto alheio → 403', async ({ page }) => {
    await login(page);
    const res = await page.goto(`/projects/${env.other}`);
    expect(res?.status()).toBe(403);
  });

  test('UI: projeto próprio → 200', async ({ page }) => {
    await login(page);
    const res = await page.goto(`/projects/${env.own}`);
    expect(res?.status()).toBe(200);
  });

  test('API: projeto alheio → 403', async ({ page }) => {
    await login(page);
    const res = await page.request.get(`/api/projects/${env.other}`);
    expect(res.status()).toBe(403);
  });

  test('API sem sessão → 401', async ({ request }) => {
    const res = await request.get(`/api/projects/${env.own}`);
    expect(res.status()).toBe(401);
  });
});
