// Execução gravada no Worker real (ADR-0011): vínculo, streaming, queda, aprovação e entregável.
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { createServer, request as httpRequest, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { creds, login } from '../auth';

const RUNS = `/projects/${creds.other}/runs`;
const sequences = (page: Page) => page.getByTestId('events').locator('li').evaluateAll((els) => els.map((e) => Number((e as HTMLElement).dataset.sequence)));
const status = (page: Page, s: string) => expect(page.getByTestId('run-status')).toHaveAttribute('data-status', s, { timeout: 15_000 });
const serious = async (page: Page) =>
  (await new AxeBuilder({ page }).analyze()).violations.filter((v) => ['serious', 'critical'].includes(v.impact ?? '')).map((v) => `${v.id}: ${v.nodes[0]!.target.join(' ')}`);

test.describe.configure({ mode: 'serial' });
test.beforeEach(async ({ page, baseURL }, info) => {
  test.skip(info.project.name !== 'desktop-1440', 'grava no banco: um viewport basta');
  test.skip(!creds.adminPassword || !creds.other, 'sem credenciais do seed e2e');
  await login(page.request, baseURL!, { password: creds.adminPassword! });
});
/**
 * Intermediário local que corta o streaming no meio. O modo offline do navegador não fecha um SSE já aberto,
 * então a queda precisa ser real. Guarda o `Last-Event-ID` de cada conexão.
 */
async function cutter(target: string) {
  const open = new Set<ServerResponse>();
  const cursors: (string | undefined)[] = [];
  let down = false;
  const server = createServer((req, res) => {
    const stream = /\/events(\?|$)/.test(req.url ?? '');
    if (stream && down) return void res.destroy();
    if (stream) {
      cursors.push(req.headers['last-event-id'] as string | undefined);
      open.add(res);
    }
    const up = httpRequest(new URL(req.url!, target), { method: req.method, headers: req.headers }, (r) => {
      res.writeHead(r.statusCode!, r.headers);
      r.pipe(res);
    });
    res.on('close', () => (open.delete(res), up.destroy()));
    up.on('error', () => res.destroy());
    req.pipe(up);
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    cursors,
    cut: () => ((down = true), open.forEach((r) => r.destroy())),
    restore: () => (down = false),
    close: () => (server.closeAllConnections(), server.close()),
  };
}
async function startRun(page: Page) {
  await page.goto(RUNS, { waitUntil: 'networkidle' });
  if (await page.getByTestId('client-form').isVisible()) {
    await page.getByLabel(/^Nome/).fill('Cliente E2E (fictício)');
    await page.getByRole('button', { name: 'Vincular cliente' }).click();
  }
  await page.getByRole('button', { name: 'Executar E5 · Roadmap' }).click();
  await expect(page).toHaveURL(/\/runs\/[0-9a-f-]{36}$/);
  await status(page, 'WAITING_APPROVAL');
}

test('a tela cai, outra pessoa aprova, a execução termina e a tela volta sem perder nem repetir evento', async ({ page, browser, baseURL }) => {
  await startRun(page);
  await expect(page.getByTestId('live')).toHaveText('Ao vivo');
  await expect(page.getByTestId('roadmap').getByText('ACT-14', { exact: true })).toBeVisible();
  expect(await serious(page)).toEqual([]);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  await page.setViewportSize({ width: 1440, height: 900 });

  const net = await cutter(baseURL!);
  const path = new URL(page.url()).pathname;
  await page.goto(net.url + path);
  await expect(page.getByTestId('live')).toHaveText('Ao vivo');
  const last = (await sequences(page)).at(-1)!;
  net.cut();
  await expect(page.getByTestId('live')).toHaveText('Reconectando…');
  const other = await browser.newContext({ baseURL });
  const second = await other.newPage();
  await login(second.request, baseURL!, { password: creds.adminPassword! });
  await second.goto(path);
  await second.getByRole('button', { name: 'Aprovar e gravar' }).click();
  await status(second, 'COMPLETED');
  await other.close();
  expect((await sequences(page)).at(-1)).toBe(last); // a tela caída não viu nada
  net.restore();

  await status(page, 'COMPLETED');
  const seq = await sequences(page);
  expect(seq).toEqual(seq.map((_, i) => i + 1));
  await expect(page.getByTestId('events').getByText('Execução concluída')).toBeVisible();
  expect(net.cursors.length).toBeGreaterThan(1);
  net.close();
  await page.goto(RUNS);
  await expect(page.getByRole('table', { name: 'Entregáveis do projeto' }).getByRole('row', { name: /E5/ }).getByText('Aprovado', { exact: true })).toBeVisible();
});

test('rejeitar não grava versão nova', async ({ page }) => {
  const version = async () => {
    await page.goto(RUNS, { waitUntil: 'networkidle' });
    const cell = page.getByRole('table', { name: 'Entregáveis do projeto' }).getByRole('row', { name: /E5/ }).getByText(/^v\d+$/);
    return (await cell.count()) ? cell.innerText() : null;
  };
  const before = await version();
  await startRun(page);
  await page.getByRole('button', { name: 'Rejeitar' }).click();
  await status(page, 'CANCELLED');
  expect(await version()).toBe(before);
});

test('SSE no Worker: Last-Event-ID devolve só o que falta e fecha com "end"', async ({ page }) => {
  await page.goto(RUNS, { waitUntil: 'networkidle' });
  const href = await page.getByRole('table', { name: 'Execuções do projeto' }).getByRole('link').first().getAttribute('href');
  const id = href!.split('/').at(-1)!;
  const text = await page.evaluate((r) => fetch(`/api/v1/runs/${r}/events`, { headers: { accept: 'text/event-stream', 'last-event-id': '3' } }).then((x) => x.text()), id);
  expect(text.match(/^id: \d+$/gm)?.[0]).toBe('id: 4');
  expect(text).toContain('event: end');
});

test('queda no meio do fluxo: o navegador volta sozinho com Last-Event-ID', async ({ page, baseURL }) => {
  await page.goto(RUNS, { waitUntil: 'networkidle' });
  const href = await page.getByRole('table', { name: 'Execuções do projeto' }).getByRole('link').first().getAttribute('href');
  await startRun(page);
  const net = await cutter(baseURL!);
  await page.goto(`${net.url}/hub`);
  const id = page.url() && (await page.evaluate(async (project) => ((await (await fetch(`/api/v1/projects/${project}/runs`)).json()) as { runs: { id: string }[] }).runs[0]!.id, creds.other!));
  expect(href).not.toContain(id);
  await page.evaluate((run) => {
    const w = window as unknown as { seen: number[]; es: EventSource };
    w.seen = [];
    w.es = new EventSource(`/api/v1/runs/${run}/events`);
    w.es.addEventListener('run', (e) => w.seen.push(Number((e as MessageEvent).lastEventId)));
  }, id);
  const seen = () => page.evaluate(() => (window as unknown as { seen: number[] }).seen);
  await expect.poll(async () => (await seen()).length).toBeGreaterThan(5);
  const before = await seen();
  net.cut();
  net.restore();
  await page.evaluate((run) => fetch(`/api/v1/runs/${run}/cancel`, { method: 'POST' }), id);
  await expect.poll(async () => (await seen()).length, { timeout: 15_000 }).toBe(before.length + 1);
  expect(await seen()).toEqual([...before, before.at(-1)! + 1]);
  expect(net.cursors).toEqual([undefined, String(before.at(-1))]);
  await page.evaluate(() => (window as unknown as { es: EventSource }).es.close());
  net.close();
});
