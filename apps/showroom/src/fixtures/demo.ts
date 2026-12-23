/** FICTITIOUS data for component, pattern and template stories. */
export { VIZ } from '../../../../packages/ui/test/fixtures/viz-demo';
import type { RegionGridItem } from '@organon/ui/workspace';
import type { StatusState } from '@organon/ui';
import { VIZ } from '../../../../packages/ui/test/fixtures/viz-demo';

export interface Row { id: string; name: string; area: string; state: StatusState; evidence: number }
export const STATE: Record<StatusState, string> = { concluida: 'Concluída', executando: 'Em andamento', bloqueada: 'Bloqueada', pronta: 'Pronta', pendente: 'Não iniciada', erro: 'Com falha' };
export const ROWS: Row[] = [
  { id: 'ACT-01', name: 'Kick-off e escopo', area: 'Produto', state: 'concluida', evidence: 2 },
  { id: 'ACT-02', name: 'Diagnóstico AS-IS', area: 'Dados', state: 'executando', evidence: 1 },
  { id: 'ACT-03', name: 'Arquitetura da solução', area: 'Engenharia', state: 'bloqueada', evidence: 0 },
  { id: 'ACT-04', name: 'Inventário de dados', area: 'Dados', state: 'pronta', evidence: 0 },
  { id: 'ACT-05', name: 'Design da interface', area: 'Design', state: 'pendente', evidence: 0 },
  { id: 'ACT-06', name: 'Plano de agentes', area: 'Produto', state: 'pendente', evidence: 0 },
];
export const AREAS = ['Produto', 'Dados', 'Engenharia', 'Design'];
export const viz = (key: string) => {
  const v = VIZ[key];
  if (!v) throw new Error(`Sem gráfico de demonstração: ${key}`);
  return v;
};

const TITLES = [['Diagnóstico', 'O que o texto diz?'], ['Iceberg', 'O que está por baixo?'], ['Ontologia', 'Quais conceitos se ligam?'], ['Atores', 'Quem participa?'], ['Relações', 'O que reforça o quê?'], ['Síntese', 'O que decidir?']] as const;
const KEYS = ['p01.diagnostico', 'p01.iceberg', 'p01.ontologia', 'p01.mapa_sistemico', 'p01.relacoes'];
const STATES = ['concluida', 'concluida', 'executando', 'pronta', 'pendente', 'erro'] as const;
export const REGIONS: RegionGridItem[] = (['A', 'B', 'C', 'D', 'E', 'F'] as const).map((id, i) => ({
  id, title: TITLES[i]![0], question: TITLES[i]![1], technique: 'Systems Thinking', agent: 'Analista sistêmico',
  steps: 4, done: i < 2 ? 4 : i === 2 ? 2 : 0, running: i === 2, state: STATES[i]!, waiting: i === 4 ? ['Atores'] : [],
  evidence: i === 0 ? 'extraido' : i === 1 ? 'inferido' : undefined, viz: i < 3 ? VIZ[KEYS[i]!] : undefined,
}));
export const PHASES = [
  { id: 'f1', label: 'Fase 01', name: 'Systems Thinking', order: 1, status: 'executando' as const },
  { id: 'f2', label: 'Fase 02', name: 'System Modeling', order: 2, status: 'bloqueada' as const, waiting: ['Fase 01'] },
  { id: 'f3', label: 'Fase 03', name: 'Simulação', order: 3, status: 'bloqueada' as const, waiting: ['Fase 02'] },
];
