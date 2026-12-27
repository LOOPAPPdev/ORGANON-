import type { DomainSlug } from '@organon/abap-core/sts5';
import type { SemanticIconName } from '@organon/ui';

/**
 * Six skill domains of the STS5 method (docs/unification, architecture §6.1).
 * They are capabilities, NOT the six stages of the POLIS pipeline (P01–P06) run by `/polis/dashboard`.
 */
export interface Sts5Domain {
  id: `STS5-0${number}`;
  /** Endereço: /sts5/<slug>. */
  slug: DomainSlug;
  title: string;
  desc: string;
  icon: SemanticIconName;
}

export const STS5_DOMAINS: readonly Sts5Domain[] = [
  { id: 'STS5-01', slug: 'system-thinking', title: 'Pensamento sistêmico', desc: 'Entender a complexidade, definir o problema e os limites do sistema.', icon: 'pessoas.mente' },
  { id: 'STS5-02', slug: 'mapping', title: 'Mapeamento', desc: 'Mapear atores, fatores, relações e estruturas.', icon: 'lugares.mapa' },
  { id: 'STS5-03', slug: 'modeling', title: 'Modelagem', desc: 'Representar causas, polaridades, ciclos e hipóteses dinâmicas.', icon: 'simbolos.rede' },
  { id: 'STS5-04', slug: 'dynamics', title: 'Dinâmica', desc: 'Criar estoques, fluxos, parâmetros e modelos de simulação.', icon: 'dados.grafico-linha' },
  { id: 'STS5-05', slug: 'practice', title: 'Prática', desc: 'Aplicar o método, testar intervenções e organizar a investigação.', icon: 'simbolos.checklist' },
  { id: 'STS5-06', slug: 'quali-quant', title: 'Quali-quanti', desc: 'Unir evidências, premissas, indicadores e resultados medidos.', icon: 'dados.indicador' },
];
