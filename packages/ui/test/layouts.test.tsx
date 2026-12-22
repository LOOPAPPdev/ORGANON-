import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { AppShell, MobileNavItem, MobileShell } from '../src';
import { axeViolations } from './axe';

describe('AppShell', () => {
  it('landmarks + skip link', async () => {
    render(
      <AppShell header={<span>ORGANON</span>} nav={<a href="/p">Projetos</a>} aside={<p>Doc</p>} footer={<p>rodapé</p>}>
        <h1>Painel</h1>
      </AppShell>,
    );
    expect(screen.getByRole('banner')).toHaveTextContent('ORGANON');
    expect(screen.getByRole('navigation', { name: 'Navegação principal' })).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveAttribute('id', 'conteudo');
    expect(screen.getByRole('complementary', { name: 'Painel lateral' })).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(screen.getByText('Pular para o conteúdo')).toHaveAttribute('href', '#conteudo');
    expect(await axeViolations()).toEqual([]);
  });
});

describe('AppShell — diretriz App Shell (docs/design-system/app-shell.md)', () => {
  const setWidth = (lg: boolean, xl: boolean) => {
    window.matchMedia = ((q: string) => ({
      matches: q.includes('64rem') ? lg : q.includes('80rem') ? xl : false,
      media: q, addEventListener: () => {}, removeEventListener: () => {}, onchange: null,
      addListener: () => {}, removeListener: () => {}, dispatchEvent: () => false,
    })) as unknown as typeof window.matchMedia;
  };
  const shell = () => render(
    <AppShell header={<span>ORGANON</span>} nav={<a href="/p">Projetos</a>} aside={<p>Doc</p>}>
      <h1>Painel</h1>
    </AppShell>,
  );

  it('SH-3: toggles têm aria-expanded e aria-controls', () => {
    setWidth(true, true); localStorage.clear(); shell();
    const sb = screen.getByRole('button', { name: 'Barra lateral' });
    expect(sb).toHaveAttribute('aria-expanded', 'true');
    expect(document.getElementById(sb.getAttribute('aria-controls')!)).toBeTruthy();
    fireEvent.click(sb);
    expect(sb).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('button', { name: 'Inspetor' })).toHaveAttribute('aria-controls');
  });

  it('SH-4: ⌘/Ctrl+B e ⌘/Ctrl+I alternam os painéis, menos dentro de campo de texto', () => {
    setWidth(true, true); localStorage.clear(); shell();
    const sb = screen.getByRole('button', { name: 'Barra lateral' });
    fireEvent.keyDown(document, { key: 'b', ctrlKey: true });
    expect(sb).toHaveAttribute('aria-expanded', 'false');
    fireEvent.keyDown(document, { key: 'i', metaKey: true });
    expect(screen.getByRole('button', { name: 'Inspetor' })).toHaveAttribute('aria-expanded', 'false');
    const input = document.createElement('input'); document.body.appendChild(input);
    fireEvent.keyDown(input, { key: 'b', ctrlKey: true });
    expect(sb).toHaveAttribute('aria-expanded', 'false');
    input.remove();
  });

  it('SH-5: abaixo de lg a sidebar abre em overlay modal; Esc fecha e devolve o foco', () => {
    setWidth(false, false); localStorage.clear(); shell();
    const sb = screen.getByRole('button', { name: 'Barra lateral' });
    sb.focus(); fireEvent.click(sb);
    const dlg = screen.getByRole('dialog', { name: 'Navegação principal' });
    expect(dlg).toHaveAttribute('aria-modal', 'true');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(sb);
  });

  it('SH-7: redimensionador é separator com valor e limites; setas mudam 16 px e o valor fica salvo', () => {
    setWidth(true, true); localStorage.clear(); shell();
    const sep = screen.getByRole('separator', { name: 'Largura: Navegação principal' });
    const v0 = Number(sep.getAttribute('aria-valuenow'));
    fireEvent.keyDown(sep, { key: 'ArrowRight' });
    expect(Number(sep.getAttribute('aria-valuenow'))).toBe(v0 + 16);
    fireEvent.keyDown(sep, { key: 'End' });
    expect(sep.getAttribute('aria-valuenow')).toBe(sep.getAttribute('aria-valuemax'));
    expect(JSON.parse(localStorage.getItem('organon-shell-sidebar')!).width).toBe(Number(sep.getAttribute('aria-valuemax')));
  });

  it('SH-1/SH-6: canvas com largura mínima; borda só no painel fixo', () => {
    setWidth(true, true); localStorage.clear(); shell();
    expect(screen.getByRole('main').className).toMatch(/lg:min-w-\[var\(--shell-canvas-w-min\)\]/);
    expect(screen.getByRole('main').className).toMatch(/lg:overflow-y-auto/);
  });
});

describe('AppShell bleed', () => {
  it('bleed tira o padding do main', () => {
    const { rerender } = render(<AppShell><p>x</p></AppShell>);
    expect(screen.getByRole('main').className).toMatch(/py-\[var\(--space-5\)\]/);
    rerender(<AppShell bleed><p>x</p></AppShell>);
    const main = screen.getByRole('main');
    expect(main).toHaveAttribute('data-bleed', 'true');
    expect(main.className).not.toMatch(/\bp[xy]-/);
  });
});

describe('MobileShell', () => {
  it('raiz: menu abre drawer modal; Esc fecha e devolve foco', async () => {
    render(
      <MobileShell title="Painel" drawer={<MobileNavItem label="Operações" active />} bottomBar={<button type="button">Nova</button>}>
        <p>conteúdo</p>
      </MobileShell>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Painel' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Ações principais' })).toBeInTheDocument();
    const menu = screen.getByRole('button', { name: 'Abrir menu' });
    menu.focus();
    fireEvent.click(menu);
    const dlg = screen.getByRole('dialog', { name: 'Menu' });
    expect(dlg).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('button', { name: 'Operações' })).toHaveAttribute('aria-current', 'page');
    expect(await axeViolations()).toEqual([]);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(menu);
  });
  it('pilha > 1: botão Voltar', () => {
    const onBack = vi.fn();
    render(<MobileShell title="Operação" onBack={onBack}><p>x</p></MobileShell>);
    fireEvent.click(screen.getByRole('button', { name: 'Voltar' }));
    expect(onBack).toHaveBeenCalled();
  });
  it('scrim fecha o drawer', () => {
    render(<MobileShell title="P" drawer={<p>itens</p>}><p>x</p></MobileShell>);
    fireEvent.click(screen.getByRole('button', { name: 'Abrir menu' }));
    fireEvent.click(screen.getByTestId('drawer-scrim'));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
