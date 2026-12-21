/** Metanote contract (ABAP ADR-002 D): 7 fields. Content ported from the ABAP registry (text only). */
export interface MetanoteEntry {
  family: string;
  name: string;
  function: string;
  whenToUse: string;
  data: string;
  interaction: string;
  state: string;
  uxRule: string;
}

export const METANOTES: Record<string, MetanoteEntry> = {
  'pattern-multiview': { family: 'Patterns', name: 'Multiview canvas', function: 'Explora o mesmo modelo em várias estruturas.', whenToUse: 'Para entender dependências, papéis e sequência.', data: 'Graph + Projection.', interaction: 'Trocar visão/dados, selecionar.', state: 'Seleção persiste entre visões.', uxRule: 'Visões incompatíveis avisam e oferecem alternativa.' },
  'view-toggle': { family: 'Composites', name: 'View Toggle', function: 'Troca a estrutura visual do mesmo modelo.', whenToUse: 'Para alternar Infográfico, Tutorial, BPMN, Organograma, Diagrama complexo.', data: 'ViewId.', interaction: 'Clique, setas do teclado.', state: 'Uma visão selecionada.', uxRule: 'Trocar de visão nunca altera dados nem seleção.' },
  'sidebar-library': { family: 'Layouts', name: 'Sidebar — library', function: 'Biblioteca e estrutura.', whenToUse: 'Para escolher filtros e achar elementos.', data: 'Tipos de nó, fases/raias, lista de nós.', interaction: 'Clique, teclado.', state: 'expandida/recolhida.', uxRule: 'Lista textual é alternativa acessível ao canvas.' },
  inspector: { family: 'Layouts', name: 'Inspector', function: 'Mostra propriedades da seleção.', whenToUse: 'Sempre que um elemento for selecionado.', data: 'DiagramNode + arestas.', interaction: 'Abas Dados/Metanota, link para edição.', state: 'vazio, selecionado, oculto na visão.', uxRule: 'Edição acontece na página da atividade.' },
  'context-bar': { family: 'Layouts', name: 'Context bar', function: 'Controles de visualização.', whenToUse: 'Para zoom e ajuste.', data: 'Zoom atual.', interaction: 'Botões e atalhos + − 0.', state: 'zoom 30–200%.', uxRule: 'Zoom não muda dados.' },
  'diagram-node': { family: 'Diagrams', name: 'Diagram node', function: 'Representa uma entidade do modelo.', whenToUse: 'Para atividades, decisões, documentos, pessoas, grupos.', data: 'DiagramNode.', interaction: 'Clique, Enter/Espaço, Tab.', state: 'selecionado, tracejado (não validado).', uxRule: 'Mesma geometria; tipo por rótulo+ícone, nunca só cor.' },
  'diagram-edge': { family: 'Diagrams', name: 'Diagram edge', function: 'Liga dois nós.', whenToUse: 'Para sequência, dependência, hierarquia, associação.', data: 'DiagramEdge.', interaction: 'Destaca ao selecionar um nó.', state: 'normal, destacada, inferida (tracejada).', uxRule: 'Seta só para direção (flow/dependency).' },
  'canvas-workspace': { family: 'Layouts', name: 'Canvas Workspace', function: 'Área de trabalho de modelagem.', whenToUse: 'Para explorar um modelo em várias visões.', data: 'Graph + projeção.', interaction: 'Selecionar, recolher, zoom.', state: 'Painéis expandidos/recolhidos.', uxRule: 'Canvas tem prioridade de área.' },
};

const FIELDS = [
  ['name', 'Nome'],
  ['function', 'Função'],
  ['whenToUse', 'Quando utilizar'],
  ['data', 'Dados necessários'],
  ['interaction', 'Interação'],
  ['state', 'Estado'],
  ['uxRule', 'Regra de UX'],
] as const;

export function Metanote({ componentId }: { componentId: string }) {
  const m = METANOTES[componentId];
  if (!m) return <p className="text-cta text-muted">Sem metanota para “{componentId}”.</p>;
  return (
    <div data-testid="metanote" data-component={componentId} className="flex flex-col gap-3">
      <p className="text-label text-muted">
        {m.family} · <code className="font-mono">{componentId}</code>
      </p>
      <dl className="flex flex-col gap-2">
        {FIELDS.map(([k, label]) => (
          <div key={k}>
            <dt className="text-label font-[var(--weight-title)] text-muted">{label}</dt>
            <dd className="text-cta text-text">{m[k]}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** "ⓘ" button that asks the workspace to show a component's metanote. Hit area ≥ 44. */
export function MetanoteButton({ componentId, onOpen }: { componentId: string; onOpen: (id: string) => void }) {
  const name = METANOTES[componentId]?.name ?? componentId;
  return (
    <button
      type="button"
      onClick={() => onOpen(componentId)}
      aria-label={`Metanota: ${name}`}
      title={`Metanota: ${name}`}
      className="inline-flex size-[var(--hit-min)] shrink-0 items-center justify-center rounded-pill text-muted transition-colors duration-[var(--dur-fast)] hover:bg-field hover:text-text focus-visible:outline-2 focus-visible:outline-action"
    >
      <span aria-hidden className="text-cta">ⓘ</span>
    </button>
  );
}
