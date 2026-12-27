// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import { createRoutesStub, matchRoutes, type RouteObject } from 'react-router';
import type { RouteConfigEntry } from '@react-router/dev/routes';
import routes from '../../../routes';
import Hub, { loader } from '../index';
import { HUB_GROUPS, HUB_LINKS, hubGroupsFor } from '../catalog';
import { AREAS, areasFor } from '../../../layouts/areas';

afterEach(cleanup);

// Real route tree of app/routes.ts, without the splat routes (they match anything).
const toObjects = (entries: RouteConfigEntry[]): RouteObject[] =>
  entries
    .filter((e) => e.path !== '*' && !e.path?.endsWith('/*'))
    .map((e) =>
      e.index
        ? ({ index: true, path: e.path, id: e.id ?? e.file } as RouteObject)
        : ({ path: e.path, id: e.id ?? e.file, children: e.children ? toObjects(e.children) : undefined } as RouteObject),
    );
const TREE = toObjects(routes as RouteConfigEntry[]);

/** Every static page path of app/routes.ts (no `:param`, no splat). */
function staticPaths(entries: RouteConfigEntry[], base = ''): string[] {
  return entries.flatMap((e) => {
    if (e.path === '*' || e.path?.endsWith('/*')) return [];
    const here = e.index ? base : e.path ? `${base}/${e.path}` : base;
    const own = e.index || (e.path && !e.children?.some((c) => c.index)) ? [here || '/'] : [];
    return [...own, ...(e.children ? staticPaths(e.children, here) : [])];
  }).filter((p) => !p.includes(':'));
}

// Rotas de dados do shell, sem tela.
const DATA_ONLY = new Set(['/shell-index']);

describe('/hub — catálogo central de rotas', () => {
  it('cada link do hub aponta para uma rota real (fora /health, servida pelo Worker)', () => {
    // /health (Worker) and /apresentacao/* (static clema clone, ADR-0003) live outside React Router.
    for (const l of HUB_LINKS.filter((x) => x.href !== '/health' && !x.href.startsWith('/apresentacao/'))) {
      const m = matchRoutes(TREE, l.href);
      expect(m, l.href).not.toBeNull();
    }
  });

  it('toda rota estática do app está no hub (exceto / e o próprio /hub)', () => {
    const listed = new Set(HUB_LINKS.map((l) => l.href));
    const missing = staticPaths(routes as RouteConfigEntry[]).filter((p) => p !== '/' && p !== '/hub' && !DATA_ONLY.has(p) && !listed.has(p));
    expect(missing).toEqual([]);
  });

  it('links sem repetição; públicas batem com a lista PUBLIC do authGate', async () => {
    const hrefs = HUB_LINKS.map((l) => l.href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
    const { isPublicPath } = await import('@organon/auth');
    for (const l of HUB_LINKS) expect(isPublicPath(l.href), l.href).toBe(l.access === 'publica');
  });

  it('convidado vai para o próprio studio; equipe vê o hub', () => {
    const guest = { user: { access: { kind: 'guest', projects: ['prj-01-a'] } } };
    try {
      loader({ context: guest, request: new Request('https://o.test/hub'), params: {} } as never);
      throw new Error('sem redirect');
    } catch (e) {
      expect((e as Response).headers.get('location')).toBe('/projects/prj-01-a/studio');
    }
    expect(loader({ context: { user: { access: { kind: 'staff' } } }, request: new Request('https://o.test/hub'), params: {} } as never)).toEqual({ role: 'staff' });
  });

  it('renderiza um grupo por área, com rótulo de acesso e contadores derivados', async () => {
    const Stub = createRoutesStub([{ path: '/hub', Component: Hub, loader: () => ({ role: 'staff' }) }]);
    render(<Stub initialEntries={['/hub']} />);
    expect(await screen.findByRole('heading', { level: 1, name: 'Hub central' })).toBeTruthy();
    expect(screen.getByText(new RegExp(`^${HUB_LINKS.length} rotas em ${HUB_GROUPS.length} grupos`))).toBeTruthy();
    for (const g of HUB_GROUPS) {
      const sec = screen.getByRole('region', { name: g.title });
      expect(within(sec).getAllByRole('link')).toHaveLength(g.links.length);
    }
    expect(screen.getByRole('link', { name: /Baixar agente/ }).getAttribute('href')).toBe('/abap/agent.zip');
    expect(screen.getByRole('link', { name: /Protótipo livre/ }).getAttribute('href')).toBe('/apresentacao/app');
  });

  it('mostra todas as áreas do registro; a planejada não é link', async () => {
    const Stub = createRoutesStub([{ path: '/hub', Component: Hub, loader: () => ({ role: 'staff' }) }]);
    render(<Stub initialEntries={['/hub']} />);
    const sec = await screen.findByRole('region', { name: 'Escolha uma área' });
    const shown = AREAS.filter((a) => a.id !== 'hub');
    expect(within(sec).getAllByRole('listitem')).toHaveLength(shown.length);
    expect(within(sec).getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual(shown.flatMap((a) => (a.state === 'disponivel' ? [a.to] : [])));
    expect(within(sec).getAllByText('Planejada')).toHaveLength(shown.filter((a) => a.state === 'planejada').length);
  });

  it('cada papel só recebe as áreas e rotas que pode abrir', async () => {
    const hrefs = (role: Parameters<typeof hubGroupsFor>[0]) => hubGroupsFor(role).flatMap((g) => g.links.map((l) => l.href));
    expect(hrefs('staff')).toEqual(HUB_LINKS.map((l) => l.href));
    expect(areasFor('staff')).toEqual(AREAS);
    expect(hrefs('token:read')).toContain('/sts5');
    expect(hrefs('token:read')).not.toContain('/admin/settings');
    expect(hrefs('token:read')).not.toContain('/abap/agent');
    expect(areasFor('token:read').map((a) => a.id)).not.toContain('admin');
    for (const role of ['guest', 'anonymous'] as const) {
      expect(areasFor(role).map((a) => a.id)).toEqual(['polis', 'apresentacao']);
      expect(hubGroupsFor(role).flatMap((g) => g.links).every((l) => l.access === 'publica')).toBe(true);
    }
  });

  it('a página filtra pelo papel recebido do loader', async () => {
    const Stub = createRoutesStub([{ path: '/hub', Component: Hub, loader: () => ({ role: 'token:read' }) }]);
    render(<Stub initialEntries={['/hub']} />);
    await screen.findByRole('region', { name: 'Escolha uma área' });
    expect(screen.queryByRole('link', { name: /Administração/ })).toBeNull();
    expect(screen.queryByRole('link', { name: /Configurações/ })).toBeNull();
  });

  it('registro de áreas: ids e endereços únicos, e todo endereço existe', () => {
    const to = AREAS.flatMap((a) => (a.state === 'disponivel' ? [a.to] : []));
    expect(new Set(AREAS.map((a) => a.id)).size).toBe(AREAS.length);
    expect(new Set(to).size).toBe(to.length);
    for (const href of to.filter((t) => t !== '/apresentacao/')) expect(matchRoutes(TREE, href), href).not.toBeNull();
  });
});
