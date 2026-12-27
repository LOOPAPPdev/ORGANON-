import { describe, expect, it } from 'vitest';
import type { RouteConfigEntry } from '@react-router/dev/routes';
import routes from '../app/routes';

function paths(entries: RouteConfigEntry[], base = ''): string[] {
  return entries.flatMap((e) => {
    const full = e.path ? `${base}/${e.path}`.replace(/\/+/g, '/') : base;
    const self = e.index || (e.path && !e.children?.length) ? [full || '/'] : [];
    return [...self, ...paths(e.children ?? [], full)];
  });
}

describe('root route map', () => {
  const all = paths(routes);

  it.each(['/', '/login', '/admin', '/projects', '/projects/:projectId/*', '/abap', '/abap/*', '/polis', '/polis/dashboard', '/hub', '/sts5'])(
    'mounts %s',
    (p) => expect(all).toContain(p),
  );

  it('does not mount /apresentacao: it is the static clema clone (ADR-0003)', () => {
    expect(all.some((p) => p.startsWith('/apresentacao'))).toBe(false);
  });

  it('wraps every area in the global layout', () => {
    const layout = routes.find((r) => r.file === 'layouts/app-layout.tsx');
    expect(layout?.children?.length).toBeGreaterThan(0);
  });

  it('has unique route ids', () => {
    const files: string[] = [];
    const walk = (es: RouteConfigEntry[]) => es.forEach((e) => (files.push(e.id ?? e.file), walk(e.children ?? [])));
    walk(routes);
    expect(new Set(files).size).toBe(files.length);
  });
});
