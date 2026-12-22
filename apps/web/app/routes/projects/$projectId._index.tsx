import { Link, useLoaderData, type LoaderFunctionArgs } from 'react-router';
import { Card, Heading, PageHeader } from '@organon/ui';
import { HistoryList, ProjectRouteError } from './components/feedback';
import { projectsFrom } from '@organon/abap-core/server';
import { driveFolderUrl, spreadsheetUrl } from '@organon/abap-core/projects';
import { requireCan, requireProject } from './lib/access.server';
import { projectLabel, projectPath } from './lib/labels';

/** Visão geral do projeto: vínculos e histórico de auditoria (no ABAP ficavam em /projects, presos ao "projeto atual"). */
export async function loader({ context, params }: LoaderFunctionArgs) {
  const p = await requireProject(context, params.projectId);
  requireCan(context, 'project.read', p.id);
  return {
    project: { id: p.id, code: p.code, name: p.name },
    driveUrl: p.driveFolderId ? driveFolderUrl(p.driveFolderId) : null,
    sheetUrl: p.spreadsheetId ? spreadsheetUrl(p.spreadsheetId) : null,
    events: await projectsFrom(context).events(p.id, 10),
  };
}

export function meta({ data: d }: { data?: Awaited<ReturnType<typeof loader>> }) {
  return [{ title: `${d ? projectLabel(d.project) : 'Projeto'} · ORGANON` }];
}

export default function ProjectOverview() {
  const d = useLoaderData<typeof loader>();
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={projectLabel(d.project)} subtitle="Governança, documentos, modelos e studio deste cliente. Os dados não se misturam com outros projetos." />
      <div className="grid gap-[var(--grid-gutter)] md:grid-cols-2">
        <Card pad="density" className="flex flex-col gap-3">
          <Heading level={2} size="h3">Vínculos</Heading>
          <p className="text-body">
            Planilha:{' '}
            {d.sheetUrl ? <a className="inline-flex min-h-[var(--hit-min)] items-center text-action underline" href={d.sheetUrl} target="_blank" rel="noreferrer">vinculada</a> : 'não vinculada'}
          </p>
          <p className="text-body">
            Pasta do Drive:{' '}
            {d.driveUrl ? <a className="inline-flex min-h-[var(--hit-min)] items-center text-action underline" href={d.driveUrl} target="_blank" rel="noreferrer">vinculada</a> : 'não vinculada'}
          </p>
          <p className="text-label text-muted">
            Altere os vínculos em <Link className="underline" to="/projects">Projetos</Link>.
          </p>
        </Card>
        <Card pad="density" className="flex flex-col gap-3">
          <Heading level={2} size="h3">Atalhos</Heading>
          <ul className="flex flex-col gap-2 text-body">
            <li><Link className="inline-flex min-h-[var(--hit-min)] items-center text-action underline" to={projectPath(d.project.id, 'activities')}>Atividades ACT-01…ACT-14</Link></li>
            <li><Link className="inline-flex min-h-[var(--hit-min)] items-center text-action underline" to={projectPath(d.project.id, 'sheets')}>Sincronizar a planilha</Link></li>
            <li><Link className="inline-flex min-h-[var(--hit-min)] items-center text-action underline" to={projectPath(d.project.id, 'models')}>Modelos (DIAG/ORG/FLW)</Link></li>
          </ul>
        </Card>
      </div>
      <Card pad="density" className="flex flex-col gap-3">
        <Heading level={2} size="h3">Histórico do projeto</Heading>
        <HistoryList events={d.events} />
      </Card>
    </div>
  );
}

export { ProjectRouteError as ErrorBoundary };
