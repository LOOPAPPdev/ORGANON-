import { data, type AppLoadContext } from 'react-router';
import { can, hasProjectAccess, type Action } from '@organon/permissions';
import { projectFrom } from '@organon/abap-core/server';

/**
 * Projeto do parâmetro `:projectId`, com acesso validado ANTES de qualquer leitura.
 * `projectFrom` lança `Response` 403 (sem acesso) ou 404 (inexistente); o ErrorBoundary da área mostra
 * "Sem acesso a este projeto" / "Não encontrado".
 */
export function requireProject(context: AppLoadContext, projectId: string | undefined) {
  return projectFrom(context, projectId);
}

/** Lança 403 se o papel do usuário não permite `action` neste projeto (matriz de `@organon/permissions`). */
export function requireCan(context: AppLoadContext, action: Action, projectId?: string) {
  if (!can(context.user, action, projectId === undefined ? {} : { projectId }))
    throw data('Sem permissão para esta ação.', { status: 403 });
}

export const mayDo = (context: AppLoadContext, action: Action, projectId?: string) =>
  can(context.user, action, projectId === undefined ? {} : { projectId });

export const maySee = (context: AppLoadContext, projectId: string) => hasProjectAccess(context.user, projectId);
