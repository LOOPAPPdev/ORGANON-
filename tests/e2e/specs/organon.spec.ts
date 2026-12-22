// /organon (ADR-0006): critérios de aceite do briefing que dependem de navegador real.
import { test, expect, type Page } from '@playwright/test';
import { creds, login } from '../auth';

const ready = async (page: Page, baseURL: string) => {
  if (creds.adminPassword) await login(page.request, baseURL, { password: creds.adminPassword });
  await page.goto('/organon', { waitUntil: 'load' });
  await page.waitForFunction(() => Object.keys(document.querySelector('header') ?? {}).some((k) => k.startsWith('__react')));
};
const events = (page: Page) => page.evaluate(() => ((window as unknown as { dataLayer?: { event: string }[] }).dataLayer ?? []).map((e) => e.event));

test('organon: sem rolagem horizontal em 360px', async ({ page, baseURL }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await ready(page, baseURL!);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test('organon: antes/depois por clique ou toque e por teclado', async ({ page, baseURL, isMobile }) => {
  await ready(page, baseURL!);
  await page.getByRole('tab', { name: 'Processo atual', exact: true }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Processo proposto', exact: true })).toBeFocused();
  // Abaixo de 1024px vale o modelo de /polis/dashboard: uma região por vez, escolhida nos chips.
  const process = page.getByRole('tabpanel');
  const single = page.viewportSize()!.width < 1024;
  const first = process.getByText('Conferir o pedido.', { exact: true });
  await expect(first).toBeVisible();
  const pick = process.getByRole(single ? 'tab' : 'button', { name: single ? /Validação humana/ : /^Validação humana/ });
  await pick.scrollIntoViewIfNeeded();
  if (isMobile) await pick.tap(); else { await pick.focus(); await page.keyboard.press('Enter'); }
  await expect(process.getByText('Editar o rascunho.', { exact: true })).toBeVisible();
  if (single) await expect(first).toHaveCount(0);
  expect(await events(page)).toContain('before_after_interaction');
});

test('organon: menu (BottomSheet) prende o foco, Esc devolve, link rola até a seção', async ({ page, baseURL }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await ready(page, baseURL!);
  const menu = page.getByRole('button', { name: 'Abrir menu' });
  await menu.click();
  for (let i = 0; i < 10; i++) await page.keyboard.press('Tab');
  expect(await page.evaluate(() => !!document.activeElement?.closest('[role=dialog]'))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await menu.click();
  await page.getByRole('dialog').getByRole('link', { name: 'Escopo' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('#escopo')).toBeInViewport();
});

test('organon: CTA fixo some com o formulário visível', async ({ page, baseURL }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await ready(page, baseURL!);
  await expect(page.getByTestId('cta-fixo')).toBeVisible();
  await page.locator('#solicitar').scrollIntoViewIfNeeded();
  await expect(page.getByTestId('cta-fixo')).toHaveCount(0);
});

test('organon: queda de rede lenta mostra Enviando…, depois erro, e preserva os campos', async ({ page, baseURL }) => {
  await ready(page, baseURL!);
  let posts = 0;
  await page.route(/\/organon(\.data)?(\?.*)?$/, async (r) => {
    if (r.request().method() !== 'POST') return r.continue();
    posts++;
    await new Promise((ok) => setTimeout(ok, 1500));
    await r.abort('connectionreset');
  });
  await page.getByLabel('Nome').fill('Pessoa Teste');
  await page.getByRole('textbox', { name: 'Empresa' }).fill('Empresa Teste');
  await page.getByLabel('Cargo ou função').fill('Analista');
  await page.getByLabel('E-mail corporativo').fill('teste@example.com');
  await page.getByLabel('Processo que deseja melhorar').fill('Montar propostas');
  await page.getByRole('checkbox').check();
  await page.locator('#solicitar button[type=submit]').click();
  await expect(page.getByRole('button', { name: 'Enviando…' })).toBeDisabled();
  await expect(page.locator('#solicitar').getByRole('alert')).toContainText('Não foi possível enviar.');
  await expect(page.getByLabel('Nome')).toHaveValue('Pessoa Teste');
  await expect(page.getByLabel('Processo que deseja melhorar')).toHaveValue('Montar propostas');
  expect(posts).toBe(1);
  expect(await events(page)).toEqual(expect.arrayContaining(['diagnosis_form_start', 'diagnosis_form_submit']));
});

test('organon: contraste com os tokens claro e escuro do design system', async ({ page, baseURL }) => {
  await ready(page, baseURL!);
  const read = (sel: string) => page.locator(sel).evaluate((el) => {
    const probe = document.createElement('i');
    probe.style.color = 'var(--color-border)';
    el.append(probe);
    const out = { bg: getComputedStyle(el).backgroundColor, border: getComputedStyle(probe).color };
    probe.remove();
    return out;
  });
  const light = await read('main > #processo');
  const dark = await read('main > [data-theme=dark]:has(#ambiente)');
  expect(dark.bg).not.toBe(light.bg);
  expect(dark.border).not.toBe(light.border); // os derivados recalculam na seção escura
  expect(await page.locator('[data-theme]:not([data-theme=dark]):not([data-theme=light])').count()).toBe(0);
});

test('organon: eventos de CTA, diagnóstico, ambiente e perguntas', async ({ page, baseURL }) => {
  await ready(page, baseURL!);
  await page.locator('#topo').getByRole('link', { name: 'Solicitar diagnóstico gratuito' }).click();
  await page.locator('#diagnostico').scrollIntoViewIfNeeded();
  await page.getByRole('button', { name: 'Aprovar' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Resultado revisado' })).toBeVisible();
  await page.getByRole('button', { name: 'Quantas pessoas participam?' }).click();
  await expect.poll(() => events(page)).toEqual(expect.arrayContaining(['hero_cta_click', 'diagnosis_section_view', 'implementation_demo_interaction', 'faq_expand']));
  expect(await events(page)).not.toContain('diagnosis_booked');
});

test('organon: sem JavaScript o texto fica visível', async ({ browser, baseURL }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false, baseURL: baseURL! });
  if (creds.adminPassword) await login(ctx.request, baseURL!, { password: creds.adminPassword });
  const page = await ctx.newPage();
  await page.goto('/organon');
  for (const t of ['Usamos pensamento sistêmico', 'Este escopo cobre um processo', 'testar o fluxo, auditar resultados', 'Erros voltam ao início']) {
    await expect(page.getByText(t).first()).toBeVisible();
  }
  await ctx.close();
});
