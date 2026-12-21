import { describe, expect, it } from 'vitest';
import { bootResult } from '@organon/workflows/load';
import { VIZ } from '../_components/dashboard/viz/data';

if (!bootResult.ok) throw new Error(JSON.stringify(bootResult.errors));
const wf = bootResult.workflow;
const atividades = wf.fases.flatMap((f) => f.atividades);
const spans = new Set(wf.pauta.destaques.map((d) => d.id));

describe('dados das viz (uma entrada por atividade do YAML)', () => {
  it('toda atividade tem viz e toda viz é de uma atividade', () => {
    const ids = new Set(atividades.map((a) => a.id));
    for (const a of atividades) expect(VIZ[a.id], a.id).toBeDefined();
    for (const id of Object.keys(VIZ)) expect(ids.has(id), id).toBe(true);
  });
  it('linked brushing: todo `span` aponta para um destaque da pauta', () => {
    const found: string[] = [];
    const walk = (v: unknown) => {
      if (Array.isArray(v)) v.forEach(walk);
      else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) (k === 'span' && typeof x === 'string' ? found.push(x) : walk(x));
    };
    walk(VIZ);
    expect(found.length).toBeGreaterThan(0);
    for (const s of found) expect(spans.has(s), s).toBe(true);
  });
});
