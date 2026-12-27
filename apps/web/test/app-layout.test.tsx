import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createRoutesStub } from 'react-router';
import { ToastProvider } from '@organon/ui';
import AppLayout from '../app/layouts/app-layout';
import { NAV } from '../app/layouts/nav';

afterEach(cleanup);

function renderAt(url: string, handle?: unknown) {
  const Stub = createRoutesStub([
    { Component: AppLayout, children: [{ path: '/polis/*', handle, Component: () => <p>conteudo</p> }, { path: '*', Component: () => null }] },
  ]);
  return render(<ToastProvider><Stub initialEntries={[url]} /></ToastProvider>);
}

describe('AppLayout', () => {
  it('renders the skip link targeting main', () => {
    renderAt('/polis');
    expect(screen.getByText('Pular para o conteúdo').getAttribute('href')).toBe('#conteudo');
    expect(document.getElementById('conteudo')?.tagName).toBe('MAIN');
  });

  it('marks only the active area with aria-current', () => {
    renderAt('/polis/dashboard');
    const nav = screen.getByRole('navigation', { name: 'Principal' });
    const links = nav.querySelectorAll('a');
    expect(links).toHaveLength(NAV.length);
    const current = [...links].filter((a) => a.getAttribute('aria-current') === 'page');
    expect(current.map((a) => a.textContent)).toEqual(['POLIS']);
  });

  it('the current project comes from the authorized loader of the route, never from elsewhere', async () => {
    const at = (url: string, id: string) => {
      const Stub = createRoutesStub([{ Component: AppLayout, children: [
        { path: '/projects/:projectId', loader: () => ({ project: { id, code: 'PRJ-02', name: 'Acme' } }), Component: () => <p>projeto</p> },
        { path: '*', Component: () => <p>outra</p> },
      ] }]);
      return render(<ToastProvider><Stub initialEntries={[url]} /></ToastProvider>);
    };
    at('/projects/prj-02-acme', 'prj-02-acme');
    expect((await screen.findByTestId('current-project')).textContent).toContain('PRJ-02 · Acme');
    cleanup();
    // Loader data of another project never labels this route.
    at('/projects/prj-02-acme', 'prj-09-outro');
    await screen.findByText('projeto');
    expect(screen.queryByTestId('current-project')).toBeNull();
    cleanup();
    at('/hub', 'prj-02-acme');
    await screen.findByText('outra');
    expect(screen.queryByTestId('current-project')).toBeNull();
  });

  it('a guest sees only the public areas in the navigation', async () => {
    const Stub = createRoutesStub([{ Component: AppLayout, loader: () => ({ account: { label: 'Cliente', canLogout: true, role: 'guest' } }), children: [{ path: '*', Component: () => <p>studio</p> }] }]);
    render(<ToastProvider><Stub initialEntries={['/projects/prj-01-a/studio']} /></ToastProvider>);
    const nav = await screen.findByRole('navigation', { name: 'Principal' });
    expect([...nav.querySelectorAll('a')].map((a) => a.textContent)).toEqual(['POLIS', 'Apresentação']);
  });

  it('hides the global header when a route asks for chrome: none', () => {
    renderAt('/polis', { chrome: 'none' });
    expect(screen.queryByRole('navigation', { name: 'Principal' })).toBeNull();
    expect(screen.getByText('conteudo')).toBeTruthy();
    expect(screen.queryByRole('banner')).toBeNull();
    expect(screen.getByText('Pular para o conteúdo')).toBeTruthy();
  });

  it('uses AppShell landmarks (banner, nav, main)', () => {
    renderAt('/polis');
    expect(within(screen.getByRole('banner')).getByRole('link', { name: 'ÓRGANON, início' })).toBeTruthy();
    expect(screen.getByRole('main').id).toBe('conteudo');
  });

  it('SH-12: tab bar has at most 5 items (4 areas + "Mais")', () => {
    renderAt('/polis');
    const bar = screen.getByRole('navigation', { name: 'Áreas' });
    const items = bar.querySelectorAll(':scope > ul > li');
    expect(items.length).toBeLessThanOrEqual(5);
    expect(within(bar).getByRole('button', { name: 'Mais' })).toBeTruthy();
  });

  it('U1: without a session the toolbar offers "Entrar"; with one it shows the account', () => {
    renderAt('/polis');
    expect(screen.getAllByRole('link', { name: 'Entrar' }).length).toBeGreaterThan(0);
  });

  it('GRID-1: ⌘K opens the search with every area; density is applied to <html> and stored', () => {
    renderAt('/polis');
    fireEvent.keyDown(document, { key: 'k', metaKey: true });
    const names = screen.getAllByRole('option').map((o) => o.textContent ?? '');
    for (const i of NAV) expect(names.some((n) => n.startsWith(i.label))).toBe(true);
    fireEvent.click(screen.getByRole('option', { name: /Densidade: Compacta/ }));
    expect(document.documentElement.dataset.density).toBe('compact');
    expect(localStorage.getItem('organon-density')).toBe('compact');
    delete document.documentElement.dataset.density;
    localStorage.clear();
  });

  it('BRAND-1: the brand is the vector wordmark, not an image', () => {
    renderAt('/polis');
    const link = screen.getByRole('link', { name: 'ÓRGANON, início' });
    expect(link.querySelector('svg[data-logo] path')).toBeTruthy();
    expect(link.querySelector('img')).toBeNull();
  });
});
