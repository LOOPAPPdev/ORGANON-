// A-R03 · /abap/dashboard — governance numbers of one project, rebuilt on @organon/ui.
// Same loader logic as ABAP dashboard.tsx: auto-sync of the spreadsheet (at most every 30 s,
// `?sync=1` forces it) and `GovernanceService.dashboard()` computed on the server.
// Difference approved by contract: the project comes from `?project=` (fallback `default`),
// never from the `gs_project` cookie.
import { Link, useLoaderData, type LoaderFunctionArgs } from 'react-router';
import { Button, Card, Chip, Heading, StatusPill } from '@organon/ui';
import { BarsViz } from '@organon/ui/charts';
import { actorFrom, projectFrom, projectIdFrom, refOf, serviceFrom, syncFrom, visibleProjects } from './lib/abap.server';
import { bannerFrom, bannerText, type Banner } from './lib/banner';
import { pct, projectPath, withProject } from './lib/format';
import { Empty, ProjectSwitcher, RouteError, Screen } from './lib/screen';

export function meta() {
  return [{ title: 'Dashboard · ABAP · ORGANON' }];
}

export async function loader({ context, request }: LoaderFunctionArgs) {
  const current = await projectFrom(context, projectIdFrom(request));
  const sync = await syncFrom(context, current).autoSyncIfDue(actorFrom(context), new URL(request.url).searchParams.has('sync'));
  const [dashboard, projects] = await Promise.all([serviceFrom(context, current).dashboard(), visibleProjects(context, { includeDefault: true })]);
  return {
    dashboard,
    banner: bannerFrom(sync),
    project: refOf(current),
    projects,
  };
}

function SyncBanner({ b, projectId }: { b: Banner; projectId: string }) {
  const failed = Boolean(b.error) && !b.notConnected;
  return (
    <Card tone={failed ? 'muted' : 'soft'} radius="md" className="flex flex-wrap items-center gap-3 p-4">
      <p role="status" data-testid="sync-banner" className="flex-1 text-body text-text">
        {failed && <span className="mr-2 text-danger" aria-hidden>!</span>}
        {bannerText(b)}
      </p>
      <Link className="inline-flex min-h-[var(--hit-min)] items-center text-cta text-action underline" to={projectPath(projectId, '/sheets')}>
        Ver planilha
      </Link>
    </Card>
  );
}

const FLAG_LABEL: Record<string, string> = {
  BLOCKED: 'Bloqueada',
  'NO EVIDENCE': 'Sem evidência',
  'DEP PENDING': 'Dependência pendente',
  OVERDUE: 'Atrasada',
};

function Progress({ ratio, label }: { ratio: number; label: string }) {
  const value = Math.round(ratio * 100);
  return (
    // SVG width in viewBox units: dynamic length without inline style (ds:audit forbids `style=`).
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} className="h-2 w-full overflow-hidden rounded-pill bg-field">
      <svg viewBox="0 0 100 1" preserveAspectRatio="none" className="block size-full" aria-hidden>
        <rect x={0} y={0} width={value} height={1} className="fill-action" />
      </svg>
    </div>
  );
}

export default function AbapDashboard() {
  const d = useLoaderData<typeof loader>();
  const { overall, byArea, flags, nextGate } = d.dashboard;
  const pid = d.project.id;
  const areaBars = {
    kind: 'bars' as const,
    unit: '%',
    max: 100,
    items: byArea.map((a) => ({ id: a.area, label: a.area, value: Math.round(a.ratio * 100) })),
  };
  return (
    <Screen
      id="abap-dashboard"
      eyebrow={d.project.code ? `${d.project.code} · ${d.project.name}` : d.project.name}
      title="Dashboard"
      subtitle="Calculado no servidor. Uma atividade só conta como concluída com status DONE e evidência."
      actions={
        <Button variant="secondary" size="sm" href={withProject('/abap/dashboard', pid, { sync: '1' })}>
          Recarregar dados
        </Button>
      }
    >
      <ProjectSwitcher projects={d.projects} current={pid} path="/abap/dashboard" />
      {d.banner && <SyncBanner b={d.banner} projectId={pid} />}

      <div className="grid gap-[var(--grid-gutter)] md:grid-cols-3">
        <Card pad="density" className="flex flex-col gap-3">
          <Heading level={2} size="h3">Progresso</Heading>
          <p className="text-page font-[var(--weight-heading)] text-text tabular" data-testid="overall-progress">
            {pct(overall.ratio)}
          </p>
          <Progress ratio={overall.ratio} label="Progresso geral" />
          <p className="text-cta text-muted" data-testid="overall-count">
            {overall.done} de {overall.total} atividades efetivamente concluídas
          </p>
        </Card>

        <Card pad="density" className="flex flex-col gap-3">
          <Heading level={2} size="h3">Sinalizações</Heading>
          {flags.length === 0 ? (
            <p className="text-cta text-muted">Nenhuma sinalização.</p>
          ) : (
            <ul className="flex flex-col gap-2" data-testid="flag-list">
              {flags.map((f) => (
                <li key={f.id} className="flex items-center justify-between gap-2">
                  <Link className="inline-flex min-h-[var(--hit-min)] min-w-[var(--hit-min)] items-center text-cta text-action underline" to={projectPath(pid, `/activities/${encodeURIComponent(f.id)}`)}>
                    {f.id}
                  </Link>
                  <StatusPill state={f.flag === 'BLOCKED' ? 'bloqueada' : 'erro'} label={FLAG_LABEL[f.flag] ?? f.flag} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card pad="density" className="flex flex-col gap-3">
          <Heading level={2} size="h3">Próximo gate</Heading>
          {nextGate ? (
            <>
              <p className="text-body font-[var(--weight-title)] text-text" data-testid="next-gate">{nextGate.phase}</p>
              <p className="flex flex-wrap items-center gap-2 text-cta text-muted">
                Em aberto:
                {nextGate.openIds.map((id) => (
                  <Link key={id} className="inline-flex min-h-[var(--hit-min)] items-center text-action underline" to={projectPath(pid, `/activities/${encodeURIComponent(id)}`)}>
                    {id}
                  </Link>
                ))}
              </p>
            </>
          ) : (
            <p className="text-cta text-text">
              <StatusPill state="concluida" label="Todos os gates aprovados" />
            </p>
          )}
        </Card>
      </div>

      <section aria-labelledby="areas" className="flex flex-col gap-4">
        <Heading level={2} size="h3" id="areas">Áreas</Heading>
        {byArea.length === 0 ? (
          <Empty title="Sem atividades neste projeto" description="Sincronize a planilha do projeto para ver o progresso por área." />
        ) : (
          <>
            <Card tone="panel" className="p-6" data-testid="area-chart">
              <BarsViz spec={areaBars} fraction={1} label="Conclusão por área (%)" />
            </Card>
            <ul className="grid gap-[var(--grid-gutter)] sm:grid-cols-2 md:grid-cols-3" data-testid="area-list">
              {byArea.map((a) => (
                <li key={a.area}>
                  <Link to={projectPath(pid, `/activities?area=${encodeURIComponent(a.area)}`)} className="block rounded-panel focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action">
                    <Card interactive className="flex flex-col gap-2 p-5">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-body font-[var(--weight-title)] text-text">{a.area}</span>
                        <span className="text-cta font-[var(--weight-title)] text-text">{pct(a.ratio)}</span>
                      </div>
                      <Progress ratio={a.ratio} label={`Progresso de ${a.area}`} />
                      <p className="text-label text-muted">
                        {a.done}/{a.total} concluídas · {a.inProgress} em andamento · {a.blocked} bloqueadas
                      </p>
                      <Chip tone={a.gatePassed ? 'action' : 'field'} className="self-start">
                        {a.gatePassed ? '✓ gate aprovado' : 'gate aberto'}
                      </Chip>
                    </Card>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </Screen>
  );
}

export function ErrorBoundary() {
  return <RouteError />;
}
