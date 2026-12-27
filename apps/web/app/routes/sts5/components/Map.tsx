import { useMemo } from 'react';
import { NetworkViz } from '@organon/ui/charts';
import { layoutMap, type MapInput } from '../lib/map-layout';

/** Mapa de nós e ligações desenhado a partir do estudo. Rola dentro do quadro; a tabela ao lado traz os mesmos dados. */
export function StudyMap({ label, ...input }: MapInput & { label: string }) {
  const key = JSON.stringify(input);
  const map = useMemo(() => layoutMap(JSON.parse(key) as MapInput), [key]);
  if (input.nodes.length < 2) return null;
  return (
    <figure className="flex flex-col gap-2">
      <div role="region" aria-label={`${label}, quadro com rolagem`} tabIndex={0} className="overflow-x-auto rounded-media border border-line p-4" data-testid="study-map">
        <div className={map.frame.className}>
          <NetworkViz key={key} label={label} spec={{ kind: 'network', nodes: map.nodes, edges: map.edges }} />
        </div>
      </div>
      {map.errors + map.hidden > 0 && <figcaption className="text-label text-muted">Neste desenho, algumas ligações se sobrepõem. A tabela mostra todas.</figcaption>}
    </figure>
  );
}
