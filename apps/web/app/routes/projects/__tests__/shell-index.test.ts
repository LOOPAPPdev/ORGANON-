import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@organon/abap-core/server', () => import('./server-mock'));

import { loader } from '../../shell-index';
import { governance, projectService } from './server-mock';
import { ctx } from './helpers';

beforeEach(() => {
  vi.clearAllMocks();
  projectService.list!.mockResolvedValue([{ id: 'prj-02-a', code: 'PRJ-02', name: 'A' }, { id: 'prj-03-b', code: 'PRJ-03', name: 'B' }]);
  governance.listEvaluated!.mockResolvedValue([{ id: 'ACT-01', title: 'T', flag: 'BLOCKED', acceptance: 'texto do cliente' }]);
});
const call = async (context: unknown) => {
  const r = (await loader({ context, params: {}, request: new Request('http://localhost/shell-index') } as never)) as Response;
  return { status: r.status, cache: r.headers.get('cache-control'), body: (await r.json()) as { projects: { id: string }[]; activities: { projectId: string }[] } };
};

describe('/shell-index', () => {
  it('equipe vê todos; a resposta não entra em cache e leva só o mínimo', async () => {
    const r = await call(ctx());
    expect(r.cache).toContain('no-store');
    expect(r.body.projects.map((p) => p.id)).toEqual(['prj-02-a', 'prj-03-b']);
    expect(JSON.stringify(r.body)).not.toContain('texto do cliente');
  });
  it('isolamento: convidado só recebe o próprio projeto e nenhuma atividade interna', async () => {
    const r = await call(ctx('guest', ['prj-02-a']));
    expect(r.body.projects.map((p) => p.id)).toEqual(['prj-02-a']);
    expect(r.body.activities).toEqual([]);
    expect(governance.listEvaluated).not.toHaveBeenCalled();
  });
  it('sem sessão: 401 e nada lido', async () => {
    const r = await call({ user: null });
    expect(r.status).toBe(401);
    expect(projectService.list).not.toHaveBeenCalled();
  });
});
