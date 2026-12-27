import { EvidenceTag, Heading, Table } from '@organon/ui';
import type { ProcessPackage } from '@organon/abap-core/process';
import { Claim } from '../../../sts5/components/Editor';
import { LINK_LABEL, named } from '../../lib/process-fields';
import { Changes, Numbers, ProcessDiagram, time } from './Views';

/** Conteúdo do E3 ou do E4: o que a pessoa aprova é o que fica gravado. */
export function ProcessPreview({ pack }: { pack: ProcessPackage }) {
  const d = pack.design;
  return (
    <section aria-labelledby="process-title" className="flex flex-col gap-6" data-testid="process-package">
      <div className="flex flex-wrap items-center gap-3">
        <Heading id="process-title" level={2} size="h3">{pack.title}</Heading>
        <EvidenceTag kind="extraido" label={`${pack.diagnostic.id} · revisão ${pack.diagnostic.revision}`} />
      </div>
      {pack.gaps.length > 0 && <p className="text-body text-muted">Lacunas: {pack.gaps.join(' · ')}.</p>}
      <ProcessDiagram steps={pack.target ?? d.steps} id={pack.diagnostic.id} title={pack.title} />
      <Numbers before={pack.before} after={pack.after} />
      {pack.target ? <Changes design={d} /> : (
        <>
          <Table
            caption="Etapas de hoje"
            density="compact"
            columns={[
              { id: 'name', header: 'Etapa', rowHeader: true, cell: (s: (typeof d.steps)[number]) => `${s.id} · ${s.name}` },
              { id: 'actor', header: 'Quem faz', cell: (s) => s.actor },
              { id: 'system', header: 'Sistema', cell: (s) => named(d, s.system) },
              { id: 'time', header: 'Tempo', cell: (s) => time(s) },
              { id: 'claim', header: 'O que é', cell: (s) => <Claim {...s} /> },
            ]}
            rows={d.steps}
            rowKey={(s) => s.id}
          />
          {d.systems.length > 0 && <Table caption="Sistemas" density="compact" columns={[{ id: 'name', header: 'Sistema', rowHeader: true, cell: (s: (typeof d.systems)[number]) => s.name }, { id: 'use', header: 'Uso', cell: (s) => s.use || '—' }, { id: 'link', header: 'Ligação', cell: (s) => LINK_LABEL[s.link] }, { id: 'claim', header: 'O que é', cell: (s) => <Claim {...s} /> }]} rows={d.systems} rowKey={(s) => s.id} />}
          {d.problems.length > 0 && <Table caption="Problemas" density="compact" columns={[{ id: 'text', header: 'Problema', rowHeader: true, cell: (g: (typeof d.problems)[number]) => g.text }, { id: 'step', header: 'Etapa', cell: (g) => (g.step ? named(d, g.step) : 'Processo todo') }, { id: 'claim', header: 'O que é', cell: (g) => <Claim {...g} /> }]} rows={d.problems} rowKey={(g) => g.id} />}
        </>
      )}
    </section>
  );
}
