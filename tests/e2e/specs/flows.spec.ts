// Fluxos do ui-spec no Worker real: busca, lote com desfazer, sem rede, sessão expirada, avisos e velocidade percebida.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { creds, login } from '../auth';

const LIST = '/projects/default/activities';
test.beforeEach(async ({ page, baseURL }) => {
  test.skip(!creds.adminPassword, 'sem senha local');
  await login(page.request, baseURL!, { password: creds.adminPassword! });
});
const serious = async (page: import('@playwright/test').Page) =>
  (await new AxeBuilder({ page }).analyze()).violations.filter((v) => ['serious', 'critical'].includes(v.impact ?? '')).map((v) => `${v.id}: ${v.nodes[0]!.target.join(' ')}`);

test('a busca acha uma atividade e abre a página dela', async ({ page }) => {
  await page.goto('/hub', { waitUntil: 'networkidle' });
  await page.keyboard.press('Control+k');
  await page.getByRole('combobox').fill('ACT-03');
  await page.getByRole('option', { name: /ACT-03/ }).first().click();
  await expect(page).toHaveURL(/\/activities\/ACT-03$/);
});

test('topo: mostra o projeto da rota e mantém busca e avisos inteiros na tela', async ({ page }) => {
  await page.goto(LIST, { waitUntil: 'networkidle' });
  await expect(page.getByTestId('current-project')).toBeVisible();
  for (const name of [/Buscar e navegar/, /^Avisos/]) await expect(page.getByRole('button', { name })).toBeInViewport({ ratio: 1 });
  await page.goto('/hub', { waitUntil: 'networkidle' });
  await expect(page.getByTestId('current-project')).toHaveCount(0);
});

test('avisos: painel abre com alertas e sem violação', async ({ page }) => {
  await page.goto('/hub', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /^Avisos/ }).click();
  const box = page.getByRole('dialog', { name: 'Avisos' });
  await expect(box.getByText('Alertas das atividades')).toBeVisible();
  await expect(box.getByText('Nenhum aviso ainda.')).toBeVisible();
  await page.waitForTimeout(400);
  expect(await serious(page)).toEqual([]);
});

test('lote muda o status e Desfazer devolve o anterior', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop-1440', 'grava no banco: um viewport basta');
  await page.goto(LIST, { waitUntil: 'networkidle' });
  const row = page.getByRole('row', { name: /ACT-14/ });
  const before = await row.innerText();
  await row.getByRole('checkbox').check();
  await page.getByLabel('Novo status').selectOption(before.includes('BLOCKED') ? 'IN PROGRESS' : 'BLOCKED');
  expect(await serious(page)).toEqual([]);
  await page.getByRole('button', { name: 'Mudar status' }).click();
  await expect(page.getByText(/Status salvo em 1 atividade/)).toBeVisible();
  expect(await row.innerText()).not.toBe(before);
  await page.getByRole('button', { name: 'Desfazer' }).click();
  await expect(page.getByText('Desfeito em 1 atividade.')).toBeVisible();
  await expect.poll(() => row.innerText()).toBe(before);
});

test('sessão expirada: entra de novo sem perder o texto', async ({ page, context }) => {
  await page.goto(`${LIST}/ACT-01`, { waitUntil: 'networkidle' });
  const ref = page.getByLabel(/^Referência/);
  await ref.fill('texto que não pode sumir');
  await context.clearCookies();
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  const box = page.getByRole('dialog', { name: 'Entre de novo para continuar' });
  await expect(box).toBeVisible();
  await page.waitForTimeout(400);
  expect(await serious(page)).toEqual([]);
  await box.getByLabel(/^Senha/).fill('errada');
  await box.getByRole('button', { name: 'Entrar e continuar' }).click();
  await expect(box.getByText(/não confere/)).toBeVisible();
  await box.getByLabel(/^Senha/).fill(creds.adminPassword!);
  await box.getByRole('button', { name: 'Entrar e continuar' }).click();
  await expect(box).toBeHidden();
  await expect(ref).toHaveValue('texto que não pode sumir');
  expect((await context.cookies()).some((c) => c.name === 'gs_session')).toBe(true);
});

test('sem rede o envio fica na tela; o rascunho volta depois de recarregar', async ({ page, context }) => {
  await page.goto(`${LIST}/ACT-02`, { waitUntil: 'networkidle' });
  const ref = page.getByLabel(/^Referência/);
  await ref.fill('nota sem rede');
  await context.setOffline(true);
  await page.getByRole('button', { name: 'Adicionar evidência' }).click();
  await expect(page.getByText(/Nada foi enviado/)).toBeVisible();
  await expect(ref).toHaveValue('nota sem rede');
  await context.setOffline(false);
  await expect(page.getByRole('button', { name: 'Enviar agora' })).toBeVisible();
  page.on('dialog', (d) => void d.accept());
  await page.reload({ waitUntil: 'networkidle' });
  await expect(ref).toHaveValue('nota sem rede');
});

test('CLS ≤ 0,1 e LCP ≤ 2,5 s nas telas principais', async ({ page }, info) => {
  for (const path of ['/hub', LIST, `${LIST}/ACT-01`, '/projects']) {
    await page.goto(path, { waitUntil: 'networkidle' });
    const m = await page.evaluate(() => new Promise<{ cls: number; lcp: number }>((done) => {
      let cls = 0; let lcp = 0;
      new PerformanceObserver((l) => { for (const e of l.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!e.hadRecentInput) cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
      new PerformanceObserver((l) => { for (const e of l.getEntries()) lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
      setTimeout(() => done({ cls, lcp }), 300);
    }));
    console.log(`[perf] ${info.project.name} ${path} CLS ${m.cls.toFixed(3)} LCP ${Math.round(m.lcp)} ms`);
    expect.soft(m.cls, `${path} CLS`).toBeLessThanOrEqual(0.1);
    expect.soft(m.lcp, `${path} LCP`).toBeLessThanOrEqual(2500);
  }
});

test('texto 40 % maior não estoura a largura', async ({ page }) => {
  for (const path of ['/hub', LIST, `${LIST}/ACT-01`, '/projects']) {
    await page.goto(path, { waitUntil: 'networkidle' });
    const over = await page.evaluate(() => {
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const nodes: Text[] = [];
      while (w.nextNode()) if (w.currentNode.textContent?.trim() && !w.currentNode.parentElement?.closest('script,style')) nodes.push(w.currentNode as Text);
      for (const n of nodes) n.data += ` ${'ampliar '.repeat(Math.ceil((n.data.length * 0.4) / 8)).trim()}`;
      return document.documentElement.scrollWidth - document.documentElement.clientWidth;
    });
    expect.soft(over, path).toBeLessThanOrEqual(0);
  }
});
