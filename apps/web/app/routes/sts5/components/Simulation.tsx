import { Card, EvidenceTag, Heading, Table } from '@organon/ui';
import { LinesViz, type Series } from '@organon/ui/charts';
import type { Study } from '@organon/abap-core/sts5';

type Runs = readonly { id: string; name: string; series: readonly { stock: string; values: readonly number[] }[] }[];
const TONES: readonly Series['tone'][] = [1, 2, 3, 'ink'];
const SCALES = [[1e9, 'bi'], [1e6, 'mi'], [1e3, 'mil']] as const;
const nf = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });

/** Um gráfico por estoque: o caso sem mudança e os cenários. Os números saem das premissas, não de medição. */
export function Simulation({ study, runs }: { study: Pick<Study, 'stocks' | 'horizon'>; runs: Runs }) {
  const last = (r: Runs[number], id: string) => r.series.find((s) => s.stock === id)?.values.at(-1) ?? 0;
  return (
    <section aria-labelledby="simulation-title" className="flex flex-col gap-4" data-testid="simulation">
      <div className="flex flex-wrap items-center gap-3">
        <Heading id="simulation-title" level={3} size="h3">Simulação</Heading>
        <EvidenceTag kind="simulado" label="Calculado das premissas" />
      </div>
      <div className="grid gap-[var(--grid-gutter)] lg:grid-cols-2">
        {study.stocks.map((s) => {
          const max = Math.max(...runs.flatMap((r) => r.series.find((x) => x.stock === s.id)?.values ?? []));
          const [by, suffix] = SCALES.find(([n]) => max >= n * 10) ?? [1, ''];
          return (
            <Card key={s.id} pad="density" className="flex flex-col gap-3">
              <Heading level={4} size="h4">{s.name}</Heading>
              <div className="h-[16rem]">
                <LinesViz
                  label={`${s.name} em ${study.horizon.length} ${study.horizon.unit}`}
                  spec={{
                    kind: 'lines',
                    from: 0,
                    to: study.horizon.length,
                    unit: `${[suffix, s.unit].filter(Boolean).join(' ') || 'valor'} · ${study.horizon.unit}`,
                    series: runs.map((r, i) => ({ id: r.id, label: r.name, tone: TONES[i % 4]!, values: (r.series.find((x) => x.stock === s.id)?.values ?? []).map((v) => Math.round((v / by) * 100) / 100) })),
                  }}
                />
              </div>
            </Card>
          );
        })}
      </div>
      <Table
        caption={`Valor no fim de ${study.horizon.length} ${study.horizon.unit}`}
        columns={[
          { id: 'run', header: 'Cenário', rowHeader: true, cell: (r: Runs[number]) => r.name },
          ...study.stocks.map((s) => ({ id: s.id, header: s.unit ? `${s.name} (${s.unit})` : s.name, cell: (r: Runs[number]) => nf.format(last(r, s.id)) })),
        ]}
        rows={runs}
        rowKey={(r) => r.id}
      />
    </section>
  );
}
