import { Heading } from '@organon/ui';
import { LEVERAGE_LEVELS, LEVERAGE_SOURCE, leveragePoint, type Study } from '@organon/abap-core/sts5';

/** Os 12 pontos, do mais raso ao mais fundo, com as intervenções do estudo em cada um. */
export function Meadows({ interventions }: { interventions: Study['interventions'] }) {
  return (
    <section aria-labelledby="meadows-title" className="flex flex-col gap-3" data-testid="meadows">
      <Heading id="meadows-title" level={3} size="h3">12 pontos de alavancagem</Heading>
      <p className="text-body text-muted">Do mais raso (12) ao mais fundo (1). São profundidades de análise, não etapas obrigatórias.</p>
      <ol className="grid gap-[var(--grid-gutter)] md:grid-cols-2 xl:grid-cols-4">
        {LEVERAGE_LEVELS.map((l) => (
          <li key={l.id} className="flex flex-col gap-2 rounded-panel border border-line p-4">
            <span className="text-label text-muted">Nível {l.id} · {l.name}</span>
            <ul className="flex flex-col gap-2">
              {l.points.map((p) => {
                const here = interventions.filter((i) => i.point === p);
                return (
                  <li key={p} className="flex gap-2 text-body">
                    <span className="w-6 shrink-0 text-right font-mono text-label text-muted">{p}</span>
                    <span className="min-w-0">
                      {leveragePoint(p)}
                      {here.map((i) => <span key={i.id} className="block break-words text-action">✓ {i.action}</span>)}
                    </span>
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ol>
      <p className="text-label text-muted">Fonte: {LEVERAGE_SOURCE}.</p>
    </section>
  );
}
