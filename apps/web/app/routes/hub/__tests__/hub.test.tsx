// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import { createRoutesStub, matchRoutes, type RouteObject } from 'react-router';
import type { RouteConfigEntry } from '@react-router/dev/routes';
import routes from '../../../routes';
import Hub, { loader } from '../index';
import { HUB_GROUPS, HUB_LINKS } from '../catalog';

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
    expect(loader({ context: { user: { access: { kind: 'staff' } } }, request: new Request('https://o.test/hub'), params: {} } as never)).toBeNull();
  });

  it('renderiza um grupo por área, com rótulo de acesso e contadores derivados', async () => {
    const Stub = createRoutesStub([{ path: '/hub', Component: Hub }]);
    render(<Stub initialEntries={['/hub']} />);
    expect(await screen.findByRole('heading', { level: 1, name: 'Hub central' })).toBeTruthy();
    expect(screen.getByText(new RegExp(`^${HUB_LINKS.length} rotas em ${HUB_GROUPS.length} áreas`))).toBeTruthy();
    for (const g of HUB_GROUPS) {
      const sec = screen.getByRole('region', { name: g.title });
      expect(within(sec).getAllByRole('link')).toHaveLength(g.links.length);
    }
    expect(screen.getByRole('link', { name: /Baixar agente/ }).getAttribute('href')).toBe('/abap/agent.zip');
    expect(screen.getByRole('link', { name: /Protótipo livre/ }).getAttribute('href')).toBe('/apresentacao/app');
  });
});
