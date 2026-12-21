// Login por request (o formulário de /login não tem campo de e-mail).
// POST /auth/password/login (form-urlencoded) → 303 + cookie de sessão no contexto.
import { expect, type APIRequestContext } from '@playwright/test';

export const creds = {
  adminPassword: process.env.E2E_ADMIN_PASSWORD,
  guestEmail: process.env.E2E_USER_EMAIL,
  guestPassword: process.env.E2E_USER_PASSWORD,
  own: process.env.E2E_OWN_PROJECT,
  other: process.env.E2E_OTHER_PROJECT,
};

export async function login(request: APIRequestContext, baseURL: string, form: { email?: string; password: string }) {
  const res = await request.post('/auth/password/login', {
    form: { ...form, returnTo: '/' },
    headers: { origin: new URL(baseURL).origin },
    maxRedirects: 0,
  });
  expect(res.status(), 'login deve responder 303').toBe(303);
  const loc = res.headers()['location'] ?? '';
  expect(loc, `login recusado: ${loc}`).not.toContain('error=');
  return res;
}
