// Estudo STS5 no Worker real: do problema ao pacote E8, pela tela.
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { creds, login } from '../auth';

const at = (slug = '') => `/sts5${slug && `/${slug}`}?projeto=${creds.other}`;
const activity = (page: Page, id: string) => page.getByTestId(`activity-${id}`);
const state = (page: Page, id: string, s: string) => expect(activity(page, id)).toHaveAttribute('data-state', s);
const check = async (page: Page) => {
  const found = (await new AxeBuilder({ page }).analyze()).violations.filter((v) => ['serious', 'critical'].includes(v.impact ?? '')).map((v) => `${v.id}: ${v.nodes[0]!.target.join(' ')}`);
  expect(found, page.url()).toEqual([]);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${page.url()} em 390`).toBeLessThanOrEqual(0);
  await page.setViewportSize({ width: 1440, height: 900 });
};
/** Preenche o formulário de item novo. Rótulo → texto, ou opção de uma lista. */
async function add(page: Page, list: string, values: Record<string, string>) {
  const box = page.getByTestId(`list-${list}`);
  const form = box.locator('form').last();
  const before = await box.getByRole('button', { name: /^Remover / }).count();
  for (const [label, v] of Object.entries(values)) {
    const c = form.getByLabel(label, { exact: false }).first();
    if ((await c.evaluate((e) => e.tagName)) === 'SELECT') await c.selectOption({ label: v });
    else if ((await c.getAttribute('type')) === 'checkbox') await c.check();
    else await c.fill(v);
  }
  await form.getByRole('button', { name: /^Adicionar/ }).click();
  await expect(box.getByRole('button', { name: /^Remover / })).toHaveCount(before + 1);
}
async function section(page: Page, name: string, values: Record<string, string>) {
  const form = page.getByTestId(`form-${name}`);
  for (const [label, v] of Object.entries(values)) await form.getByLabel(label).fill(v);
  await form.getByRole('button', { name: 'Salvar' }).click();
  await expect(page.getByText('Alterações salvas.')).toBeVisible();
}

test.describe.configure({ mode: 'serial' });
test.beforeEach(async ({ page, baseURL }, info) => {
  test.skip(info.project.name !== 'desktop-1440', 'grava no banco: um viewport basta');
  test.skip(!creds.adminPassword || !creds.other, 'sem credenciais do seed e2e');
  await login(page.request, baseURL!, { password: creds.adminPassword! });
});

test('do problema à alavanca: cada atividade abre a próxima, e nada some ao recarregar', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto('/sts5', { waitUntil: 'networkidle' });
  await page.getByLabel('Projeto do estudo').selectOption(creds.other!);
  await page.getByRole('button', { name: 'Abrir estudo' }).click();
  await expect(page).toHaveURL(new RegExp(`projeto=${creds.other}`));
  await expect(page.getByTestId('current-project')).toContainText('PRJ-92');
  test.skip(!(await page.getByText('Nada gravado ainda.').isVisible()), 'o estudo do seed já foi preenchido por outra rodada');

  await page.goto(at('system-thinking'), { waitUntil: 'networkidle' });
  await state(page, 'fronteira', 'bloqueada');
  await section(page, 'problem', { 'Qual é o problema?': 'O prazo de entrega cresce.', 'Quem ele afeta?': 'Clientes' });
  await state(page, 'problema', 'concluida');
  await section(page, 'boundary', { 'Dentro do sistema': 'Operação\nVendas', 'Fora do sistema': 'Transporte' });
  await section(page, 'iceberg', { 'Eventos: o que se vê': 'Atraso', 'Padrões: o que se repete': 'Pior no fim do mês', 'Estruturas: o que causa': 'Meta sem limite', 'Modelos mentais: no que se acredita': 'Tudo é urgente' });
  await check(page);

  await page.goto(at('mapping'), { waitUntil: 'networkidle' });
  for (const Nome of ['Operação', 'Vendas']) await add(page, 'actors', { Nome });
  await add(page, 'ties', { De: 'Vendas', 'O que faz': 'pede urgência', Para: 'Operação' });
  for (const Nome of ['Atraso', 'Horas extras', 'Cansaço']) await add(page, 'factors', { Nome });
  await check(page);

  // Um fato sem fonte é recusado, e o texto digitado continua no formulário.
  const form = page.getByTestId('list-factors').locator('form').last();
  await form.getByLabel('Nome').fill('Custo');
  await form.getByLabel('O que é').selectOption({ label: 'Fato' });
  await form.getByRole('button', { name: 'Adicionar fator' }).click();
  await expect(page.getByRole('alert').filter({ hasText: /\S/ })).toContainText('Um fato precisa de fonte');
  await expect(form.getByLabel('Nome')).toHaveValue('Custo');

  await page.goto(at('modeling'), { waitUntil: 'networkidle' });
  const link = (a: string, b: string, pol: string) => add(page, 'links', { 'Quando este fator sobe': a, 'este outro': b, 'faz o quê': pol });
  await link('Atraso', 'Horas extras', 'Sobe junto (+)');
  await link('Horas extras', 'Atraso', 'Vai ao contrário (−)');
  await link('Horas extras', 'Cansaço', 'Sobe junto (+)');
  await link('Cansaço', 'Atraso', 'Sobe junto (+)');
  await expect(page.getByTestId('loops')).toContainText('B1');
  await expect(page.getByTestId('loops')).toContainText('Atraso → Horas extras → Cansaço → Atraso');
  await section(page, 'hypothesis', { 'Como os laços geram o problema?': 'A hora extra cansa e devolve o atraso.' });
  await check(page);

  await page.goto(at('dynamics'), { waitUntil: 'networkidle' });
  await add(page, 'stocks', { Nome: 'Fila', Unidade: 'pedidos', 'Valor inicial': '100' });
  await add(page, 'flows', { Nome: 'Entrega', 'Sai de': 'Fila', Ritmo: 'Parte de um estoque', 'Valor do ritmo': '0,25', 'Estoque que define': 'Fila' });
  await expect(page.getByTestId('model-tests').getByText('Passou')).toHaveCount(4);
  await add(page, 'scenarios', { Nome: 'Mais rápido', 'Fluxo que muda': 'Entrega', 'Mudança em %': '50', Premissa: 'Uma pessoa a mais' });
  await expect(page.getByTestId('simulation')).toContainText('Mais rápido');
  await check(page);

  await page.goto(at('practice'), { waitUntil: 'networkidle' });
  await add(page, 'interventions', { Problema: 'Atraso', 'Causa em que age': 'Horas extras → Cansaço', 'Ponto de alavancagem': '9 · Tamanho dos atrasos', Intervenção: 'Limitar horas extras', 'Efeito esperado': 'Menos cansaço', Premissa: 'Demanda igual', 'Como validar': 'Fila menor', Fonte: 'Entrevista' });
  await expect(page.getByTestId('meadows')).toContainText('✓ Limitar horas extras');
  await check(page);
  await page.goto(at('quali-quant'), { waitUntil: 'networkidle' });
  await add(page, 'statements', { Afirmação: 'A fila cresceu', 'O que é': 'Fato', Fonte: 'Planilha' });
  await add(page, 'indicators', { Nome: 'Prazo', 'Ponto de partida': '10', Meta: '5', 'Valor medido': '8', 'Data da medição': '2026-12-01', Fonte: 'Sistema' });
  await expect(page.getByTestId('list-indicators')).toContainText('40%');
  await check(page);

  await page.goto(at(), { waitUntil: 'networkidle' });
  await expect(page.getByText('15 de 15 atividades concluídas.')).toBeVisible();
  await check(page);
});

test('duas pessoas no mesmo texto: a segunda é avisada e nada é sobrescrito', async ({ page, browser, baseURL }) => {
  await page.goto(at('system-thinking'), { waitUntil: 'networkidle' });
  const other = await browser.newContext({ baseURL });
  const second = await other.newPage();
  await login(second.request, baseURL!, { password: creds.adminPassword! });
  await second.goto(at('system-thinking'), { waitUntil: 'networkidle' });
  await section(second, 'problem', { 'Quem ele afeta?': 'Clientes e equipe' });
  await other.close();
  const form = page.getByTestId('form-problem');
  await form.getByLabel('Quem ele afeta?').fill('Só vendas');
  await form.getByRole('button', { name: 'Salvar' }).click();
  await expect(page.getByRole('alert').filter({ hasText: /\S/ })).toContainText('Outra pessoa mudou esta parte');
  await expect(form.getByLabel('Quem ele afeta?')).toHaveValue('Clientes e equipe');
  await expect(page.getByTestId('typed')).toContainText('Só vendas');
  // Com a revisão nova na tela, a pessoa consegue salvar.
  await section(page, 'problem', { 'Quem ele afeta?': 'Clientes, equipe e vendas' });
});

test('pacote E8: para na aprovação, mostra o que será gravado e grava a versão', async ({ page }) => {
  await page.goto(`/projects/${creds.other}/runs`, { waitUntil: 'networkidle' });
  if (await page.getByTestId('client-form').isVisible()) {
    await page.getByLabel(/^Nome/).fill('Cliente E2E (fictício)');
    await page.getByRole('button', { name: 'Vincular cliente' }).click();
    await expect(page.getByText(/Projeto vinculado/)).toBeVisible();
  }
  await page.goto(at(), { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Gerar pacote' }).click();
  await expect(page.getByTestId('run-status')).toHaveAttribute('data-status', 'WAITING_APPROVAL', { timeout: 15_000 });
  const pack = page.getByTestId('sts5-package');
  await expect(pack.getByTestId('study-map')).toHaveCount(2);
  await expect(pack.getByTestId('meadows')).toContainText('Limitar horas extras');
  await check(page);
  await page.getByRole('button', { name: 'Aprovar e gravar' }).click();
  await expect(page.getByTestId('run-status')).toHaveAttribute('data-status', 'COMPLETED', { timeout: 15_000 });
  await page.goto(`/projects/${creds.other}/runs`);
  await expect(page.getByRole('table', { name: 'Entregáveis do projeto' })).toContainText('E8');
});

test('o estudo não aparece em outro projeto', async ({ page }) => {
  await page.goto(`/sts5?projeto=${creds.own}`, { waitUntil: 'networkidle' });
  await expect(page.getByText('Nada gravado ainda.')).toBeVisible();
});
