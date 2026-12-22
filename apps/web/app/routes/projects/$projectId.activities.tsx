import { Form, Link, useLoaderData, type LoaderFunctionArgs } from 'react-router';
import { Button, Chip, EmptyState, Field, PageHeader, Select, StatusPill, Table, type TableColumn } from '@organon/ui';
import { LoadingRows, ProjectRouteError } from './components/feedback';
import { serviceFrom } from '@organon/abap-core/server';
import { AREAS, FLAGS } from '@organon/abap-core/governance';
import { requireCan, requireProject } from './lib/access.server';
import { projectPath, statusState } from './lib/labels';
import { usePending } from './lib/use-pending';

export interface ActivityRow {
  id: string;
  title: string;
  area: string;
  dependencyId: string | null;
  status: string;
  evidenceCount: number;
  flag: string | null;
}

export function meta() {
  return [{ title: 'Atividades · ORGANON' }];
}

export async function loader({ context, params, request }: LoaderFunctionArgs) {
  const project = await requireProject(context, params.projectId);
  requireCan(context, 'activity.read', project.id);
  const url = new URL(request.url);
  const area = url.searchParams.get('area') ?? '';
  const flag = url.searchParams.get('flag') ?? '';
  // Só as atividades DESTE projeto (serviceFrom é escopado por project.id).
  const all: ActivityRow[] = await serviceFrom(context, project).listEvaluated();
  const activities = all
    .filter((a) => (!area || a.area === area) && (!flag || a.flag === flag))
    .map(({ id, title, area: ar, dependencyId, status, evidenceCount, flag: fl }) => ({ id, title, area: ar, dependencyId, status, evidenceCount, flag: fl }));
  return { projectId: project.id, total: all.length, activities, area, flag, areas: [...AREAS] as string[], flags: [...FLAGS] as string[] };
}

export function FlagChip({ flag }: { flag: string | null }) {
  if (!flag) return <span className="text-muted">—</span>;
  return <Chip tone="field" leading={<span aria-hidden>⚑</span>}>{flag}</Chip>;
}

export default function Activities() {
  const d = useLoaderData<typeof loader>();
  const { reloading } = usePending();
  const columns: TableColumn<ActivityRow>[] = [
    { id: 'id', header: 'ID', cell: (a) => <Link className="inline-flex min-h-[var(--hit-min)] min-w-[var(--hit-min)] items-center whitespace-nowrap font-mono text-action underline" to={projectPath(d.projectId, `activities/${a.id}`)}>{a.id}</Link> },
    { id: 'title', header: 'Atividade', cell: (a) => a.title },
    { id: 'area', header: 'Área', cell: (a) => a.area },
    { id: 'dep', header: 'Depende de', cell: (a) => <span className="font-mono">{a.dependencyId ?? '—'}</span> },
    { id: 'status', header: 'Status', cell: (a) => <StatusPill state={statusState(a.status)} label={a.status} /> },
    { id: 'evidence', header: 'Evidências', cell: (a) => a.evidenceCount },
    { id: 'flag', header: 'Alerta', cell: (a) => <FlagChip flag={a.flag} /> },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Atividades" subtitle="ACT-01…ACT-14 do modelo de governança deste projeto. O status muda na página da atividade, com evidência." />
      <Form method="get" className="flex flex-wrap items-end gap-4" aria-label="Filtrar atividades">
        <Field label="Área" className="w-auto min-w-48">
          <Select name="area" defaultValue={d.area} key={`area-${d.area}`}>
            <option value="">Todas as áreas</option>
            {d.areas.map((a) => <option key={a} value={a}>{a}</option>)}
          </Select>
        </Field>
        <Field label="Alerta" className="w-auto min-w-48">
          <Select name="flag" defaultValue={d.flag} key={`flag-${d.flag}`}>
            <option value="">Qualquer</option>
            {d.flags.map((f) => <option key={f} value={f}>{f}</option>)}
          </Select>
        </Field>
        <Button type="submit" variant="secondary">Filtrar</Button>
      </Form>

      {reloading ? (
        <LoadingRows label="Carregando atividades…" />
      ) : d.total === 0 ? (
        <EmptyState title="Nenhuma atividade neste projeto" description="Projetos novos recebem as 14 atividades na criação. Verifique o projeto em Projetos." />
      ) : d.activities.length === 0 ? (
        <EmptyState
          title="Nenhuma atividade corresponde ao filtro"
          action={<Link className="inline-flex min-h-[var(--hit-min)] items-center text-cta text-action underline" to={projectPath(d.projectId, 'activities')}>Limpar filtros</Link>}
        />
      ) : (
        <Table caption="Atividades de governança" columns={columns} rows={d.activities} rowKey={(a) => a.id} />
      )}
    </div>
  );
}

export { ProjectRouteError as ErrorBoundary };
