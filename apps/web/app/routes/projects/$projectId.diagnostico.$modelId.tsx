// `/projects/:projectId/diagnostico/:modelId/:parte?` — AS-IS → TO-BE → resultado (ADR-0013).
import { data, Form, Link, NavLink, redirect, useActionData, useLoaderData, type ActionFunctionArgs, type LoaderFunctionArgs, type ShouldRevalidateFunction } from 'react-router';
import { Button, Card, cn, Heading, PageHeader, StatusPill, type StatusState } from '@organon/ui';
import { actorFrom, clientsFrom, ModelError, modelsFrom, ProcessError, processesFrom, processTitleSchema, RunError, runsFrom, studiesFrom, taskDecisionSchema } from '@organon/abap-core/server';
import { DIAGNOSTIC_TEMPLATE, getTemplate, modelIdSchema, perMonthOf, processName, processOf, progressOf } from '@organon/abap-core/models';
import { DesignError, designCommandSchema, flowIssues, gapsFor, metricsOf, missingFor, newDesign, SIDES, targetSteps, type Design } from '@organon/abap-core/process';
import { Claim } from '../sts5/components/Editor';
import { ActionNotice, ProjectRouteError } from './components/feedback';
import { Execution } from './components/process/Execution';
import { Items } from './components/process/Items';
import { Changes, changeTitle, count, Numbers, ProcessDiagram, Small, time } from './components/process/Views';
import { mayDo, requireCan, requireProject } from './lib/access.server';
import { isoMinute, projectPath } from './lib/labels';
import { designCommandFrom, LINK_LABEL, named, typedDesign, type Doc } from './lib/process-fields';
import { usePending } from './lib/use-pending';

const PARTS = [{ slug: '', label: 'Visão geral' }, { slug: 'as-is', label: 'AS-IS' }, { slug: 'to-be', label: 'TO-BE' }, { slug: 'resultado', label: 'Resultado' }, { slug: 'execucao', label: 'Execução' }] as const;

export const meta = ({ params }: { params: { modelId?: string } }) => [{ title: `${params.modelId ?? 'Diagnóstico'} · Diagnóstico · ORGANON` }];

export async function loader({ context, params }: LoaderFunctionArgs) {
  const project = await requireProject(context, params.projectId);
  requireCan(context, 'model.read', project.id);
  const id = modelIdSchema.safeParse(params.modelId);
  const part = params.parte ?? '';
  const [m, study, client] = await Promise.all([id.success ? modelsFrom(context, project).get(id.data) : null, studiesFrom(context, project).get(), clientsFrom(context).ofProject(project.id)]);
  if (m?.kind !== 'diagnostic' || !PARTS.some((p) => p.slug === part)) throw data('Este diagnóstico não existe neste projeto.', { status: 404 });
  const design = m.data.design ?? newDesign();
  const name = processName(m.data);
  const svc = processesFrom(context);
  const [run, latest] = part === 'execucao' ? await Promise.all([svc.list(project.id, m.id), svc.latest(project.id, m.id)]) : [null, null];
  const { answered, total } = progressOf(getTemplate(m.templateId ?? DIAGNOSTIC_TEMPLATE)!, m.data);
  return {
    project: { id: project.id, code: project.code, name: project.name },
    id: m.id,
    part,
    name,
    organization: m.data.organization.name,
    perMonth: perMonthOf(m.data),
    design,
    /** Etapas que as respostas ou o diagrama importado já descrevem. */
    known: design.steps.length ? 0 : processOf(m.data).nodes.filter((n) => n.type === 'task' || n.type === 'decision').length,
    progress: { answered, total },
    levers: study?.study.interventions.map((i) => ({ id: i.id, label: i.action })) ?? [],
    saved: { at: m.updatedAt, by: m.updatedBy },
    execution: run && {
      ...run,
      configured: svc.configured,
      /** O TO-BE mudou depois da última versão publicada. */
      changed: Boolean(latest) && (latest!.stepsJson !== JSON.stringify(targetSteps(design)) || latest!.name !== name.slice(0, 120)),
      canRun: mayDo(context, 'process.run', project.id),
    },
    hasClient: Boolean(client),
    canWrite: mayDo(context, 'model.write', project.id),
    canRun: mayDo(context, 'run.write', project.id),
    /** Uma chave por tela aberta: clicar duas vezes não cria duas execuções. */
    key: crypto.randomUUID(),
  };
}

export async function action({ context, params, request }: ActionFunctionArgs) {
  const project = await requireProject(context, params.projectId);
  const id = modelIdSchema.safeParse(params.modelId);
  if (!id.success) throw data('Este diagnóstico não existe neste projeto.', { status: 404 });
  const form = await request.formData();
  const actor = actorFrom(context);
  if (form.get('intent') === 'package') {
    requireCan(context, 'run.write', project.id);
    const side = SIDES.find((s) => s === form.get('side'));
    if (!side) return data({ error: 'Ação desconhecida.' }, { status: 400 });
    try {
      const svc = runsFrom(context);
      const { run, created } = await svc.start({ projectId: project.id, workflowId: `${side}-package`, input: { modelId: id.data } }, actor, `${String(form.get('key') || crypto.randomUUID())}-${side}`);
      if (created) context.cloudflare.ctx.waitUntil(svc.drive(run.id));
      return redirect(projectPath(project.id, `runs/${run.id}`));
    } catch (e) {
      if (e instanceof RunError) return data({ error: e.message }, { status: 409 });
      throw e;
    }
  }
  const intent = String(form.get('intent') ?? '');
  if (intent.startsWith('case-') || intent === 'publish' || intent === 'sync') {
    requireCan(context, 'process.run', project.id);
    const svc = processesFrom(context);
    // A tela aberta espera o motor por pouco tempo e tenta de novo: uma chamada por vez.
    if (intent === 'sync') return svc.sync({ projectId: project.id, wakeMs: 8_000 });
    const caseId = String(form.get('case') ?? '');
    let ok: string;
    try {
      if (intent === 'publish') {
        const v = await svc.publish(project.id, id.data, actor);
        ok = v.status === 'published' ? `A versão ${v.version} já está publicada.` : `Versão ${v.version} enviada ao Flowable.`;
      } else if (intent === 'case-start') {
        const title = processTitleSchema.safeParse(form.get('title'));
        if (!title.success) return data({ error: `Nome do caso: ${title.error.issues[0]!.message}.` }, { status: 400 });
        await svc.start(project.id, id.data, title.data, actor, String(form.get('key') || crypto.randomUUID()));
        ok = 'Caso iniciado.';
      } else if (intent === 'case-decide') {
        const input = taskDecisionSchema.safeParse({ answer: form.get('answer') || null, note: form.get('note') ?? '' });
        if (!input.success) return data({ error: 'Confira a resposta e a observação.' }, { status: 400 });
        await svc.decide(project.id, caseId, String(form.get('task') ?? ''), input.data, actor);
        ok = 'Etapa concluída.';
      } else if (intent === 'case-cancel') {
        await svc.cancel(project.id, caseId, actor);
        ok = 'Cancelamento registrado.';
      } else if (intent === 'case-retry') {
        await svc.retry(project.id, caseId, actor);
        ok = 'O caso voltou para a fila.';
      } else return data({ error: 'Ação desconhecida.' }, { status: 400 });
    } catch (e) {
      if (e instanceof ProcessError) return data({ error: e.message }, { status: e.code === 'not_found' ? 404 : e.code === 'invalid_answer' ? 400 : 409 });
      throw e;
    }
    // Gravado aqui primeiro. O Flowable recebe em seguida, e o relógio do Worker repete se ele não responder.
    context.cloudflare.ctx.waitUntil(svc.sync({ projectId: project.id }).catch((e: unknown) => console.error('process', e instanceof Error ? e.message : e)));
    return { ok };
  }
  requireCan(context, 'model.write', project.id);
  const command = designCommandSchema.safeParse(designCommandFrom(form));
  if (!command.success) return data({ error: 'Ação desconhecida.' }, { status: 400 });
  try {
    const { lost } = await modelsFrom(context, project).design(id.data, command.data, actor);
    const op = command.data.op;
    if (op === 'bring') return { ok: lost ? `Etapas trazidas. ${lost} ${lost === 1 ? 'ligação do diagrama não coube' : 'ligações do diagrama não couberam'}: confira o caminho.` : 'Etapas trazidas. Confira cada uma.' };
    return { ok: { add: 'Item adicionado.', edit: 'Alterações salvas.', remove: 'Item removido.', move: 'Ordem alterada.' }[op] };
  } catch (e) {
    if (e instanceof DesignError) return data({ error: e.message, ...(e.code === 'stale' ? { typed: typedDesign(form) } : {}) }, { status: e.code === 'invalid_design' || e.code === 'limit' ? 400 : 409 });
    if (e instanceof ModelError) return data({ error: e.message }, { status: e.code === 'not_found' ? 404 : 409 });
    throw e;
  }
}

/** Uma recusa também recarrega: em conflito, a tela precisa dos dados atuais. */
export const shouldRevalidate: ShouldRevalidateFunction = ({ formMethod, defaultShouldRevalidate }) => (formMethod ? true : defaultShouldRevalidate);

type View = Omit<Awaited<ReturnType<typeof loader>>, 'design'> & { design: Design };
const href = (d: View, slug = '') => projectPath(d.project.id, `diagnostico/${d.id}${slug && `/${slug}`}`);
const Block = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section aria-label={title}><Card pad="density" className="flex flex-col gap-5"><Heading level={2} size="h3">{title}</Heading>{children}</Card></section>
);
const Issues = ({ items }: { items: readonly string[] }) => items.length > 0 && (
  <ul className="flex flex-col gap-1 rounded-panel border border-dashed border-ink p-4 text-body" data-testid="issues">{items.map((i) => <li key={i}>{i}</li>)}</ul>
);

function Bring({ d }: { d: View }) {
  const { busy } = usePending();
  if (!d.canWrite || d.design.steps.length) return null;
  return d.known ? (
    <Form method="post" className="flex flex-col items-start gap-2">
      <input type="hidden" name="intent" value="bring" />
      <Button type="submit" disabled={busy}>Trazer {count(d.known, 'etapa')} das respostas</Button>
      <p className="text-label text-muted">Traz também os sistemas e os problemas. As respostas não mudam.</p>
    </Form>
  ) : <p className="text-body text-muted">As respostas ainda não têm atividades. Responda às perguntas ou adicione as etapas aqui.</p>;
}

function Overview({ d }: { d: View }) {
  const { design } = d;
  const [asIs, toBe] = [missingFor(design, 'as-is'), missingFor(design, 'to-be')];
  const questions = projectPath(d.project.id, `models/${d.id}`);
  const steps: { to: string; title: string; detail: string; state: StatusState; label: string }[] = [
    { to: questions, title: 'Perguntas', detail: `${d.progress.answered} de ${d.progress.total} respondidas`, ...(d.progress.answered === d.progress.total ? { state: 'concluida', label: 'Completo' } : { state: 'pronta', label: 'Aberto' }) },
    { to: href(d, 'as-is'), title: 'AS-IS: como é hoje', detail: [count(design.steps.length, 'etapa'), count(design.systems.length, 'sistema'), count(design.problems.length, 'problema')].join(', '), ...(asIs.length ? { state: 'pronta', label: 'Aberto' } : { state: 'concluida', label: 'Completo' }) },
    { to: href(d, 'to-be'), title: 'TO-BE: como deve ser', detail: count(design.changes.length, 'mudança'), ...(asIs.length ? { state: 'bloqueada', label: 'Falta o AS-IS' } : toBe.length ? { state: 'pronta', label: 'Aberto' } : { state: 'concluida', label: 'Completo' }) },
    { to: href(d, 'resultado'), title: 'Resultado', detail: 'Comparação, documentos E3 e E4 e arquivo BPMN', ...(asIs.length ? { state: 'bloqueada', label: 'Falta o AS-IS' } : { state: 'pronta', label: 'Aberto' }) },
    { to: href(d, 'execucao'), title: 'Execução', detail: 'O TO-BE rodando no Flowable', ...(toBe.length ? { state: 'bloqueada', label: 'Falta o TO-BE' } : { state: 'pronta', label: 'Aberto' }) },
  ];
  return (
    <ol className="grid gap-[var(--grid-gutter)] md:grid-cols-2 xl:grid-cols-5" data-testid="trail">
      {steps.map((s, i) => (
        <li key={s.title}>
          <Link to={s.to} className="flex h-full flex-col items-start gap-2 rounded-panel border border-line bg-surface p-5 hover:border-action hover:bg-action-soft">
            <span className="font-mono text-label text-muted">{i + 1}</span>
            <span className="text-body font-[var(--weight-title)]">{s.title}</span>
            <span className="text-label text-muted">{s.detail}</span>
            <StatusPill state={s.state} label={s.label} />
          </Link>
        </li>
      ))}
    </ol>
  );
}

function AsIs({ d, doc }: { d: View; doc: Doc }) {
  const { design } = d;
  const p = { doc, canWrite: d.canWrite };
  return (
    <>
      <Block title="Etapas">
        <Bring d={d} />
        {design.steps.length > 0 && <ProcessDiagram steps={design.steps} id={d.id} title={d.name} />}
        {design.steps.length > 0 && <Issues items={flowIssues(design.steps)} />}
        <Items {...p} list="steps" one="etapa" caption="Etapas de hoje" empty="Nenhuma etapa ainda." columns={[
          { id: 'name', header: 'Etapa', cell: (s) => <>{s.id} · {s.name}<Small>{s.kind === 'decisao' ? `Se não: ${s.no === 'fim' ? 'Fim' : named(design, s.no)}` : s.next ? `Vai para: ${s.next === 'fim' ? 'Fim' : named(design, s.next)}` : ''}</Small></> },
          { id: 'who', header: 'Quem faz', cell: (s) => <>{s.actor}<Small>{time(s)}{s.auto && ' · sem pessoa'}</Small></> },
          { id: 'system', header: 'Sistema', cell: (s) => design.systems.find((t) => t.id === s.system)?.name ?? '—' },
          { id: 'claim', header: 'O que é', cell: (s) => <Claim {...s} /> },
        ]} />
      </Block>
      <Block title="Sistemas">
        <Items {...p} list="systems" one="sistema" caption="Sistemas usados" empty="Nenhum sistema ainda." columns={[
          { id: 'name', header: 'Sistema', cell: (s) => <>{s.name}<Small>{s.use}</Small></> },
          { id: 'link', header: 'Ligação', cell: (s) => LINK_LABEL[s.link] },
          { id: 'claim', header: 'O que é', cell: (s) => <Claim {...s} /> },
        ]} />
      </Block>
      <Block title="Problemas">
        <Items {...p} list="problems" one="problema" caption="Problemas de hoje" empty="Nenhum problema ainda." columns={[
          { id: 'text', header: 'Problema', cell: (g) => <>{g.text}<Small>{g.step ? named(design, g.step) : 'Processo todo'}</Small></> },
          { id: 'claim', header: 'O que é', cell: (g) => <Claim {...g} /> },
        ]} />
      </Block>
    </>
  );
}

const Locked = ({ d }: { d: View }) => (
  <Block title="Complete o AS-IS primeiro">
    <Issues items={flowIssues(d.design.steps)} />
    <Link to={href(d, 'as-is')} className="inline-flex min-h-[var(--hit-min)] items-center text-body text-action underline">Abrir o AS-IS</Link>
  </Block>
);

function ToBe({ d, doc }: { d: View; doc: Doc }) {
  const { design } = d;
  const target = targetSteps(design);
  const lever = (id: string | null) => id && (d.levers.find((l) => l.id === id)?.label ?? 'não existe mais no estudo');
  return (
    <>
      <Block title="Mudanças">
        <Items doc={doc} canWrite={d.canWrite} list="changes" one="mudança" caption="Mudanças do TO-BE" empty="Nenhuma mudança ainda. O processo desejado é igual ao de hoje." columns={[
          { id: 'what', header: 'Mudança', cell: (c) => <>{changeTitle(design, c)}<Small>{c.solves ? `Resolve ${named(design, c.solves)}` : ''}</Small></> },
          { id: 'effect', header: 'Efeito esperado', cell: (c) => <>{c.effect}<Small>Premissa: {c.assumption}</Small></> },
          { id: 'check', header: 'Como validar', cell: (c) => <>{c.criterion}<Small>{c.lever && `STS5 ${c.lever}: ${lever(c.lever)}`}</Small></> },
        ]} />
      </Block>
      {design.changes.length > 0 && (
        <Block title="Processo desejado">
          {target.length > 0 && <ProcessDiagram steps={target} id={d.id} title={d.name} />}
          <Issues items={flowIssues(target)} />
        </Block>
      )}
    </>
  );
}

function Result({ d }: { d: View }) {
  const { design } = d;
  const { busy } = usePending();
  const file = (side: string) => `/api/v1/projects/${encodeURIComponent(d.project.id)}/diagnostics/${d.id}/bpmn?side=${side}`;
  const cards = [{ side: 'as-is', title: 'E3 · AS-IS e infraestrutura' }, { side: 'to-be', title: 'E4 · TO-BE' }] as const;
  return (
    <>
      <Block title="Hoje e depois">
        <Numbers before={metricsOf(design.steps, d.perMonth)} after={design.changes.length ? metricsOf(targetSteps(design), d.perMonth) : null} />
        {design.changes.length > 0 && <Changes design={design} />}
      </Block>
      <div className="grid gap-[var(--grid-gutter)] md:grid-cols-2">
        {cards.map(({ side, title }) => {
          const missing = missingFor(design, side);
          const gaps = gapsFor(design, side, d.perMonth);
          return (
            <Block key={side} title={title}>
              {missing.length > 0 ? <ul className="text-body text-muted" data-testid={`missing-${side}`}>{missing.map((m) => <li key={m}>{m}</li>)}</ul> : (
                <>
                  <p className="text-body text-muted">{gaps.length ? `Vai com lacunas: ${gaps.join(' · ')}.` : 'Sem lacunas.'}</p>
                  <div className="flex flex-wrap gap-2">
                    {d.canRun && d.hasClient && (
                      <Form method="post">
                        <input type="hidden" name="intent" value="package" />
                        <input type="hidden" name="side" value={side} />
                        <input type="hidden" name="key" value={d.key} />
                        <Button type="submit" disabled={busy} aria-label={`Gerar documento ${title}`}>Gerar documento</Button>
                      </Form>
                    )}
                    <Button href={file(side)} download variant="secondary" aria-label={`Baixar BPMN do ${side.toUpperCase()}`}>Baixar BPMN</Button>
                  </div>
                </>
              )}
            </Block>
          );
        })}
      </div>
      {!d.hasClient && <p className="text-body text-muted">Para gerar documentos, <Link to={projectPath(d.project.id, 'runs')} className="text-action underline">vincule um cliente ao projeto</Link>.</p>}
      <p className="text-label text-muted">O arquivo BPMN abre em qualquer editor BPMN 2.0. Ele é o desenho. Para executar, use <Link to={href(d, 'execucao')} className="text-action underline">Execução</Link>.</p>
    </>
  );
}

export default function Diagnostic() {
  const d = useLoaderData<typeof loader>() as View;
  const actionData = useActionData<typeof action>();
  const typed = (actionData as { typed?: { label: string; text: string }[] } | undefined)?.typed;
  const doc: Doc = { design: d.design, levers: d.levers };
  const locked = flowIssues(d.design.steps).length > 0;
  return (
    <div className="flex flex-col gap-8" data-component-id="diagnostico">
      <div className="flex flex-col gap-3">
        <p className="text-label text-muted"><Link to={projectPath(d.project.id, 'diagnostico')} className="inline-flex min-h-[var(--hit-min)] items-center underline">Diagnósticos</Link> · {d.id} · {d.organization}</p>
        <nav aria-label="Partes do diagnóstico" className="-mx-1 overflow-x-auto">
          <ul className="flex gap-1 px-1">
            {PARTS.map((p) => <li key={p.slug} className="shrink-0"><NavLink to={href(d, p.slug)} end className={({ isActive }) => cn('inline-flex h-[var(--control-h-sm)] min-w-[var(--hit-min)] items-center rounded-pill px-4 text-cta font-[var(--weight-title)] whitespace-nowrap', isActive ? 'bg-action-soft text-action' : 'text-text hover:bg-field')}>{p.label}</NavLink></li>)}
          </ul>
        </nav>
      </div>
      <PageHeader title={d.name} subtitle={d.perMonth === null ? 'Volume por mês não informado.' : `${d.perMonth.toLocaleString('pt-BR')} vezes por mês.`} />
      <ActionNotice actionData={actionData} />
      {typed && typed.length > 0 && (
        <Card pad="density" className="flex flex-col gap-2" data-testid="typed">
          <Heading level={2} size="h4">O que você escreveu</Heading>
          <p className="text-label text-muted">Não foi gravado. Copie o que quiser manter.</p>
          {typed.map((t) => <p key={t.label} className="whitespace-pre-wrap break-words text-body"><span className="text-muted">{t.label}</span>{'\n'}{t.text}</p>)}
        </Card>
      )}
      {d.part === '' && <><Overview d={d} /><Bring d={d} /></>}
      {d.part === 'as-is' && <AsIs d={d} doc={doc} />}
      {d.part === 'to-be' && (locked ? <Locked d={d} /> : <ToBe d={d} doc={doc} />)}
      {d.part === 'resultado' && (locked ? <Locked d={d} /> : <Result d={d} />)}
      {d.part === 'execucao' && d.execution && <Execution run={d.execution} missing={missingFor(d.design, 'to-be')} hasClient={d.hasClient} runsHref={projectPath(d.project.id, 'runs')} toBeHref={href(d, 'to-be')} formKey={d.key} />}
      <p className="text-label text-muted" data-testid="saved">Última gravação: {isoMinute(d.saved.at)} por {d.saved.by}.</p>
    </div>
  );
}

export { ProjectRouteError as ErrorBoundary };
