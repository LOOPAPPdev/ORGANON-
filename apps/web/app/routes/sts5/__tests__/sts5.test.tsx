// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, screen, within } from '@testing-library/react';

vi.mock('@organon/abap-core/server', () => import('../../projects/__tests__/server-mock'));

import * as mod from '../index';
import { STS5_DOMAINS } from '../domains';
import { renderRoute, statusOf } from '../../projects/__tests__/helpers';

afterEach(cleanup);

const load = (user: unknown) => mod.loader({ context: { user }, request: new Request('https://o.test/sts5'), params: {} } as never);
const thrown = (user: unknown) => {
  try { load(user); } catch (e) { return statusOf(e); }
  return 200;
};

describe('/sts5', () => {
  it('equipe abre; convidado e anônimo recebem 403', () => {
    expect(thrown({ mode: 'password', access: { kind: 'staff' } })).toBe(200);
    expect(thrown({ mode: 'password', access: { kind: 'guest', projects: ['prj-01-a'] } })).toBe(403);
    expect(thrown(null)).toBe(403);
  });

  it('mostra os seis domínios e abre o workspace existente', async () => {
    renderRoute('/sts5', '/sts5', mod, () => null);
    const sec = await screen.findByRole('region', { name: 'Domínios' });
    expect(within(sec).getAllByRole('listitem')).toHaveLength(6);
    expect(new Set(STS5_DOMAINS.map((d) => d.id)).size).toBe(6);
    expect(screen.getByRole('link', { name: 'Abrir demonstração' }).getAttribute('href')).toBe('/polis/dashboard');
    expect(screen.getByRole('note').textContent).toContain('Nenhum agente é executado');
  });

  it('403 vira uma tela clara, sem botão de tentar de novo', async () => {
    renderRoute('/sts5', '/sts5', mod, () => { throw new Response('x', { status: 403 }); });
    expect(await screen.findByText('Sem acesso à área STS5')).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
  });
});
