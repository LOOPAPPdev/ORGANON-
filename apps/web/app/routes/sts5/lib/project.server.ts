import { redirect, type AppLoadContext } from 'react-router';
import { projectFrom, projectsFrom, studiesFrom } from '@organon/abap-core/server';
import { newStudy } from '@organon/abap-core/sts5';
import { mayDo, maySee, requireCan } from '../../projects/lib/access.server';

export const projectParam = (request: Request) => new URL(request.url).searchParams.get('projeto');

/** Projeto de `?projeto=`, com acesso conferido antes de ler. Sem projeto, volta à área para a pessoa escolher. */
export async function studyProject(context: AppLoadContext, request: Request) {
  requireCan(context, 'model.read');
  const id = projectParam(request);
  if (!id) throw redirect('/sts5');
  const project = await projectFrom(context, id);
  requireCan(context, 'model.read', project.id);
  return project;
}

export async function studyView(context: AppLoadContext, project: Awaited<ReturnType<typeof studyProject>>) {
  const found = await studiesFrom(context, project).get();
  return {
    project: { id: project.id, code: project.code, name: project.name },
    study: found?.study ?? newStudy(project.name),
    saved: found ? { at: found.updatedAt, by: found.updatedBy } : null,
    canWrite: mayDo(context, 'model.write', project.id),
  };
}

export const visibleProjects = async (context: AppLoadContext) =>
  (await projectsFrom(context).list()).filter((p) => maySee(context, p.id)).map((p) => ({ id: p.id, label: p.code ? `${p.code} · ${p.name}` : p.name }));
