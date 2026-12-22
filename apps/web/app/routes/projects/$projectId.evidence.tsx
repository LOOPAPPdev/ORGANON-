import { Link, useLoaderData, type LoaderFunctionArgs } from 'react-router';
import { EmptyState, PageHeader, Table, type TableColumn } from '@organon/ui';
import { serviceFrom } from '@organon/abap-core/server';
import { ExportActions } from './components/export-actions';
import { ProjectRouteError } from './components/feedback';
import { requireCan, requireProject } from './lib/access.server';
import { projectPath } from './lib/labels';

export function meta() {
  return [{ title: 'Evidências · ORGANON' }];
}

export interface EvidenceRow {
  id: number | string;
  activityId: string;
  kind: string;
  ref: string;
  note: string | null;
  createdBy: string;
  createdAt: string;
}

/** Evidências do projeto, mais recentes primeiro (só deste projeto: `serviceFrom` é escopado por id). */
export async function loader({ context, params }: LoaderFunctionArgs) {
  const project = await requireProject(context, params.projectId);
  requireCan(context, 'activity.read', project.id);
  const evidence: EvidenceRow[] = (await serviceFrom(context, project).listEvidence()).map((e) => ({
    id: e.id,
    activityId: e.activityId,
    kind: e.kind,
    ref: e.ref,
    note: e.note ?? null,
    createdBy: e.createdBy,
    createdAt: e.createdAt,
  }));
  return { projectId: project.id, evidence };
}

export default function Evidence() {
  const d = useLoaderData<typeof loader>();
  const columns: TableColumn<EvidenceRow>[] = [
    { id: 'activity', header: 'Atividade', rowHeader: true, sortValue: (e) => e.activityId, cell: (e) => <Link className="inline-flex min-h-[var(--hit-min)] min-w-[var(--hit-min)] items-center whitespace-nowrap font-mono text-action underline" to={projectPath(d.projectId, `activities/${e.activityId}`)}>{e.activityId}</Link> },
    { id: 'kind', header: 'Tipo', sortValue: (e) => e.kind, cell: (e) => e.kind },
    { id: 'ref', header: 'Referência', cell: (e) => (
      <span className="break-all">
        {e.ref}
        {e.note && <span className="text-muted"> — {e.note}</span>}
      </span>
    ) },
    { id: 'by', header: 'Registrada por', cell: (e) => <span className="text-label text-muted">{e.createdBy} · {e.createdAt}</span> },
  ];
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Evidências" subtitle="Todos os registros deste projeto, mais recentes primeiro. Adicione evidência na página da atividade."
        actions={d.evidence.length > 0 ? <ExportActions filename={`evidencias-${d.projectId}.csv`} headers={['Atividade', 'Tipo', 'Referência', 'Nota', 'Por', 'Quando']} rows={() => d.evidence.map((e) => [e.activityId, e.kind, e.ref, e.note, e.createdBy, e.createdAt])} /> : undefined}
      />
      {d.evidence.length === 0 ? (
        <EmptyState
          title="Nenhuma evidência registrada"
          description="DONE e VERIFIED só ficam disponíveis numa atividade depois da primeira evidência."
          action={<Link className="inline-flex min-h-[var(--hit-min)] items-center text-cta text-action underline" to={projectPath(d.projectId, 'activities')}>Ir para Atividades</Link>}
        />
      ) : (
        <Table caption="Evidências do projeto" columns={columns} rows={d.evidence} rowKey={(e) => String(e.id)} storageKey="evidence" pageSize={25} resizable />
      )}
    </div>
  );
}

export { ProjectRouteError as ErrorBoundary };
