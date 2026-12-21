// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import Login, { ErrorBoundary, GENERIC_LOGIN_ERROR, LOGIN_ERRORS, loader, PASSWORD_LOGIN_ACTION, type LoginData } from '../login';
import { safeReturnTo } from '../return-to';

afterEach(cleanup);

type Ctx = Parameters<typeof loader>[0]['context'];
const ctx = (auth: Ctx['cfg']['auth'], user: Ctx['user'] = null, missing: string[] = []): Ctx => ({ cfg: { auth, missing }, user });
const req = (qs = '') => new Request(`https://organon.test/login${qs}`);

function run(context: Ctx, qs = '') {
  try {
    return { data: loader({ context, request: req(qs) }) };
  } catch (e) {
    return { thrown: e as Response };
  }
}

describe('login loader (mesmas regras do ABAP)', () => {
  it('acesso público redireciona para returnTo', () => {
    const r = run(ctx('public'), '?returnTo=%2Fprojects');
    expect(r.thrown?.status).toBe(302);
    expect(r.thrown?.headers.get('Location')).toBe('/projects');
  });

  it('usuário logado sem erro é redirecionado; com erro, vê a tela', () => {
    const user = { email: 'admin@abap.local', mode: 'password' } as Ctx['user'];
    expect(run(ctx('password', user)).thrown?.headers.get('Location')).toBe('/hub');
    expect(run(ctx('password', user), '?error=state').data?.error).toBe(LOGIN_ERRORS.state);
  });

  it('returnTo externo é descartado', () => {
    expect(run(ctx('password'), '?returnTo=%2F%2Fevil.example').data?.returnTo).toBe('/hub');
    expect(safeReturnTo('https://evil.example')).toBe('/hub');
    expect(safeReturnTo('/projects/a?x=1')).toBe('/projects/a?x=1');
  });

  it('mapeia códigos de erro; desconhecido vira mensagem genérica', () => {
    expect(run(ctx('password'), '?error=invalid_credentials').data?.error).toBe(LOGIN_ERRORS.invalid_credentials);
    expect(run(ctx('password'), '?error=oauth').data?.error).toBe(GENERIC_LOGIN_ERROR);
    expect(run(ctx('password')).data?.error).toBeNull();
  });

  it('not_configured é ignorado quando a senha já está configurada', () => {
    expect(run(ctx('password'), '?error=not_configured').data?.error).toBeNull();
    expect(run(ctx('misconfigured'), '?error=not_configured').data?.error).toBe(LOGIN_ERRORS.not_configured);
  });

  it('lista de configuração ausente só em misconfigured', () => {
    expect(run(ctx('misconfigured', null, ['SESSION_SECRET'])).data?.missing).toEqual(['SESSION_SECRET']);
    expect(run(ctx('password', null, ['SESSION_SECRET'])).data?.missing).toEqual([]);
  });

  it('loggedOut', () => {
    expect(run(ctx('password'), '?loggedOut=1').data?.loggedOut).toBe(true);
  });
});

const base: LoginData = { auth: 'password', missing: [], error: null, loggedOut: false, returnTo: '/projects', askUser: false };

function renderLogin(d: Partial<LoginData>) {
  const Stub = createRoutesStub([
    { path: '/login', Component: () => <Login loaderData={{ ...base, ...d }} />, loader: () => null },
  ]);
  return render(<Stub initialEntries={['/login']} />);
}

describe('tela /login', () => {
  it('modo senha: campo rotulado, POST para o Worker com returnTo', async () => {
    const { container } = renderLogin({});
    const field = await screen.findByLabelText('Senha de acesso');
    expect((field)?.getAttribute('type')).toBe('password');
    expect((field)?.getAttribute('name')).toBe('password');
    expect((field) as HTMLInputElement).toHaveProperty('required', true);
    const form = container.querySelector('form');
    expect((form)?.getAttribute('action')).toBe(PASSWORD_LOGIN_ACTION);
    expect((form)?.getAttribute('method')).toBe('post');
    expect(((container.querySelector('input[name="returnTo"]')) as HTMLInputElement | null)?.value).toBe('/projects');
    expect(screen.getByRole('heading', { level: 1, name: 'Entrar' })).toBeTruthy();
    expect((screen.getByRole('button', { name: 'Entrar' }))?.getAttribute('type')).toBe('submit');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('erro aparece em role=alert, com a configuração ausente', async () => {
    renderLogin({ auth: 'misconfigured', error: LOGIN_ERRORS.not_configured, missing: ['SESSION_SECRET'] });
    const alert = await screen.findByRole('alert');
    expect((alert)?.textContent ?? '').toContain(LOGIN_ERRORS.not_configured!);
    expect((alert)?.textContent ?? '').toContain('Configuração ausente: SESSION_SECRET');
    expect(screen.queryByLabelText('Senha de acesso')).toBeNull();
    expect(screen.getByText('Acesso restrito às contas autorizadas.')).toBeTruthy();
  });

  it('com usuário configurado, pede Usuário antes da senha; sem ele, não', async () => {
    const { container, unmount } = renderLogin({ askUser: true });
    const user = await screen.findByLabelText('Usuário');
    expect(user.getAttribute('name')).toBe('username');
    expect(user.getAttribute('autocomplete')).toBe('username');
    const names = [...container.querySelectorAll('input:not([type="hidden"])')].map((i) => i.getAttribute('name'));
    expect(names).toEqual(['username', 'password']);
    unmount();
    renderLogin({});
    await screen.findByLabelText('Senha de acesso');
    expect(screen.queryByLabelText('Usuário')).toBeNull();
  });

  it('saída confirmada em role=status', async () => {
    renderLogin({ loggedOut: true });
    expect((await screen.findByRole('status'))?.textContent ?? '').toContain('Você saiu do sistema.');
  });

  it('modo dev-bypass: sem formulário, link para o dashboard', async () => {
    renderLogin({ auth: 'dev-bypass', error: GENERIC_LOGIN_ERROR });
    expect((await screen.findByRole('link', { name: 'Abrir o dashboard' }))?.getAttribute('href')).toBe('/abap/dashboard');
    expect(screen.queryByLabelText('Senha de acesso')).toBeNull();
  });

  it('ErrorBoundary mostra erro em role=alert', async () => {
    const Stub = createRoutesStub([
      { path: '/login', Component: () => null, ErrorBoundary, loader: () => { throw new Response('x', { status: 500 }); } },
    ]);
    render(<Stub initialEntries={['/login']} />);
    expect((await screen.findByRole('alert'))?.textContent ?? '').toContain('HTTP 500');
  });
});
