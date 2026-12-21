// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createRoutesStub, useActionData, type ActionFunctionArgs } from 'react-router';
import type { SettingsData } from '../settings.server';

afterEach(cleanup);

// O acesso a dados (D1) é substituído por dublês; `parseNewToken` (newTokenSchema de `@organon/auth`) fica real.
const server = vi.hoisted(() => ({
  loadSettings: vi.fn(),
  createToken: vi.fn(),
  revokeToken: vi.fn(),
}));
vi.mock('../settings.server', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../settings.server')>()),
  ...server,
}));

const { default: Settings, action, ErrorBoundary } = await import('../settings');
const { MSG, grantedScopes, canManageTokens } = await import('../settings.logic');
const { parseNewToken } = await import('../settings.server');
const TOKEN_NAME_ERROR = 'use 2–40 letras minúsculas, números e hífens (ex.: joao-laptop)';

const base: SettingsData = {
  user: { mode: 'password', email: 'admin@abap.local' },
  environment: 'production',
  auth: 'password',
  googleConfigured: true,
  allowedCount: 0,
  spreadsheetUrl: null,
  project: { id: 'default', code: null, name: 'Default' },
  range: 'DATA_Activities!A1:R200',
  connection: null,
  mode: 'preview',
  tokens: [],
  mcpUrl: 'https://organon.test/mcp',
};

const TOKEN = 'abap_SECRETVALUE0123456789abcdefghijklmnopq';

function renderSettings(d: Partial<SettingsData>, stubAction?: (a: ActionFunctionArgs) => unknown) {
  const loaderData = { ...base, ...d };
  const Stub = createRoutesStub([
    {
      path: '/admin/settings',
      Component: function Screen() {
        return <Settings loaderData={loaderData} actionData={undefined} />;
      },
      loader: () => loaderData,
      action: stubAction,
    },
  ]);
  return render(<Stub initialEntries={['/admin/settings']} />);
}

describe('/admin/settings — tela', () => {
  it('estado vazio: tabela rotulada e mensagem', async () => {
    renderSettings({});
    const table = await screen.findByRole('table', { name: 'Tokens de API' });
    expect(within(table).getByText('Nenhum token criado.')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1, name: 'Configurações' })).toBeTruthy();
    expect((screen.getByTestId('mcp-url'))?.textContent ?? '').toContain('https://organon.test/mcp');
  });

  it('formulário: campos rotulados e permissão padrão leitura e escrita (select rotulado)', async () => {
    renderSettings({});
    const name = await screen.findByLabelText('Nome do token');
    expect((name) as HTMLInputElement).toHaveProperty('required', true);
    expect((name)?.getAttribute('pattern')).toBe('[a-z0-9][a-z0-9-]{1,39}');
    const role = screen.getByLabelText('Permissão') as unknown as HTMLSelectElement;
    expect(role.tagName).toBe('SELECT');
    expect(role.name).toBe('role');
    expect(role.value).toBe('write');
    expect([...role.options].map((o) => o.textContent)).toEqual(['Leitura e escrita', 'Só leitura']);
  });

  it('lista mostra só o início do token, situação e revogar só para ativos', async () => {
    renderSettings({
      tokens: [
        { id: 't1', name: 'joao-laptop', owner: 'admin@abap.local', role: 'write', prefix: 'abap_AbCdE', createdAt: '2026-12-01T00:00:00Z', lastUsedAt: '2026-12-20T10:30:00.000Z', revokedAt: null },
        { id: 't2', name: 'ci', owner: 'admin@abap.local', role: 'read', prefix: 'abap_ZzZzZ', createdAt: '2026-11-01T00:00:00Z', lastUsedAt: null, revokedAt: '2026-12-02T00:00:00Z' },
      ],
    });
    const table = await screen.findByRole('table', { name: 'Tokens de API' });
    expect(within(table).getByText('abap_AbCdE…')).toBeTruthy();
    expect(within(table).getByText('2026-12-20 10:30')).toBeTruthy();
    expect(within(table).getByText('nunca')).toBeTruthy();
    expect(within(table).getByText('Ativo')).toBeTruthy();
    expect(within(table).getByText('Revogado em 2026-12-02')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Revogar joao-laptop' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Revogar ci' })).toBeNull();
    expect(screen.queryByTestId('token-created')).toBeNull();
  });

  it('Google: link de conexão vai ao Worker com returnTo do projeto; planilha ausente', async () => {
    renderSettings({});
    const connect = await screen.findByRole('link', { name: 'Conectar Google (Sheets + Drive)' });
    expect((connect)?.getAttribute('href')).toBe('/auth/sheets/connect?returnTo=%2Fprojects%2Fdefault%2Fsheets');
    expect(screen.getByText('SPREADSHEET_ID não configurado')).toBeTruthy();
    expect((screen.getByRole('link', { name: 'alterar na página Planilha' }))?.getAttribute('href')).toBe('/projects/default/sheets');
    expect((screen.getByTestId('google-scopes'))?.textContent ?? '').toContain('Sheets (leitura): ✗ não');
  });

  it('sem login por senha não oferece conexão Google', async () => {
    renderSettings({ auth: 'dev-bypass' });
    await screen.findByRole('table');
    expect(screen.queryByRole('link', { name: /Conectar Google/ })).toBeNull();
  });
});

describe('/admin/settings — criar token (valor mostrado uma vez)', () => {
  it('após criar, o token aparece em role=status; ao recarregar, não', async () => {
    const loaderData = base;
    const Stub = createRoutesStub([
      {
        path: '/admin/settings',
        Component: () => <SettingsWithRouterData loaderData={loaderData} />,
        loader: () => loaderData,
        action: () => ({ created: { token: TOKEN, name: 'joao-laptop', role: 'write' } }),
      },
    ]);
    render(<Stub initialEntries={['/admin/settings']} />);
    fireEvent.change(await screen.findByLabelText('Nome do token'), { target: { value: 'joao-laptop' } });
    fireEvent.click(screen.getByRole('button', { name: 'Criar token' }));
    const box = await screen.findByTestId('token-created');
    expect((box)?.getAttribute('role')).toBe('status');
    expect((screen.getByTestId('token-value'))?.textContent ?? '').toContain(TOKEN);
    expect((box)?.textContent ?? '').toContain('Copie agora: este token não será mostrado de novo.');
    expect((box)?.textContent ?? '').toContain(`export ABAP_TOKEN="${TOKEN}"`);
    // A lista (loader) nunca contém o valor.
    expect(within(screen.getByTestId('token-list')).queryByText(TOKEN)).toBeNull();
  });

  it('erro da action aparece em role=alert', async () => {
    const Stub = createRoutesStub([
      {
        path: '/admin/settings',
        Component: () => <SettingsWithRouterData loaderData={base} />,
        loader: () => base,
        action: () => ({ error: MSG.forbidden }),
      },
    ]);
    render(<Stub initialEntries={['/admin/settings']} />);
    fireEvent.change(await screen.findByLabelText('Nome do token'), { target: { value: 'joao-laptop' } });
    fireEvent.click(screen.getByRole('button', { name: 'Criar token' }));
    expect((await screen.findByRole('alert'))?.textContent ?? '').toContain(MSG.forbidden);
  });
});

describe('/admin/settings — erro', () => {
  it('403 do projeto aparece em role=alert', async () => {
    const Stub = createRoutesStub([
      { path: '/admin/settings', Component: () => null, ErrorBoundary, loader: () => { throw new Response('', { status: 403 }); } },
    ]);
    render(<Stub initialEntries={['/admin/settings']} />);
    expect((await screen.findByRole('alert'))?.textContent ?? '').toContain('Você não tem acesso a este projeto.');
  });
});

describe('/admin/settings — action (regras do ABAP)', () => {
  beforeEach(() => {
    server.createToken.mockReset();
    server.revokeToken.mockReset();
  });

  const call = (user: unknown, fields: Record<string, string>) => {
    const body = new URLSearchParams(fields);
    const request = new Request('https://organon.test/admin/settings', { method: 'POST', body });
    return action({ request, context: { user } as never, params: {} } as unknown as ActionFunctionArgs) as Promise<{ data: unknown; init: ResponseInit | null }>;
  };

  it('token de API e máquina não gerenciam tokens (403)', async () => {
    for (const mode of ['token', 'machine']) {
      const r = await call({ email: 'x', mode }, { intent: 'token.create', name: 'abc', role: 'read' });
      expect(r.init?.status).toBe(403);
      expect(r.data).toEqual({ error: MSG.forbidden });
    }
    expect((await call(null, { intent: 'token.create' })).init?.status).toBe(403);
    expect(server.createToken).not.toHaveBeenCalled();
  });

  it('nome inválido → 400 com a mensagem do ABAP', async () => {
    const r = await call({ email: 'a', mode: 'password' }, { intent: 'token.create', name: 'Joao Laptop', role: 'write' });
    expect(r.init?.status).toBe(400);
    expect(r.data).toEqual({ error: TOKEN_NAME_ERROR });
  });

  it('criar devolve o texto uma vez, sem cache', async () => {
    server.createToken.mockResolvedValue({ token: TOKEN, name: 'joao-laptop', role: 'read' });
    const r = await call({ email: 'a', mode: 'dev' }, { intent: 'token.create', name: 'joao-laptop', role: 'read' });
    expect(server.createToken).toHaveBeenCalledWith(expect.anything(), { name: 'joao-laptop', role: 'read' });
    expect(r.data).toEqual({ created: { token: TOKEN, name: 'joao-laptop', role: 'read' } });
    expect(new Headers(r.init?.headers).get('Cache-Control')).toBe('no-store');
  });

  it('revogar: ok ou 404', async () => {
    server.revokeToken.mockResolvedValueOnce(true).mockResolvedValueOnce(false);
    expect((await call({ email: 'a', mode: 'password' }, { intent: 'token.revoke', id: 't1' })).data).toEqual({ ok: MSG.revoked });
    const r = await call({ email: 'a', mode: 'password' }, { intent: 'token.revoke', id: 'zz' });
    expect(r.init?.status).toBe(404);
    expect(r.data).toEqual({ error: MSG.notFound });
  });

  it('ação desconhecida → 400', async () => {
    const r = await call({ email: 'a', mode: 'public' }, { intent: 'x' });
    expect(r.init?.status).toBe(400);
    expect(r.data).toEqual({ error: MSG.unknown });
  });
});

describe('settings.logic', () => {
  it('escopos do Google', () => {
    expect(grantedScopes('openid https://www.googleapis.com/auth/spreadsheets.readonly')).toEqual({ sheets: true, drive: false });
    expect(grantedScopes('https://www.googleapis.com/auth/drive')).toEqual({ sheets: true, drive: true });
    expect(grantedScopes(null)).toEqual({ sheets: false, drive: false });
  });
  it('validação e permissão', () => {
    const f = new FormData();
    f.set('name', ' ok-name ');
    f.set('role', 'admin');
    expect(parseNewToken(f).ok).toBe(false);
    f.set('role', 'write');
    expect(parseNewToken(f)).toEqual({ ok: true, value: { name: 'ok-name', role: 'write' } });
    expect(canManageTokens({ email: 'x', mode: 'token' } as never)).toBe(false);
    expect(canManageTokens({ email: 'x', mode: 'password' } as never)).toBe(true);
  });
});

// Componente que lê actionData do roteador (como o framework mode faz com Route.ComponentProps).
function SettingsWithRouterData({ loaderData }: { loaderData: SettingsData }) {
  const actionData = useActionData() as Parameters<typeof Settings>[0]['actionData'];
  return <Settings loaderData={loaderData} actionData={actionData} />;
}
