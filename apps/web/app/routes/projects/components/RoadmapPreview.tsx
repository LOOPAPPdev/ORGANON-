import { Card, EvidenceTag, Heading, StatusPill } from '@organon/ui';
import { statusState } from '../lib/labels';

interface Item { id: string; title: string; owner: string; status: string; due: string | null; dependsOn: string | null }
export interface RoadmapView {
  title: string;
  phases: readonly { name: string; items: readonly Item[] }[];
  gaps: { withoutDue: readonly string[]; withoutOwner: readonly string[] };
}

/** Conteúdo do E5. Dado ausente aparece como lacuna, nunca preenchido. */
export function RoadmapPreview({ roadmap }: { roadmap: RoadmapView }) {
  const gaps = [
    roadmap.gaps.withoutDue.length ? `${roadmap.gaps.withoutDue.length} sem prazo` : null,
    roadmap.gaps.withoutOwner.length ? `${roadmap.gaps.withoutOwner.length} sem responsável` : null,
  ].filter(Boolean);
  return (
    <section aria-labelledby="roadmap-title" className="flex flex-col gap-4" data-testid="roadmap">
      <div className="flex flex-wrap items-center gap-3">
        <Heading id="roadmap-title" level={2} size="h3">{roadmap.title}</Heading>
        <EvidenceTag kind="extraido" label="Extraído das atividades" />
      </div>
      {gaps.length > 0 && <p className="text-body text-muted">Lacunas na origem: {gaps.join(' · ')}.</p>}
      <ol className="flex flex-col gap-4">
        {roadmap.phases.map((p) => (
          <li key={p.name}><Card pad="density" className="flex flex-col gap-3">
            <Heading level={3} size="h3">{p.name}</Heading>
            <ul className="flex flex-col divide-y divide-line">
              {p.items.map((i) => (
                <li key={i.id} className="flex flex-col gap-1 py-2 md:flex-row md:items-center md:justify-between md:gap-4">
                  <span className="min-w-0 text-body"><span className="font-mono text-label text-muted">{i.id}</span> {i.title}</span>
                  <span className="flex shrink-0 flex-wrap items-center gap-2 text-label text-muted">
                    {i.dependsOn && <span>depende de {i.dependsOn}</span>}
                    <span>{i.due ?? 'sem prazo'}</span>
                    <StatusPill state={statusState(i.status)} label={i.status} />
                  </span>
                </li>
              ))}
            </ul>
          </Card></li>
        ))}
      </ol>
    </section>
  );
}
