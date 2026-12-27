// `/sts5` — area page of the STS5 method. Staff only (`model.read`). The workspace stays at /polis/dashboard.
import { isRouteErrorResponse, useRevalidator, useRouteError, type LoaderFunctionArgs } from 'react-router';
import { Button, Card, Col, ErrorState, Grid, PageHeader, SemanticIcon, StatusPill } from '@organon/ui';
import { requireCan } from '../projects/lib/access.server';
import { STS5_DOMAINS } from './domains';

export function meta() {
  return [{ title: 'STS5 · ORGANON' }];
}

export function loader({ context }: LoaderFunctionArgs) {
  requireCan(context, 'model.read');
  return null;
}

export default function Sts5() {
  return (
    <div className="flex flex-col gap-8" data-component-id="sts5">
      <PageHeader
        eyebrow="ORGANON"
        title="STS5"
        subtitle="Pensamento sistêmico aplicado: do problema à evidência, em seis domínios."
        actions={<Button href="/polis/dashboard">Abrir demonstração</Button>}
      />
      <Card tone="muted" pad="density" role="note" className="flex flex-col gap-1">
        <span className="text-body font-[var(--weight-title)] text-text">O workspace atual é uma demonstração</span>
        <span className="text-cta text-muted">Ele simula as fases da pauta PL 123/2025. Nenhum agente é executado e nada fica gravado.</span>
      </Card>
      <section aria-labelledby="sts5-domains" className="flex flex-col gap-4">
        <h2 id="sts5-domains" className="text-title font-[var(--weight-heading)] text-text">Domínios</h2>
        <Grid role="list">
          {STS5_DOMAINS.map((d) => (
            <Col key={d.id} span={4} role="listitem">
              <Card pad="density" className="flex h-full flex-col gap-2">
                <span className="flex items-center justify-between gap-3">
                  <span className="flex min-w-0 items-center gap-2">
                    <SemanticIcon name={d.icon} decorative className="size-5 shrink-0 text-muted" />
                    <span className="truncate text-body font-[var(--weight-heading)] text-text">{d.title}</span>
                  </span>
                  <StatusPill state="pendente" label="Planejado" className="shrink-0" />
                </span>
                <span className="text-cta text-muted">{d.desc}</span>
                <code className="text-label text-muted">{d.id}</code>
              </Card>
            </Col>
          ))}
        </Grid>
      </section>
    </div>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  const { revalidate } = useRevalidator();
  if (isRouteErrorResponse(error) && error.status === 403)
    return <ErrorState title="Sem acesso à área STS5" description="Peça acesso a quem administra o ORGANON." />;
  return <ErrorState title="Algo deu errado" description="A área STS5 não abriu. Tente de novo." onRetry={() => void revalidate()} />;
}
