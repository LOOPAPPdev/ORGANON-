import { EvidenceTag, Heading, Table } from '@organon/ui';
import type { Sts5Package } from '@organon/abap-core/sts5';
import { Claim } from '../../sts5/components/Editor';
import { Loops } from '../../sts5/components/Loops';
import { StudyMap } from '../../sts5/components/Map';
import { Meadows } from '../../sts5/components/Meadows';
import { Simulation } from '../../sts5/components/Simulation';
import { BASIS_LABEL, linkLabel } from '../../sts5/lib/fields';

/** Conteúdo do E8: o que a pessoa aprova é o que fica gravado. */
export function PackagePreview({ pack }: { pack: Sts5Package }) {
  const s = pack.content;
  return (
    <section aria-labelledby="package-title" className="flex flex-col gap-6" data-testid="sts5-package">
      <div className="flex flex-wrap items-center gap-3">
        <Heading id="package-title" level={2} size="h3">{pack.title}</Heading>
        <EvidenceTag kind="extraido" label={`${pack.study.id} · revisão ${pack.study.revision}`} />
      </div>
      <p className="text-body">{s.problem.statement}</p>
      <p className="text-label text-muted">{Object.entries(pack.claims).map(([k, n]) => `${BASIS_LABEL[k as keyof typeof BASIS_LABEL]}: ${n}`).join(' · ')}</p>
      {pack.gaps.length > 0 && <p className="text-body text-muted">Lacunas: {pack.gaps.join(' · ')}.</p>}
      <Heading level={3} size="h3">Mapa do sistema</Heading>
      <StudyMap label="Mapa de atores" nodes={s.actors.map((a) => ({ id: a.id, label: a.name }))} edges={s.ties.map((t) => ({ from: t.from, to: t.to }))} />
      <Heading level={3} size="h3">Diagrama causal</Heading>
      <StudyMap label="Diagrama causal" nodes={s.factors.filter((f) => s.links.some((l) => l.from === f.id || l.to === f.id)).map((f) => ({ id: f.id, label: f.name }))} edges={s.links.map((l) => ({ from: l.from, to: l.to, pol: l.polarity }))} />
      <Table
        caption="Relações causais"
        density="compact"
        columns={[
          { id: 'link', header: 'Relação', rowHeader: true, cell: (l: (typeof s.links)[number]) => linkLabel(s, l.id) },
          { id: 'pol', header: 'Efeito', cell: (l) => `${l.polarity === '+' ? 'Sobe junto (+)' : 'Ao contrário (−)'}${l.delay ? ' · demora' : ''}` },
          { id: 'claim', header: 'O que é', cell: (l) => <Claim {...l} /> },
        ]}
        rows={s.links}
        rowKey={(l) => l.id}
      />
      <Loops study={s} loops={pack.loops} />
      <Meadows interventions={s.interventions} />
      {pack.simulation && <Simulation study={s} runs={pack.simulation.runs} />}
    </section>
  );
}
