// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, screen, within } from '@testing-library/react';
import { ctx, renderRoute } from './helpers';

afterEach(cleanup);

const svc = vi.hoisted(() => ({ list: vi.fn() }));
vi.mock('@organon/abap-core/server', async (orig) => ({
  ...(await orig<typeof import('@organon/abap-core/server')>()),
  projectsFrom: () => ({ list: svc.list }),
}));

const home = await import('../home');
const studio = await import('../studio-index');

const ALL = [
  { id: 'default', code: null, name: 'Default' },
  { id: 'prj-01-cleansea', code: 'PRJ-01', name: 'CleanSea' },
  { id: 'prj-02-outro', code: 'PRJ-02', name: 'Outro' },
];
beforeEach(() => svc.list.mockResolvedValue(ALL));

const req = (url: string) => new Request(`https://organon.test${url}`);
const redirectOf = async (run: () => unknown) => {
  try {
    await run();
  } catch (e) {
    if (e instanceof Response) return e.headers.get('location');
    throw e;
  }
  return null;
};

describe('/abap (A-R01)', () => {
  it('staff: atalhos da área', async () => {
    renderRoute({ path: '/abap', url: '/abap', Component: home.default, loader: home.loader, context: ctx() });
    const nav = await screen.findByRole('navigation', { name: 'Atalhos do ABAP' });
    expect(within(nav).getByRole('link', { name: /Dashboard/ }).getAttribute('href')).toBe('/abap/dashboard');
    expect(within(nav).getAllByRole('link')).toHaveLength(6);
  });

  it('convidado com 1 projeto vai direto ao studio (homeFor do ABAP)', async () => {
    expect(await redirectOf(() => home.loader({ context: ctx({ kind: 'guest', projects: ['prj-01-cleansea'] }), request: req('/abap'), params: {} } as never))).toBe('/projects/prj-01-cleansea/studio');
    expect(await redirectOf(() => home.loader({ context: ctx({ kind: 'guest', projects: ['a', 'b'] }), request: req('/abap'), params: {} } as never))).toBe('/abap/studio');
  });
});

describe('/abap/studio (A-R14)', () => {
  it('staff: todos os projetos menos default, com link para /projects/:id/studio', async () => {
    renderRoute({ path: '/abap/studio', url: '/abap/studio', Component: studio.default, loader: studio.loader, context: ctx() });
    const list = await screen.findByTestId('studio-list');
    const links = within(list).getAllByRole('link');
    expect(links.map((l) => l.getAttribute('href'))).toEqual(['/projects/prj-01-cleansea/studio', '/projects/prj-02-outro/studio']);
  });

  it('convidado: só os convidados; com um só, redireciona', async () => {
    const one = ctx({ kind: 'guest', projects: ['prj-02-outro'] });
    expect(await redirectOf(() => studio.loader({ context: one, request: req('/abap/studio'), params: {} } as never))).toBe('/projects/prj-02-outro/studio');
  });

  it('vazio: sem acesso, EmptyState', async () => {
    renderRoute({ path: '/abap/studio', url: '/abap/studio', Component: studio.default, loader: studio.loader, context: ctx({ kind: 'none' }) });
    expect(await screen.findByText('Nenhum studio disponível')).toBeTruthy();
  });
});
