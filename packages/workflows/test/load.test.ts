import { describe, expect, it } from 'vitest';
import { bootResult, workflowYaml } from '../src/load';
import { counters } from '../src/index';

describe('load (YAML embutido, sem fetch)', () => {
  it('o boot valida o YAML do pacote', () => {
    expect(workflowYaml.length).toBeGreaterThan(0);
    expect(bootResult.ok).toBe(true);
  });
  it('contadores do cabeçalho são derivados do YAML embutido', () => {
    if (!bootResult.ok) throw new Error('boot falhou');
    expect(counters(bootResult.workflow)).toEqual({ fases: 6, atividades: 36, tarefas: 48, entregaveis: 12 });
  });
});
