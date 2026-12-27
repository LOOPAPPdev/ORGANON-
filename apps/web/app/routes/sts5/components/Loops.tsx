import type { Loop, Study } from '@organon/abap-core/sts5';
import { nameOf } from '../lib/fields';

export function Loops({ study, loops, truncated }: { study: Study; loops: readonly Loop[]; truncated?: boolean }) {
  if (loops.length === 0) return <p className="text-body text-muted">Nenhum laço ainda. Um laço aparece quando um efeito volta para a sua causa.</p>;
  return (
    <>
      <ul className="flex flex-col divide-y divide-line" data-testid="loops">
        {loops.map((l) => (
          <li key={l.id} className="flex flex-col gap-1 py-3 text-body">
            <span><span className="font-mono text-label text-muted">{l.id}</span> {l.kind === 'R' ? 'Reforço: cresce a cada volta' : 'Equilíbrio: freia a si mesmo'}{l.delay ? ' · com demora' : ''}</span>
            <span className="text-muted">{[...l.factors, l.factors[0]!].map((f) => nameOf(study, f)).join(' → ')}</span>
          </li>
        ))}
      </ul>
      {truncated && <p className="text-label text-muted">O modelo tem mais laços do que esta lista mostra. Simplifique as relações.</p>}
    </>
  );
}
