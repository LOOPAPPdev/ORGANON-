// Diagnóstico no Worker real: das respostas ao TO-BE aprovado, pela tela.
import { readFileSync } from 'node:fs';
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { creds, login } from '../auth';

const base = `/projects/${creds.other}`;
let at = '';
const check = async (page: Page) => {
  const found = (await new AxeBuilder({ page }).analyze()).violations.filter((v) => ['serious', 'critical'].includes(v.impact ?? '')).map((v) => `${v.id}: ${v.nodes[0]!.target.join(' ')}`);
  expect(found, page.url()).toEqual([]);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${page.url()} em 390`).toBeLessThanOrEqual(0);
  await page.setViewportSize({ width: 1440, height: 900 });
};
async function fill(page: Page, form: string, values: Record<string, string>) {
  for (const [label, v] of Object.entries(values)) {
    const c = page.getByTestId(form).getByLabel(label, { exact: true }).or(page.getByTestId(form).getByLabel(`${label} (opcional)`, { exact: true }));
    if ((await c.evaluate((e) => e.tagName)) === 'SELECT') await c.selectOption({ label: v });
    else await c.fill(v);
  }
}
async function add(page: Page, list: string, one: string, values: Record<string, string>) {
  const box = page.getByTestId(`list-${list}`);
  const before = await box.getByRole('button', { name: /^Remover / }).count();
  await box.getByRole('button', { name: `Adicionar ${one}` }).click();
  await fill(page, `new-${list}`, values);
  await page.getByTestId(`new-${list}`).getByRole('button', { name: 'Adicionar' }).click();
  await expect(box.getByRole('button', { name: /^Remover / })).toHaveCount(before + 1);
}

test.describe.configure({ mode: 'serial' });
test.beforeEach(async ({ page, baseURL }, info) => {
  test.skip(info.project.name !== 'desktop-1440', 'grava no banco: um viewport basta');
  test.skip(!creds.adminPassword || !creds.other, 'sem credenciais do seed e2e');
  await login(page.request, baseURL!, { password: creds.adminPassword! });
});

test('das respostas ao AS-IS: traz as etapas, corrige e acrescenta uma decisão', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto(`${base}/diagnostico`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Novo diagnóstico' }).click();
  await expect(page.getByTestId('trail')).toBeVisible();
  at = new URL(page.url()).pathname;
  await check(page);
  await page.getByRole('link', { name: /Perguntas/ }).click();
  await page.getByRole('button', { name: /Sequência/ }).click();
  await page.locator('textarea[name=activities]').fill('Receber pedido - Vendas\nDigitar pedido - Vendas\nEntregar - Operação');
  await page.getByRole('button', { name: 'Salvar etapa' }).click();
  await expect(page.getByText(/Etapa E salva/)).toBeVisible();

  await page.goto(`${at}/as-is`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Trazer 3 etapas das respostas' }).click();
  await expect(page.getByTestId('list-steps').getByRole('button', { name: /^Remover / })).toHaveCount(3);
  for (const [id, m] of [['P1', '10'], ['P2', '20'], ['P3', '30']]) {
    await page.getByRole('button', { name: `Editar ${id}` }).click();
    await fill(page, 'edit-steps', { 'Minutos por vez': m! });
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByTestId('edit-steps')).toHaveCount(0);
  }
  await add(page, 'steps', 'etapa', { Tipo: 'Decisão (sim ou não)', Etapa: 'Cliente recebeu?', 'Quem faz': 'Operação', 'Minutos por vez': '5', 'Se não, vai para': 'P3 · Entregar' });
  await expect(page.getByTestId('model-diagram').getByText('Não', { exact: true })).toBeVisible();
  await add(page, 'systems', 'sistema', { Sistema: 'Planilha', 'Ligação com os outros sistemas': 'Digitação manual' });
  await add(page, 'problems', 'problema', { Problema: 'Digitação dupla', 'Em que etapa': 'P2 · Digitar pedido' });
  await page.getByTestId('list-steps').getByRole('button', { name: 'Remover P2' }).click();
  await expect(page.getByRole('alert').filter({ hasText: /\S/ })).toContainText('está em uso');
  await check(page);
  // O questionário respeita a edição: não oferece mais gerar por cima.
  await page.goto(at.replace('diagnostico', 'models'), { waitUntil: 'networkidle' });
  await expect(page.getByRole('link', { name: 'Editar o AS-IS e desenhar o TO-BE' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Gerar diagrama/ })).toHaveCount(0);
});

test('TO-BE calculado, comparado e baixado em BPMN', async ({ page }) => {
  await page.goto(`${at}/to-be`, { waitUntil: 'networkidle' });
  const problem = page.getByTestId('new-changes').getByLabel('Problema que resolve');
  await page.getByRole('button', { name: 'Adicionar mudança' }).click();
  await expect(problem).toBeVisible();
  await problem.selectOption({ index: 1 });
  await fill(page, 'new-changes', { 'O que fazer': 'Automatizar etapa', Etapa: 'P2 · Digitar pedido', 'Minutos de uma pessoa, depois': '1', 'Efeito esperado': 'Menos digitação', Premissa: 'Pedido digital', 'Como validar': 'Minutos' });
  await page.getByTestId('new-changes').getByRole('button', { name: 'Adicionar' }).click();
  await expect(page.getByTestId('model-diagram')).toBeVisible();
  await add(page, 'changes', 'mudança', { 'O que fazer': 'Incluir etapa nova', 'Depois de': 'P1 · Receber pedido', 'Nome da etapa nova': 'Confirmar por mensagem', 'Quem faz': 'Vendas', 'Efeito esperado': 'Menos dúvida', Premissa: 'Contato certo', 'Como validar': 'Reclamações' });
  await check(page);
  await page.goto(`${at}/resultado`, { waitUntil: 'networkidle' });
  await expect(page.getByRole('row', { name: /Etapas sem uma pessoa/ })).toContainText('+1');
  await expect(page.getByRole('table', { name: 'O que muda em cada etapa' })).toContainText('Confirmar por mensagem');
  await check(page);
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: 'Baixar BPMN do TO-BE' }).click()]);
  expect(file.suggestedFilename()).toMatch(/^diag-\d\d-to-be\.bpmn$/);
  expect(readFileSync(await file.path(), 'utf8')).toContain('<serviceTask id="P2"');
});

test('duas pessoas na mesma etapa: a segunda é avisada e nada é sobrescrito', async ({ page, browser, baseURL }) => {
  await page.goto(`${at}/as-is`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Editar P1' }).click();
  const other = await browser.newContext({ baseURL });
  const second = await other.newPage();
  await login(second.request, baseURL!, { password: creds.adminPassword! });
  await second.goto(`${at}/as-is`, { waitUntil: 'networkidle' });
  await second.getByRole('button', { name: 'Editar P1' }).click();
  await fill(second, 'edit-steps', { Etapa: 'Receber pedido no site' });
  await second.getByRole('button', { name: 'Salvar' }).click();
  await expect(second.getByTestId('edit-steps')).toHaveCount(0);
  await other.close();
  await fill(page, 'edit-steps', { Etapa: 'Receber por telefone' });
  await page.getByRole('button', { name: 'Salvar' }).click();
  await expect(page.getByRole('alert').filter({ hasText: /\S/ })).toContainText('Outra pessoa mudou este item');
  await expect(page.getByTestId('list-steps')).toContainText('Receber pedido no site');
  await expect(page.getByTestId('typed')).toContainText('Receber por telefone');
});

test('E4: para na aprovação, mostra o que será gravado e grava a versão', async ({ page }) => {
  await page.goto(`${base}/runs`, { waitUntil: 'networkidle' });
  if (await page.getByTestId('client-form').isVisible()) {
    await page.getByLabel(/^Nome/).fill('Cliente E2E (fictício)');
    await page.getByRole('button', { name: 'Vincular cliente' }).click();
    await expect(page.getByText(/Projeto vinculado/)).toBeVisible();
  }
  await page.goto(`${at}/resultado`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Gerar documento E4 · TO-BE' }).click();
  await expect(page.getByTestId('run-status')).toHaveAttribute('data-status', 'WAITING_APPROVAL', { timeout: 15_000 });
  await expect(page.getByTestId('process-package').getByTestId('model-diagram')).toBeVisible();
  await check(page);
  await page.getByRole('button', { name: 'Aprovar e gravar' }).click();
  await expect(page.getByTestId('run-status')).toHaveAttribute('data-status', 'COMPLETED', { timeout: 15_000 });
  await page.goto(`${base}/runs`);
  await expect(page.getByRole('table', { name: 'Entregáveis do projeto' })).toContainText('E4');
});

test('Flowable real: publica, percorre as etapas, volta no "não" e termina', async ({ page }) => {
  test.skip(!process.env.FLOWABLE_BASE_URL, 'sem Flowable: informe FLOWABLE_BASE_URL, _API_USERNAME e _API_PASSWORD');
  test.setTimeout(120_000);
  await page.goto(`${at}/execucao`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Publicar no Flowable' }).click();
  await expect(page.getByTestId('version-status')).toHaveAttribute('data-status', 'published', { timeout: 20_000 });
  await page.getByLabel(/^Nome do caso/).fill('Pedido 42');
  await page.getByRole('button', { name: 'Iniciar caso' }).click();
  const box = page.getByTestId('case').first();
  const now = box.locator('li[data-status=open]');
  const step = async (text: string, button: string) => {
    await expect(now).toContainText(text, { timeout: 20_000 });
    await box.getByRole('button', { name: button, exact: true }).click();
  };
  await step('Receber pedido no site', 'Concluir etapa');
  await expect(now).toContainText('Confirmar por mensagem', { timeout: 20_000 });
  await check(page);
  await step('Confirmar por mensagem', 'Concluir etapa');
  await step('Digitar pedido', 'Concluir etapa');
  await step('Entregar', 'Concluir etapa');
  await step('Cliente recebeu?', 'Não');
  await step('Entregar', 'Concluir etapa');
  await step('Cliente recebeu?', 'Sim');
  await expect(box).toHaveAttribute('data-status', 'done', { timeout: 20_000 });
  await expect(box.getByRole('list', { name: 'Caminho percorrido' }).getByRole('listitem')).toHaveCount(7);
});

test('o diagnóstico não abre por outro projeto', async ({ page }) => {
  await page.goto(at.replace(creds.other!, creds.own!));
  await expect(page.getByTestId('route-error')).toHaveAttribute('data-status', '404');
});
