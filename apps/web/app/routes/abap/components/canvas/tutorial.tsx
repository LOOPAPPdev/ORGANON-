// Guided tutorial (ABAP tutorial-view.tsx): the shared selection is the current step.
import { Button, Card, Heading } from '@organon/ui';
import type { Graph, Projection } from '../../lib/diagram';
import { humanize, TYPE_META } from './meta';

export function TutorialView({ graph, projection, selectedId, onSelect }: { graph: Graph; projection: Projection; selectedId: string | null; onSelect: (id: string) => void }) {
  const seq = projection.sequence;
  const index = Math.max(0, seq.indexOf(selectedId ?? ''));
  const node = graph.nodes.find((n) => n.id === seq[index]);
  if (!node) return <p className="p-6 text-body text-muted">Nenhuma etapa para mostrar.</p>;
  const group = graph.groups.find((g) => g.id === node.group);
  const fields = Object.entries(node.data).filter(([, v]) => v !== null && v !== '');
  return (
    <div className="grid gap-6 p-6 lg:grid-cols-[16rem_1fr]" data-component-id="pattern-tutorial">
      <nav aria-label="Etapas do tutorial">
        <ol className="flex flex-col gap-1">
          {seq.map((id, i) => {
            const n = graph.nodes.find((x) => x.id === id);
            const current = i === index;
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => onSelect(id)}
                  aria-current={current ? 'step' : undefined}
                  className={
                    'flex min-h-[var(--hit-min)] w-full items-center gap-2 rounded-field px-3 text-left text-cta transition-colors duration-[var(--dur-fast)] focus-visible:outline-2 focus-visible:outline-action ' +
                    (current ? 'bg-action-soft font-[var(--weight-title)] text-action' : 'text-text hover:bg-field')
                  }
                >
                  <span className="font-mono text-label">{String(i + 1).padStart(2, '0')}</span> {n?.subtitle ?? id} {n?.done ? '✓' : ''}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
      <Card pad="density" className="flex flex-col gap-4" data-component-id="stepper" aria-live="polite">
        <p className="text-label font-[var(--weight-title)] text-muted" data-testid="tutorial-position">
          Etapa {index + 1} de {seq.length} · {TYPE_META[node.type].label}
          {group ? ` · ${group.label}` : ''}
        </p>
        <Heading level={2} size="h3">
          {node.subtitle} — {node.label}
        </Heading>
        {node.unvalidated && <p className="text-cta text-danger">⚑ Lacuna ou dado não validado na fonte.</p>}
        <dl className="grid gap-3 sm:grid-cols-2">
          {fields.map(([k, v]) => (
            <div key={k}>
              <dt className="text-label font-[var(--weight-title)] text-muted">{humanize(k)}</dt>
              <dd className="break-words text-cta text-text">{String(v)}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => onSelect(seq[index - 1]!)} disabled={index === 0}>
            ← Anterior
          </Button>
          <Button size="sm" onClick={() => onSelect(seq[index + 1]!)} disabled={index === seq.length - 1}>
            Próximo →
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onSelect(seq[0]!)}>
            ↺ Reiniciar
          </Button>
        </div>
      </Card>
    </div>
  );
}
