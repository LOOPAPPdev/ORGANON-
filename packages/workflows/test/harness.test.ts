import { describe, expect, it } from 'vitest';
import contract from '../harness/contract.yaml?raw';
import skillsMap from '../harness/skills-map.yaml?raw';
import workflow from '../harness/workflows/committee-intelligence.yaml?raw';
import appWorkflow from '../src/polis.workflow.yaml?raw';
import { ARTIFACT_SCHEMAS, type ArtifactName, type Artifacts } from '../src/harness/artifacts';
import { evaluateGate, evaluateHandoffs, evidenceCoverage, humanSignoff } from '../src/harness/gates';
import { validateHarness } from '../src/harness/structure';

const raw = (g: Record<string, unknown>) => g as Record<string, string>;
const byName = (files: Record<string, string>, re: RegExp) =>
  Object.fromEntries(Object.entries(files).map(([p, c]) => [re.exec(p)?.[1] ?? p, c]));

const agentFiles = byName(raw(import.meta.glob('../harness/claude/agents/*.md', { query: '?raw', import: 'default', eager: true })), /agents\/([^/]+)\.md$/);
const skillFiles = byName(raw(import.meta.glob('../harness/claude/skills/*/SKILL.md', { query: '?raw', import: 'default', eager: true })), /skills\/([^/]+)\/SKILL\.md$/);
const exampleJson = raw(import.meta.glob('../harness/runs/exemplo-pl-123-2025/*.json', { query: '?raw', import: 'default', eager: true }));

function loadExample(): Artifacts {
  const out: Artifacts = {};
  for (const [path, text] of Object.entries(exampleJson)) {
    const name = /([^/]+)\.json$/.exec(path)?.[1] as ArtifactName;
    Object.assign(out, { [name]: ARTIFACT_SCHEMAS[name].parse(JSON.parse(text)) });
  }
  return out;
}

describe('harness: estrutura', () => {
  it('encontra agentes e skills no disco', () => {
    expect(Object.keys(agentFiles)).toHaveLength(10);
    expect(Object.keys(skillFiles).length).toBeGreaterThanOrEqual(18);
  });

  it('contrato, mapa de skills, workflow, agentes, skills e app são coerentes', () => {
    expect(validateHarness({ contract, skillsMap, workflow, appWorkflow, agentFiles, skillFiles })).toEqual([]);
  });

  it('detecta agente sem arquivo e skill não mapeada', () => {
    const { 'model-reviewer': _drop, ...rest } = agentFiles;
    const errors = validateHarness({ contract, skillsMap, workflow, appWorkflow, agentFiles: rest, skillFiles: { ...skillFiles, intrusa: '---\nname: intrusa\ndescription: x\n---\n' } });
    expect(_drop).toBeTruthy();
    expect(errors).toContain('agente model-reviewer: falta .claude/agents/model-reviewer.md');
    expect(errors).toContain('.claude/skills/intrusa não está no skills-map');
  });

  it('detecta passo do workflow que volta para frente', () => {
    const broken = workflow.replace('se_falhar: s4-sistemico\n\n  - id: s6', 'se_falhar: s8-relatorio\n\n  - id: s6');
    expect(validateHarness({ contract, skillsMap, workflow: broken, appWorkflow, agentFiles, skillFiles })).toContain(
      'workflow s5-critica: se_falhar deve apontar para este passo ou um anterior',
    );
  });
});

describe('harness: gates sobre o caso de exemplo (PL fictícia)', () => {
  const a = loadExample();

  it('todos os artefatos do exemplo validam no schema', () => {
    expect(Object.keys(a).length).toBe(Object.keys(exampleJson).length);
  });

  it('G0–G3 passam; G4 espera a pessoa revisora', () => {
    for (const g of ['G0-intake', 'G1-provenance', 'G2-ontology', 'G3-evidence'] as const) expect(evaluateGate(g, a).pass, g).toBe(true);
    const g4 = evaluateGate('G4-model', a);
    expect(g4.pass).toBe(false);
    expect(g4.checks.filter((c) => !c.ok).map((c) => c.id)).toEqual(['human_approval_is_recorded']);
  });

  it('signoff humano nomeado libera G4 e a simulação; agente não pode aprovar', () => {
    const sign = (reviewer: string): Artifacts => ({
      ...a,
      signoff_record: { signoffs: [...(a.signoff_record?.signoffs ?? []), { gate: 'G4-model', reviewer, date: '2025-04-20', decision: 'approved', subject_version: 'v1', notes: 'ok' }] },
    });
    expect(evaluateGate('G4-model', sign('Pessoa Revisora')).pass).toBe(true);
    expect(humanSignoff(sign('claude'), 'G4-model').ok).toBe(false);
    expect(humanSignoff(sign('Agente'), 'G4-model').ok).toBe(false);
    const h = evaluateHandoffs(sign('Pessoa Revisora')).find((c) => c.id === 'human-review-coordinator→scenario-simulator');
    expect(h?.ok).toBe(true);
  });

  it('simulação com versão diferente da aprovada é bloqueada (G5)', () => {
    const b: Artifacts = {
      ...a,
      signoff_record: { signoffs: [{ gate: 'G4-model', reviewer: 'Pessoa Revisora', date: '2025-04-20', decision: 'approved', subject_version: 'v1', notes: '' }] },
      scenario_runs: { model_version: 'v2', parameters_approved: true, scenarios: [{ id: 'A', label: 'Cenário A', conditional: true, premissas: ['p'] }], sensitivity: [{ parameter: 'adocao', effect: 'alto' }], failure_modes: ['saturação'] },
    };
    const r = evaluateGate('G5-simulation', b);
    expect(r.pass).toBe(false);
    expect(r.checks[0]?.detail).toContain('v2');
  });

  it('cobertura de evidência cai abaixo de 95% quando um fato perde o trecho', () => {
    const claims = a.claim_register?.claims ?? [];
    const b: Artifacts = { ...a, claim_register: { claims: claims.map((c, i) => (i === 0 ? { ...c, source: null } : c)) } };
    expect(evidenceCoverage(a)).toBe(1);
    expect(evidenceCoverage(b)).toBeLessThan(0.95);
    expect(evaluateGate('G1-provenance', b).pass).toBe(false);
  });

  it('G6 exige limitações visíveis, citações rastreáveis e signoff', () => {
    const b: Artifacts = {
      ...a,
      audit_report: { blockers: [], limitations: ['texto fictício'], checklist: [] },
      committee_report: { titulo: 'Relatório', cited_claims: ['c1', 'c2'], limitations: ['texto fictício'], decision_questions: ['?'], action_checklist: [{ acao: 'pedir dados', responsavel: 'Assessoria' }], body_md: '## Limitações\n- texto fictício' },
    };
    const r = evaluateGate('G6-release', b);
    expect(r.checks.filter((c) => !c.ok).map((c) => c.id)).toEqual(['human_signoff_exists']);
    const fake: Artifacts = { ...b, committee_report: { ...b.committee_report!, cited_claims: ['c1', 'c99'] } };
    expect(evaluateGate('G6-release', fake).checks.find((c) => c.id === 'report_has_source_traceability')?.ok).toBe(false);
  });
});
