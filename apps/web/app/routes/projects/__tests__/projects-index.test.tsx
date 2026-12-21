import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@organon/abap-core/server', () => import('./server-mock'));

import * as mod from '../_index';
import { projectService } from './server-mock';
import { bodyOf, ctx, formRequest, renderRoute, statusOf } from './helpers';

afterEach(cleanup);
beforeEach(() => vi.clearAllMocks());

const impact = { activities: 14, project_models: 1, client_plugins: 0, evidence: 3 };
const data = (over: Partial<ReturnType<typeof base>> = {}) => ({ ...base(), ...over });
function base() {
  return {
    staff: true,
    canDelete: true,
    canLink: true,
    justDeleted: null as string | null,
    justCreated: null as string | null,
    projects: [
      { id: 'default', code: null, name: 'Plataforma', status: 'active', driveUrl: null, sheetUrl: null, usesServerSheet: true, impact: null },
      { id: 'prj-02-acme', code: 'PRJ-02', name: 'Acme', status: 'active', driveUrl: 'https://drive.google.com/drive/folders/x', sheetUrl: null, usesServerSheet: false, impact },
    ],
    deletions: [],
    templates: [],
  };
}

describe('/projects (A-R04)', () => {
  it('lista os projetos com link para as atividades por :projectId', async () => {
    renderRoute('/projects', '/projects', mod, () => data());
    const link = await screen.findByRole('link', { name: 'Acme' });
    expect(link.getAttribute('href')).toBe('/projects/prj-02-acme/activities');
    expect(screen.getByText('padrão do servidor')).toBeTruthy();
  });

  it('estado vazio quando não há projeto visível', async () => {
    renderRoute('/projects', '/projects', mod, () => data({ projects: [], staff: false, canDelete: false, canLink: false }));
    expect(await screen.findByText('Nenhum projeto visível')).toBeTruthy();
    expect(screen.queryByText('Novo projeto (cliente)')).toBeNull();
  });

  it('default é protegido: sem botão Excluir', async () => {
    renderRoute('/projects', '/projects', mod, () => data());
    await screen.findByText('Acme');
    expect(screen.queryByRole('button', { name: 'Excluir Plataforma' })).toBeNull();
    expect(screen.getByText(/protegido/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Excluir Acme' })).toBeTruthy();
  });

  it('exclusão só habilita com o identificador digitado exatamente', async () => {
    renderRoute('/projects', '/projects', mod, () => data());
    fireEvent.click(await screen.findByRole('button', { name: 'Excluir Acme' }));
    const dialog = screen.getByRole('dialog');
    const confirm = within(dialog).getByLabelText(/Para confirmar, digite o identificador/);
    const submit = within(dialog).getByRole('button', { name: 'Excluir projeto para sempre' }) as HTMLButtonElement;
    expect(submit.disabled).toBe(true);
    expect(within(dialog).getByText(/14 atividades, 1 modelos, 0 revisões do agente, 3 evidências/)).toBeTruthy();
    fireEvent.change(confirm, { target: { value: 'prj-02' } });
    expect(submit.disabled).toBe(true);
    fireEvent.change(confirm, { target: { value: 'PRJ-02-ACME' } });
    expect(submit.disabled).toBe(true);
    fireEvent.change(confirm, { target: { value: 'prj-02-acme' } });
    expect(submit.disabled).toBe(false);
  });
});

describe('/projects action', () => {
  it('recusa excluir o default (403) sem chamar o serviço', async () => {
    const r = await mod.action({ context: ctx(), request: formRequest('/projects', { intent: 'delete', project: 'default', confirm: 'default' }), params: {} } as never);
    expect(statusOf(r)).toBe(403);
    expect(projectService.delete).not.toHaveBeenCalled();
  });

  it('recusa confirmação diferente do identificador (400)', async () => {
    const r = await mod.action({ context: ctx(), request: formRequest('/projects', { intent: 'delete', project: 'prj-02-acme', confirm: 'prj-02' }), params: {} } as never);
    expect(statusOf(r)).toBe(400);
    expect(String((bodyOf(r) as { error: string }).error)).toContain('prj-02-acme');
    expect(projectService.delete).not.toHaveBeenCalled();
  });

  it('exclui com confirmação exata e redireciona com ?deleted=', async () => {
    projectService.delete.mockResolvedValue({ counts: impact });
    const thrown = await mod
      .action({ context: ctx(), request: formRequest('/projects', { intent: 'delete', project: 'prj-02-acme', confirm: 'prj-02-acme' }), params: {} } as never)
      .catch((e: unknown) => e);
    expect(thrown).toBeInstanceOf(Response);
    expect((thrown as Response).headers.get('Location')).toBe('/projects?deleted=prj-02-acme&activities=14');
    expect(projectService.delete).toHaveBeenCalledWith('prj-02-acme', 'prj-02-acme', 'pessoa@exemplo.test');
  });

  it('convidado não exclui (403)', async () => {
    const thrown = await mod
      .action({ context: ctx('guest', ['prj-02-acme']), request: formRequest('/projects', { intent: 'delete', project: 'prj-02-acme', confirm: 'prj-02-acme' }), params: {} } as never)
      .catch((e: unknown) => e);
    expect(statusOf(thrown)).toBe(403);
    expect(projectService.delete).not.toHaveBeenCalled();
  });

  it('vínculos: link inválido do Drive → 400', async () => {
    const r = await mod.action({ context: ctx(), request: formRequest('/projects', { intent: 'links', project: 'prj-02-acme', driveFolder: 'não é link', spreadsheet: '' }), params: {} } as never);
    expect(statusOf(r)).toBe(400);
    expect(projectService.setLinks).not.toHaveBeenCalled();
  });
});
