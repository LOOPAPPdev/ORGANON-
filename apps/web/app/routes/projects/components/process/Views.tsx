import { useMemo } from 'react';
import { StatusPill, Table } from '@organon/ui';
import { BarsViz } from '@organon/ui/charts';
import { fromProcess } from '@organon/abap-core/models';
import { targetSteps, toProcess, type Design, type Metrics, type Step } from '@organon/abap-core/process';
import { ModelCanvas } from '../ModelCanvas';
import { KIND_LABEL, named } from '../../lib/process-fields';

const nf = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
const num = (v: number | null) => (v === null ? '—' : nf.format(v));
export const time = (s: Pick<Step, 'minutes'>) => (s.minutes === null ? 'Sem tempo' : `${nf.format(s.minutes)} min`);
export const Small = ({ children }: { children: React.ReactNode }) => <span className="block break-words text-label text-muted">{children}</span>;

/** Mesmo desenho das telas de modelo: raias por quem faz, com "Sim" e "Não" nas decisões. */
export function ProcessDiagram({ steps, id, title }: { steps: readonly Step[]; id: string; title: string }) {
  const graph = useMemo(() => fromProcess(toProcess(steps, id, title), id, title), [steps, id, title]);
  return <ModelCanvas graph={graph} initialView="bpmn" />;
}

const ROWS: readonly [keyof Metrics, string][] = [
  ['steps', 'Etapas'],
  ['auto', 'Etapas sem uma pessoa'],
  ['handoffs', 'Passagens de mão'],
  ['peopleMinutes', 'Minutos de pessoas por vez'],
  ['monthlyHours', 'Horas de pessoas por mês'],
];

/** Hoje × depois. Sem dado informado, mostra "—": nunca zero. */
export function Numbers({ before, after }: { before: Metrics; after: Metrics | null }) {
  const bars = after && before.peopleMinutes !== null && after.peopleMinutes !== null ? [before.peopleMinutes, after.peopleMinutes] : null;
  return (
    <div className="flex flex-col gap-4" data-testid="numbers">
      <Table
        caption={after ? 'Hoje e depois' : 'Números de hoje'}
        density="compact"
        columns={[
          { id: 'name', header: 'Medida', rowHeader: true, cell: ([, l]: (typeof ROWS)[number]) => l },
          { id: 'before', header: 'Hoje', cell: ([k]) => num(before[k]) },
          ...(after ? [
            { id: 'after', header: 'Depois', cell: ([k]: (typeof ROWS)[number]) => num(after[k]) },
            { id: 'diff', header: 'Diferença', cell: ([k]: (typeof ROWS)[number]) => {
              const [a, b] = [before[k], after[k]];
              return a === null || b === null ? '—' : b === a ? 'Igual' : `${b > a ? '+' : '−'}${nf.format(Math.abs(b - a))}`;
            } },
          ] : []),
        ]}
        rows={[...ROWS]}
        rowKey={([k]) => k}
      />
      {bars && (
        <BarsViz label="Minutos de pessoas por vez" spec={{ kind: 'bars', unit: 'minutos de pessoas por vez', max: Math.max(...bars, 1), items: [{ id: 'before', label: 'Hoje', value: Math.round(bars[0]!), kind: 'extraido' }, { id: 'after', label: 'Depois (projeção)', value: Math.round(bars[1]!), kind: 'simulado' }] }} />
      )}
      <p className="text-label text-muted">
        Cada etapa conta uma vez. Voltas e repetições não entram. As passagens de mão não contam o caminho do “não”.{after && ' O depois é projeção, não medição.'}
      </p>
    </div>
  );
}

const MARK = { remover: { state: 'bloqueada', label: 'Sai' }, automatizar: { state: 'concluida', label: 'Automática' }, alterar: { state: 'pendente', label: 'Muda' }, incluir: { state: 'pronta', label: 'Entra' } } as const;

/** Etapa por etapa: o que fica, sai, muda e entra, na ordem do processo. */
export function Changes({ design }: { design: Design }) {
  const target = targetSteps(design);
  const entering = (after: string | null) => design.changes.filter((c) => c.kind === 'incluir' && c.step === after).map((c) => ({ id: c.id, before: null as Step | null, change: c as (typeof design.changes)[number] | undefined }));
  const rows = [...entering(null), ...design.steps.flatMap((s) => [{ id: s.id, before: s as Step | null, change: design.changes.find((c) => c.kind !== 'incluir' && c.step === s.id) }, ...entering(s.id)])];
  const cell = (s: Step | null | undefined) => (s ? <>{s.name}<Small>{s.actor} · {time(s)}{s.auto && ' · sem pessoa'}</Small></> : '—');
  return (
    <Table
      caption="O que muda em cada etapa"
      density="compact"
      columns={[
        { id: 'before', header: 'Hoje', rowHeader: true, cell: (r: (typeof rows)[number]) => cell(r.before) },
        { id: 'mark', header: 'Mudança', cell: (r) => (r.change ? <StatusPill {...MARK[r.change.kind]} className="min-w-28" /> : <span className="text-muted">Fica igual</span>) },
        { id: 'after', header: 'Depois', cell: (r) => cell(target.find((t) => t.id === r.id)) },
        { id: 'why', header: 'Por quê', cell: (r) => (r.change ? <>{r.change.effect}<Small>{r.change.solves ? `Resolve ${named(design, r.change.solves)}. ` : ''}Premissa: {r.change.assumption}. Validar: {r.change.criterion}</Small></> : '—') },
      ]}
      rows={rows}
      rowKey={(r) => r.id}
    />
  );
}

export const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
export const changeTitle = (d: Design, c: Design['changes'][number]) => `${KIND_LABEL[c.kind]}: ${c.kind === 'incluir' ? c.name : named(d, c.step)}`;
