import { index, route, type RouteConfigEntry } from '@react-router/dev/routes';

/**
 * Área `projects` (T3.2 · A-R04…A-R11, A-R15). Caminhos relativos a `app/`.
 * O shell monta com `...prefix('projects', projects)`: os caminhos aqui são relativos a `/projects`.
 * O projeto corrente vem SEMPRE do parâmetro `:projectId` (nunca de cookie ou querystring).
 */
const dir = 'routes/projects';

export default [
  index(`${dir}/_index.tsx`),
  route(':projectId', `${dir}/$projectId.tsx`, [
    index(`${dir}/$projectId._index.tsx`),
    route('activities', `${dir}/$projectId.activities.tsx`),
    route('activities/:activityId', `${dir}/$projectId.activities.$activityId.tsx`),
    route('evidence', `${dir}/$projectId.evidence.tsx`),
    route('sheets', `${dir}/$projectId.sheets.tsx`),
    route('docs', `${dir}/$projectId.docs.tsx`),
    route('models', `${dir}/$projectId.models.tsx`),
    route('models/:modelId', `${dir}/$projectId.models.$modelId.tsx`),
    route('diagnostico', `${dir}/$projectId.diagnostico.tsx`),
    route('diagnostico/:modelId/:parte?', `${dir}/$projectId.diagnostico.$modelId.tsx`),
    route('runs', `${dir}/$projectId.runs.tsx`),
    route('runs/:runId', `${dir}/$projectId.runs.$runId.tsx`),
    route('studio', `${dir}/$projectId.studio.tsx`),
    // Seção desconhecida de um projeto: 404 dentro do layout (acesso validado antes).
    route('*', `${dir}/$projectId.$.tsx`),
  ]),
] satisfies RouteConfigEntry[];
