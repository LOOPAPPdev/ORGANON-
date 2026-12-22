import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRoutesStub, Form, Link } from 'react-router';
import { ToastProvider } from '@organon/ui';
import { OfflineGate, SessionGuard } from '../app/layouts/guards';
import { FormDraft, clearDrafts } from '../app/lib/drafts';

const HOUR = 3_600_000;
const sent = vi.fn();
let session = { active: true, expiresAt: Date.now() + HOUR, askUser: true };
const fetchMock = vi.fn(async (url: string, _init?: RequestInit) => {
  if (url === '/auth/password/login') { session = { ...session, active: true, expiresAt: Date.now() + HOUR }; return new Response(null, { status: 200 }); }
  return Response.json(session);
});

beforeEach(() => { vi.stubGlobal('fetch', fetchMock); sessionStorage.clear(); sent.mockClear(); fetchMock.mockClear(); session = { active: true, expiresAt: Date.now() + HOUR, askUser: true }; });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

function mount(version = '0') {
  const Stub = createRoutesStub([
    { path: '/', action: () => { sent(); return null; }, Component: () => (
      <>
        <SessionGuard /><OfflineGate />
        <Form method="post"><input aria-label="Nota" name="note" /><button>Enviar</button><FormDraft id="t" version={version} /></Form>
        <Link to="/outra">Ir</Link>
      </>
    ) },
    { path: '/outra', Component: () => <p>outra</p> },
  ]);
  return render(<ToastProvider><Stub /></ToastProvider>);
}
const note = () => screen.getByLabelText<HTMLInputElement>('Nota');
const type = (v: string) => fireEvent.input(note(), { target: { value: v } });

describe('sessão expirada', () => {
  it('abre o diálogo, segura o envio, entra de novo e mantém o texto', async () => {
    session = { ...session, active: false };
    mount();
    expect(await screen.findByRole('dialog', { name: 'Entre de novo para continuar' })).toBeTruthy();
    type('meu texto');
    fireEvent.click(screen.getByRole('button', { name: 'Enviar', hidden: true }));
    expect(sent).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText('Usuário'), { target: { value: 'u' } });
    fireEvent.change(screen.getByLabelText(/^Senha de acesso/), { target: { value: 'p' } });
    fireEvent.click(screen.getByRole('button', { name: 'Entrar e continuar' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(String(fetchMock.mock.calls.find((c) => c[0] === '/auth/password/login')![1]!.body)).toBe('username=u&password=p');
    expect(note().value).toBe('meu texto');
    fireEvent.click(screen.getByRole('button', { name: 'Enviar' }));
    await waitFor(() => expect(sent).toHaveBeenCalledTimes(1));
  });
});

describe('sem conexão', () => {
  it('segura o envio; quando a rede volta, só envia se a pessoa pedir', async () => {
    const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    mount();
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    fireEvent.click(screen.getByRole('button', { name: 'Enviar' }));
    expect(await screen.findByText(/Nada foi enviado/)).toBeTruthy();
    online.mockReturnValue(true);
    act(() => { window.dispatchEvent(new Event('online')); });
    expect(sent).not.toHaveBeenCalled();
    fireEvent.click(await screen.findByRole('button', { name: 'Enviar agora' }));
    await waitFor(() => expect(sent).toHaveBeenCalledTimes(1));
  });
});

describe('rascunho', () => {
  it('guarda, avisa ao sair e recupera; versão nova descarta; sair do sistema apaga', async () => {
    mount();
    type('rascunho');
    await screen.findByText(/Rascunho guardado nesta aba/);
    fireEvent.click(screen.getByRole('link', { name: 'Ir' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Continuar editando' }));
    expect(note().value).toBe('rascunho');
    cleanup();
    mount();
    await screen.findByText('Rascunho recuperado.');
    expect(note().value).toBe('rascunho');
    cleanup();
    mount('1');
    expect(note().value).toBe('');
    expect(sessionStorage.length).toBe(0);
    type('x');
    await waitFor(() => expect(sessionStorage.length).toBe(1));
    clearDrafts();
    expect(sessionStorage.length).toBe(0);
  });
});
