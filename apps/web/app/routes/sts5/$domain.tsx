// `/sts5/:domain?projeto=` — one of the six domains of the study (SYS-01). Staff only; the server checks the project.
import { useMemo, type ReactNode } from 'react';
import { data, useActionData, useLoaderData, type ActionFunctionArgs, type LoaderFunctionArgs, type ShouldRevalidateFunction } from 'react-router';
import { Card, Heading, StatusPill } from '@organon/ui';
import { Iceberg } from '@organon/ui/charts';
import { actorFrom, studiesFrom } from '@organon/abap-core/server';
import { activitiesOf, findLoops, leveragePoint, simulationRuns, studyCommandSchema, StudyError, testModel, type Study } from '@organon/abap-core/sts5';
import { ActionNotice } from '../projects/components/feedback';
import { requireCan } from '../projects/lib/access.server';
import { ActivityPill, Claim, ListEditor, SectionForm } from './components/Editor';
import { Sts5Error } from './components/error';
import { Loops } from './components/Loops';
import { StudyMap } from './components/Map';
import { Meadows } from './components/Meadows';
import { StudyShell } from './components/Shell';
import { Simulation } from './components/Simulation';
import { STS5_DOMAINS } from './domains';
import { commandFrom, linkLabel, nameOf, RATE_LABEL, typedIn } from './lib/fields';
import { studyProject, studyView } from './lib/project.server';

const domainOf = (slug: string | undefined) => {
  const d = STS5_DOMAINS.find((x) => x.slug === slug);
  if (!d) throw data('Domínio inexistente', { status: 404 });
  return d;
};

export function meta({ params }: { params: { domain?: string } }) {
  return [{ title: `${STS5_DOMAINS.find((d) => d.slug === params.domain)?.title ?? 'STS5'} · STS5 · ORGANON` }];
}

export async function loader({ context, params, request }: LoaderFunctionArgs) {
  const { slug } = domainOf(params.domain);
  return { slug, ...(await studyView(context, await studyProject(context, request))) };
}

export async function action({ context, params, request }: ActionFunctionArgs) {
  domainOf(params.domain);
  const project = await studyProject(context, request);
  requireCan(context, 'model.write', project.id);
  const form = await request.formData();
  const command = studyCommandSchema.safeParse(commandFrom(form));
  if (!command.success) return data({ error: 'Ação desconhecida.' }, { status: 400 });
  try {
    await studiesFrom(context, project).apply(project.name, command.data, actorFrom(context));
  } catch (e) {
    if (e instanceof StudyError) return data({ error: e.message, ...(e.code === 'stale' && command.data.op === 'set' ? { typed: typedIn(command.data.section, form) } : {}) }, { status: e.code === 'invalid_study' || e.code === 'limit' ? 400 : 409 });
    throw e;
  }
  return { ok: command.data.op === 'remove' ? 'Item removido.' : command.data.op === 'add' ? 'Item adicionado.' : 'Alterações salvas.' };
}

/** Uma recusa também recarrega: em conflito, a tela precisa do texto atual e da revisão nova. */
export const shouldRevalidate: ShouldRevalidateFunction = ({ formMethod, defaultShouldRevalidate }) => (formMethod ? true : defaultShouldRevalidate);

const nf = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
const amount = (v: number, unit: string) => `${nf.format(v)}${unit ? ` ${unit}` : ''}`;
const Lines = ({ children }: { children: ReactNode }) => <span className="block break-words text-label text-muted">{children}</span>;

/** Conteúdo de cada atividade. Aqui ficam só as partes que mudam entre elas. */
function Content({ id, study, canWrite }: { id: string; study: Study; canWrite: boolean }) {
  const p = { study, canWrite };
  const { loops, truncated } = useMemo(() => findLoops(study), [study]);
  switch (id) {
    case 'problema': return <SectionForm {...p} section="problem" />;
    case 'fronteira': return <SectionForm {...p} section="boundary" />;
    case 'iceberg': {
      const i = study.iceberg;
      const layer = (label: string, l: readonly string[]) => ({ label, items: l.map((x, k) => ({ id: `${label}-${k}`, label: x })) });
      return (
        <>
          <SectionForm {...p} section="iceberg" />
          {Object.values(i).some((l) => l.length > 0) && (
            <div className="h-[26rem]"><Iceberg label="Iceberg do problema" spec={{ kind: 'iceberg', layers: [layer('Eventos', i.events), layer('Padrões', i.patterns), layer('Estruturas', i.structures), layer('Modelos mentais', i.mental)] }} /></div>
          )}
        </>
      );
    }
    case 'atores': return <ListEditor {...p} list="actors" caption="Atores" addLabel="Adicionar ator" columns={[{ id: 'name', header: 'Ator', cell: (x) => x.name }, { id: 'role', header: 'Papel', cell: (x) => x.role || '—' }, { id: 'interest', header: 'Interesse', cell: (x) => x.interest || '—' }]} />;
    case 'relacoes': return (
      <>
        {study.ties.length > 0 && <StudyMap label="Mapa de atores" nodes={study.actors.map((a) => ({ id: a.id, label: a.name }))} edges={study.ties.map((t) => ({ from: t.from, to: t.to }))} />}
        <ListEditor {...p} list="ties" caption="Relações entre atores" addLabel="Adicionar relação" columns={[{ id: 'tie', header: 'Relação', cell: (x) => <>{nameOf(study, x.from)} → {nameOf(study, x.to)}<Lines>{x.label}</Lines></> }, { id: 'claim', header: 'O que é', cell: (x) => <Claim {...x} /> }]} />
      </>
    );
    case 'fatores': return <ListEditor {...p} list="factors" caption="Fatores que variam" addLabel="Adicionar fator" columns={[{ id: 'name', header: 'Fator', cell: (x) => x.name }, { id: 'unit', header: 'Unidade', cell: (x) => x.unit || '—' }, { id: 'claim', header: 'O que é', cell: (x) => <Claim {...x} /> }]} />;
    case 'causas': return (
      <>
        {study.links.length > 0 && <StudyMap label="Diagrama causal" nodes={study.factors.filter((f) => study.links.some((l) => l.from === f.id || l.to === f.id)).map((f) => ({ id: f.id, label: f.name }))} edges={study.links.map((l) => ({ from: l.from, to: l.to, pol: l.polarity }))} />}
        <ListEditor {...p} list="links" caption="Relações causais" addLabel="Adicionar relação" columns={[{ id: 'link', header: 'Relação', cell: (x) => <>{linkLabel(study, x.id)}{x.why && <Lines>{x.why}</Lines>}</> }, { id: 'pol', header: 'Efeito', cell: (x) => `${x.polarity === '+' ? 'Sobe junto (+)' : 'Ao contrário (−)'}${x.delay ? ' · demora' : ''}` }, { id: 'claim', header: 'O que é', cell: (x) => <Claim {...x} /> }]} />
      </>
    );
    case 'lacos': return <Loops study={study} loops={loops} truncated={truncated} />;
    case 'hipotese': return <SectionForm {...p} section="hypothesis" />;
    case 'estoques': return (
      <>
        <SectionForm {...p} section="horizon" />
        <Heading level={3} size="h4">Estoques</Heading>
        <ListEditor {...p} list="stocks" caption="Estoques" addLabel="Adicionar estoque" columns={[{ id: 'name', header: 'Estoque', cell: (x) => x.name }, { id: 'initial', header: 'Valor inicial', cell: (x) => amount(x.initial, x.unit) }, { id: 'claim', header: 'O que é', cell: (x) => <Claim {...x} /> }]} />
        <Heading level={3} size="h4">Fluxos</Heading>
        {study.stocks.length === 0 ? <p className="text-body text-muted">Adicione um estoque primeiro.</p> : (
          <ListEditor {...p} list="flows" caption="Fluxos" addLabel="Adicionar fluxo" columns={[
            { id: 'name', header: 'Fluxo', cell: (x) => <>{x.name}<Lines>{x.from ? nameOf(study, x.from) : 'Fora'} → {x.to ? nameOf(study, x.to) : 'Fora'}</Lines></> },
            { id: 'rate', header: 'Ritmo', cell: (x) => x.rate === 'constante' ? `${nf.format(x.value)} por tempo` : <>{RATE_LABEL[x.rate]}<Lines>{x.rate === 'proporcional' ? `${nf.format(x.value * 100)}% de ${nameOf(study, x.of)} por tempo` : `${nameOf(study, x.of)} até ${nf.format(x.goal ?? 0)}, em ${nf.format(x.value)} de tempo`}</Lines></> },
            { id: 'claim', header: 'O que é', cell: (x) => <Claim {...x} /> },
          ]} />
        )}
      </>
    );
    case 'teste': return (
      <>
        <ul className="flex flex-col divide-y divide-line" data-testid="model-tests">
          {testModel(study).map((t) => (
            <li key={t.id} className="flex items-center justify-between gap-4 py-3 text-body">
              <span className="min-w-0">{t.title}<Lines>{t.detail}</Lines></span>
              <StatusPill state={t.ok ? 'concluida' : 'erro'} label={t.ok ? 'Passou' : 'Falhou'} className="shrink-0" />
            </li>
          ))}
        </ul>
        <p className="text-label text-muted">Os testes conferem a conta. Eles não provam que o modelo descreve a realidade. As demoras do diagrama causal não entram na simulação.</p>
      </>
    );
    case 'cenarios': return (
      <>
        <Simulation study={study} runs={simulationRuns(study)} />
        <ListEditor {...p} list="scenarios" caption="Cenários" addLabel="Adicionar cenário" columns={[{ id: 'name', header: 'Cenário', cell: (x) => x.name }, { id: 'change', header: 'Mudança', cell: (x) => `${nameOf(study, x.flow)}: ${x.percent > 0 ? '+' : ''}${nf.format(x.percent)}%` }, { id: 'why', header: 'Premissa', cell: (x) => x.assumption }]} />
      </>
    );
    case 'alavancas': return (
      <>
        <Meadows interventions={study.interventions} />
        <ListEditor {...p} list="interventions" caption="Intervenções" addLabel="Adicionar intervenção" columns={[
          { id: 'action', header: 'Intervenção', cell: (x) => <>{x.action}<Lines>Problema: {x.problem}</Lines></> },
          { id: 'where', header: 'Onde age', cell: (x) => <>{linkLabel(study, x.mechanism)}<Lines>{x.point} · {leveragePoint(x.point)}</Lines></> },
          { id: 'effect', header: 'Efeito esperado', cell: (x) => <>{x.effect}<Lines>Premissa: {x.assumption}</Lines></> },
          { id: 'check', header: 'Como validar', cell: (x) => <>{x.criterion}<Lines>Fonte: {x.source}</Lines></> },
        ]} />
      </>
    );
    case 'evidencias': return <ListEditor {...p} list="statements" caption="Afirmações do estudo" addLabel="Adicionar afirmação" columns={[{ id: 'text', header: 'Afirmação', cell: (x) => x.text }, { id: 'claim', header: 'O que é', cell: (x) => <Claim {...x} /> }]} />;
    case 'indicadores': return <ListEditor {...p} list="indicators" caption="Indicadores" addLabel="Adicionar indicador" columns={[
      { id: 'name', header: 'Indicador', cell: (x) => <>{x.name}<Lines>Fonte: {x.source}</Lines></> },
      { id: 'range', header: 'Partida → meta', cell: (x) => `${amount(x.baseline, x.unit)} → ${amount(x.target, x.unit)}` },
      { id: 'current', header: 'Medido', cell: (x) => x.current === null ? 'Sem medição' : <>{amount(x.current, x.unit)}<Lines>{x.measuredAt}</Lines></> },
      { id: 'progress', header: 'Caminho até a meta', cell: (x) => x.current === null ? '—' : `${nf.format(Math.round(((x.current - x.baseline) / (x.target - x.baseline)) * 100))}%` },
    ]} />;
    default: return null;
  }
}

export default function Sts5Domain() {
  const d = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();
  const typed = (actionData as { typed?: ReturnType<typeof typedIn> } | undefined)?.typed;
  const study = d.study as Study;
  const domain = STS5_DOMAINS.find((x) => x.slug === d.slug)!;
  const activities = activitiesOf(study).filter((a) => a.domain === d.slug);
  return (
    <StudyShell project={d.project} saved={d.saved} title={domain.title} subtitle={domain.desc}>
      <ActionNotice actionData={actionData} />
      {typed && (
        <Card pad="density" className="flex flex-col gap-2" data-testid="typed">
          <Heading level={2} size="h4">O que você escreveu</Heading>
          <p className="text-label text-muted">Não foi gravado. Copie o que quiser manter.</p>
          {typed.map((t) => <p key={t.label} className="whitespace-pre-wrap break-words text-body"><span className="text-muted">{t.label}</span>{'\n'}{t.text}</p>)}
        </Card>
      )}
      {activities.map((a) => (
        <section key={a.id} id={a.id} aria-labelledby={`${a.id}-title`} data-testid={`activity-${a.id}`} data-state={a.state}>
          <Card pad="density" className="flex flex-col gap-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex min-w-0 flex-col gap-1">
                <Heading id={`${a.id}-title`} level={2} size="h3">{a.title}</Heading>
                <p className="text-body text-muted">{a.state === 'bloqueada' ? `Conclua antes: ${a.waiting.join(', ')}.` : a.done}</p>
              </div>
              <ActivityPill state={a.state} />
            </div>
            {a.state !== 'bloqueada' && <Content id={a.id} study={study} canWrite={d.canWrite} />}
          </Card>
        </section>
      ))}
    </StudyShell>
  );
}

export { Sts5Error as ErrorBoundary };
