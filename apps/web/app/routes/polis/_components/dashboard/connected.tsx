import {
  PipelineStepper, RegionChips, RegionGrid, REGION_IDS, TechniqueHeader, WorkspaceFooter, WorkspaceHeader,
  type PipelinePhase, type RegionGridItem,
} from '@organon/ui/workspace';
import { counters, faseLabel } from '@organon/workflows';
import * as E from '@organon/workflows/engine';
import { Logo } from '@organon/ui';
import { formatPautaId } from '../lib/format';
import { useWorkspace } from './context';
import { VIZ } from './viz/data';

/**
 * Ligação máquina → @organon/ui/workspace. O ui é só apresentação (props + callbacks);
 * aqui cada clique vira exatamente um evento XState (regra de ouro 3 do SOT).
 */

export function ConnectedRegionGrid({ layout }: { layout: 'grid3x2' | 'focus' }) {
  const { c, m, send } = useWorkspace();
  const fase = m.wf.fases.find((f) => f.id === c.view.phase) ?? m.wf.fases[0];
  if (!fase) return null;
  const linked = new Set(c.view.deliverable ? m.ix.entregavel.get(c.view.deliverable)?.produzido_por ?? [] : []);
  const regions: RegionGridItem[] = REGION_IDS.flatMap((rid) => {
    const a = fase.atividades.find((x) => x.regiao === rid);
    if (!a) return [];
    const reg = fase.regioes[rid];
    return [{
      id: rid,
      title: reg.nome,
      question: reg.pergunta,
      state: E.activityStatus(m, c, a.id),
      technique: a.tecnica,
      steps: a.etapas.length,
      done: c.feitas[a.id] ?? 0,
      running: c.running === a.id,
      waiting: E.waitingFor(m, c, a.id),
      evidence: m.ix.saidas(a.id)[0]?.tipo,
      agent: m.wf.agentes[a.agente]?.nome ?? a.agente,
      preview: reg.modo === 'preview' || a.modo === 'preview',
      linked: linked.has(a.id),
      viz: VIZ[a.id] ?? null,
    }];
  });
  const idOf = (rid: string) => fase.atividades.find((x) => x.regiao === rid)?.id;
  return (
    <RegionGrid
      layout={layout}
      label={`Regiões da ${fase.nome}`}
      regions={regions}
      selected={c.view.region}
      onSelect={(rid) => send({ type: 'SELECT_REGION', region: rid })}
      onRetry={(rid) => { const id = idOf(rid); if (id) send({ type: 'RETRY', id }); }}
    />
  );
}

export function ConnectedRegionChips() {
  const { c, m, send } = useWorkspace();
  const fase = m.wf.fases.find((f) => f.id === c.view.phase);
  if (!fase) return null;
  const items = REGION_IDS.map((rid) => {
    const a = fase.atividades.find((x) => x.regiao === rid);
    return { id: rid, title: fase.regioes[rid].nome, state: a ? E.activityStatus(m, c, a.id) : ('pendente' as const) };
  });
  return <RegionChips items={items} value={c.view.region ?? 'A'} onChange={(rid) => send({ type: 'SELECT_REGION', region: rid })} />;
}

export function ConnectedHeader() {
  const { c, m, send } = useWorkspace();
  const p = E.progress(m, c);
  const pauta = m.wf.pauta;
  const phases: PipelinePhase[] = m.wf.fases.map((f) => {
    const status = E.phaseStatus(m, c, f.id);
    return {
      id: f.id, label: faseLabel(f), name: f.nome, order: f.ordem, status,
      waiting: status === 'bloqueada' ? E.waitingFor(m, c, f.atividades[0]?.id ?? '') : undefined,
    };
  });
  return (
    <WorkspaceHeader
      brand={<Logo variant="symbol" tone="blue" label="" className="h-7 w-auto" />}
      brandName={m.wf.meta.nome}
      brandHref="/polis"
      brandLabel={`${m.wf.meta.nome}, voltar à página inicial do POLIS`}
      meta={`${formatPautaId(pauta.id)} · ${pauta.orgao}`}
      title={pauta.titulo}
      progress={{ done: p.feitas, total: p.total, pct: p.pct }}
      stepper={
        <PipelineStepper
          className="order-last w-full overflow-x-auto lg:order-none lg:w-auto"
          phases={phases}
          current={c.view.phase}
          onSelect={(id) => send({ type: 'SELECT_PHASE', id })}
        />
      }
    />
  );
}

export function ConnectedTechniqueHeader() {
  const { c, m } = useWorkspace();
  const fase = m.wf.fases.find((f) => f.id === c.view.phase);
  if (!fase) return null;
  const sel = c.view.region ? fase.atividades.find((a) => a.regiao === c.view.region) : undefined;
  const focus = sel ?? (c.running ? m.ix.atividade.get(c.running) : undefined) ?? (E.activePhase(m, c)?.id === fase.id ? E.nextActivity(m, c) : undefined);
  const st = E.phaseStatus(m, c, fase.id);
  const feitas = focus ? c.feitas[focus.id] ?? 0 : 0;
  const n = focus?.etapas.length ?? 0;
  const i = focus && c.running === focus.id ? feitas + 1 : Math.max(1, feitas);
  return (
    <TechniqueHeader
      eyebrow={`${faseLabel(fase)} · ${fase.subtitulo}`}
      title={fase.nome}
      objective={fase.objetivo}
      focus={focus && st !== 'bloqueada' ? {
        technique: focus.tecnica,
        agent: m.wf.agentes[focus.agente]?.nome ?? focus.agente,
        step: E.isDone(m, c, focus.id) ? `${n}/${n} etapas` : `Etapa ${i}/${n} · ${focus.etapas[i - 1] ?? ''}`,
      } : null}
    />
  );
}

export function ConnectedFooter() {
  const { c, m, send, value } = useWorkspace();
  const k = counters(m.wf);
  const primary = E.primaryAction(m, c);
  return (
    <WorkspaceFooter
      status={c.pauta === 'carregada' ? `Pauta carregada · ${formatPautaId(m.wf.pauta.id)}` : c.pauta === 'entrando' ? 'Pauta entrando…' : 'Nenhuma pauta carregada'}
      counters={`${k.fases} fases • ${k.tarefas} tarefas • ${k.entregaveis} entregáveis`}
      primary={{
        label: primary.label,
        disabled: primary.disabled,
        loading: primary.type === 'NONE' && primary.loading,
        onClick: () => { if (primary.type !== 'NONE') send({ type: primary.type }); },
      }}
      onReset={() => send({ type: 'RESET' })}
      canReset={c.pauta !== 'vazia'}
      onBack={() => send({ type: 'VIEW_BACK' })}
      canBack={c.history.length > 0}
      auto={c.auto}
      canAuto={value === 'ocioso' && E.canStep(m, c)}
      onRunPhase={() => send({ type: 'RUN_PHASE' })}
      onStopAuto={() => send({ type: 'STOP_AUTO' })}
    />
  );
}
