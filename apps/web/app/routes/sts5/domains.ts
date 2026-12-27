import type { SemanticIconName } from '@organon/ui';

/**
 * Six skill domains of the STS5 method (docs/unification, architecture §6.1).
 * They are capabilities, NOT the six stages of the POLIS pipeline (P01–P06) run by `/polis/dashboard`.
 */
export interface Sts5Domain {
  id: `STS5-0${number}`;
  title: string;
  desc: string;
  icon: SemanticIconName;
}

export const STS5_DOMAINS: readonly Sts5Domain[] = [
  { id: 'STS5-01', title: 'Pensamento sistêmico', desc: 'Entender a complexidade, definir o problema e os limites do sistema.', icon: 'pessoas.mente' },
  { id: 'STS5-02', title: 'Mapeamento', desc: 'Mapear atores, fatores, relações e estruturas.', icon: 'lugares.mapa' },
  { id: 'STS5-03', title: 'Modelagem', desc: 'Representar causas, polaridades, ciclos e hipóteses dinâmicas.', icon: 'simbolos.rede' },
  { id: 'STS5-04', title: 'Dinâmica', desc: 'Criar estoques, fluxos, parâmetros e modelos de simulação.', icon: 'dados.grafico-linha' },
  { id: 'STS5-05', title: 'Prática', desc: 'Aplicar o método, testar intervenções e organizar a investigação.', icon: 'simbolos.checklist' },
  { id: 'STS5-06', title: 'Quali-quanti', desc: 'Unir evidências, premissas, indicadores e resultados medidos.', icon: 'dados.indicador' },
];
