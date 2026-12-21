import type { Artifacts } from './artifacts.ts';
import { ENTITY_TYPES } from './artifacts.ts';

/**
 * Gates G0–G6 (harness/contract.yaml → gates[].pass_if).
 * Cada predicado do contrato tem aqui uma checagem com o MESMO nome.
 * "auto": verificável no artefato. "humano": exige signoff aprovado por pessoa nomeada.
 * Puro: sem I/O. O CLI (scripts/harness-gate.ts) carrega os JSON e chama evaluateGate.
 */

export type GateId = 'G0-intake' | 'G1-provenance' | 'G2-ontology' | 'G3-evidence' | 'G4-model' | 'G5-simulation' | 'G6-release';

export interface Check {
  id: string;
  kind: 'auto' | 'humano';
  ok: boolean;
  detail: string;
}

export interface GateResult {
  gate: GateId;
  pass: boolean;
  checks: Check[];
}

type Predicate = (a: Artifacts) => Omit<Check, 'id'>;

const missing = (name: string, kind: Check['kind'] = 'auto') => ({ kind, ok: false, detail: `artefato ausente: ${name}` });
const auto = (ok: boolean, detail: string) => ({ kind: 'auto' as const, ok, detail });

/** Nomes que não contam como revisor humano (CLAUDE: o agente nunca se autoaprova). */
const NOT_HUMAN = /^(|claude|agente|agent|ia|ai|bot|sistema|auto(m[aá]tico)?)$/i;

/** Signoff aprovado e nomeado para o gate (o mais recente vale). */
export function humanSignoff(a: Artifacts, gate: GateId): Omit<Check, 'id'> {
  if (!a.signoff_record) return missing('signoff_record', 'humano');
  const s = [...a.signoff_record.signoffs].reverse().find((x) => x.gate === gate);
  if (!s) return { kind: 'humano', ok: false, detail: `sem signoff para ${gate}` };
  if (NOT_HUMAN.test(s.reviewer.trim())) return { kind: 'humano', ok: false, detail: `revisor inválido: "${s.reviewer}"` };
  if (s.decision !== 'approved') return { kind: 'humano', ok: false, detail: `${s.reviewer} rejeitou em ${s.date}: ${s.notes}` };
  return { kind: 'humano', ok: true, detail: `aprovado por ${s.reviewer} em ${s.date}` };
}

/** Fração de afirmações factuais com trecho de origem verificável (critério ≥ 0,95). */
export function evidenceCoverage(a: Artifacts): number {
  const facts = a.claim_register?.claims.filter((c) => c.kind === 'fato') ?? [];
  if (facts.length === 0) return 0;
  return facts.filter((c) => c.source && c.source.end > c.source.start).length / facts.length;
}

export const EVIDENCE_COVERAGE_MIN = 0.95;

const PREDICATES: Record<GateId, Record<string, Predicate>> = {
  'G0-intake': {
    decision_question_is_specific: (a) => {
      if (!a.case_brief) return missing('case_brief');
      const q = a.case_brief.decision_question.trim();
      return auto(q.length >= 20 && q.endsWith('?'), q ? `pergunta: "${q}"` : 'pergunta vazia');
    },
    corpus_is_authorized: (a) => {
      if (!a.source_register) return missing('source_register');
      const bad = a.source_register.documents.filter((d) => !d.authorized).map((d) => d.id);
      const n = a.source_register.documents.length;
      return auto(n > 0 && bad.length === 0, n === 0 ? 'corpus vazio' : bad.length ? `não autorizados: ${bad.join(', ')}` : `${n} documentos autorizados`);
    },
    committee_owner_is_named: (a) => {
      if (!a.case_brief) return missing('case_brief');
      const o = a.case_brief.committee.owner.trim();
      return auto(o.length > 0 && !NOT_HUMAN.test(o), o ? `responsável: ${o}` : 'sem responsável');
    },
  },
  'G1-provenance': {
    every_document_has_checksum_version_date: (a) => {
      if (!a.provenance_manifest) return missing('provenance_manifest');
      const bad = a.provenance_manifest.documents
        .filter((d) => !/^[0-9a-f]{64}$/.test(d.sha256) || !d.version.trim() || !/^\d{4}-\d{2}-\d{2}/.test(d.date))
        .map((d) => d.id);
      return auto(a.provenance_manifest.complete && bad.length === 0, bad.length ? `incompletos: ${bad.join(', ')}` : a.provenance_manifest.complete ? 'manifesto completo' : 'manifesto marcado incompleto');
    },
    every_extracted_claim_has_source_span: (a) => {
      if (!a.claim_register) return missing('claim_register');
      const cov = evidenceCoverage(a);
      return auto(cov >= EVIDENCE_COVERAGE_MIN, `cobertura de fatos com trecho: ${(cov * 100).toFixed(0)}% (mín. ${EVIDENCE_COVERAGE_MIN * 100}%)`);
    },
    extraction_method_is_recorded: (a) => {
      if (!a.provenance_manifest || !a.claim_register) return missing(!a.provenance_manifest ? 'provenance_manifest' : 'claim_register');
      const docs = a.provenance_manifest.documents.filter((d) => !d.extraction_method.trim()).map((d) => d.id);
      const claims = a.claim_register.claims.filter((c) => !c.method.trim()).map((c) => c.id);
      const bad = [...docs, ...claims];
      return auto(bad.length === 0, bad.length ? `sem método: ${bad.join(', ')}` : 'método registrado em todos');
    },
  },
  'G2-ontology': {
    required_entity_types_are_present_or_marked_missing: (a) => {
      if (!a.ontology_instances) return missing('ontology_instances');
      const seen = new Set([...a.ontology_instances.entities.map((e) => e.type), ...a.ontology_instances.missing_types]);
      const gap = ENTITY_TYPES.filter((t) => !seen.has(t));
      return auto(gap.length === 0, gap.length ? `tipos sem instância nem marcação: ${gap.join(', ')}` : 'todos os tipos cobertos');
    },
    relation_candidates_have_evidence: (a) => {
      if (!a.ontology_instances || !a.claim_register) return missing(!a.ontology_instances ? 'ontology_instances' : 'claim_register');
      const claims = new Set(a.claim_register.claims.map((c) => c.id));
      const bad = a.ontology_instances.relations.filter((r) => r.evidence.length === 0 || r.evidence.some((e) => !claims.has(e))).map((r) => r.id);
      return auto(bad.length === 0, bad.length ? `sem evidência válida: ${bad.join(', ')}` : `${a.ontology_instances.relations.length} relações evidenciadas`);
    },
    unresolved_entities_are_visible: (a) => {
      if (!a.ontology_instances) return missing('ontology_instances');
      return auto(true, `${a.ontology_instances.unresolved.length} entidades não resolvidas listadas`);
    },
  },
  'G3-evidence': {
    facts_inferences_hypotheses_are_labeled: (a) => {
      if (!a.claim_register) return missing('claim_register');
      const kinds = new Set(a.claim_register.claims.map((c) => c.kind));
      return auto(a.claim_register.claims.length > 0, `tipos usados: ${[...kinds].join(', ') || 'nenhum'}`);
    },
    contradictions_are_logged: (a) => {
      if (!a.evidence_matrix) return missing('evidence_matrix');
      const flagged = a.evidence_matrix.rows.filter((r) => r.contradicts.length > 0).map((r) => r.claim_id);
      const logged = new Set(a.evidence_matrix.contradictions.flatMap((c) => c.claims));
      const bad = flagged.filter((id) => !logged.has(id));
      return auto(bad.length === 0, bad.length ? `contradição sem registro: ${bad.join(', ')}` : `${a.evidence_matrix.contradictions.length} contradições registradas`);
    },
    gaps_become_investigation_questions: (a) => {
      if (!a.evidence_matrix) return missing('evidence_matrix');
      const bad = a.evidence_matrix.gaps.filter((g) => !g.question.trim().endsWith('?')).map((g) => g.id);
      const ready = a.evidence_matrix.review_status === 'ready';
      return auto(ready && bad.length === 0, !ready ? 'matriz ainda em draft' : bad.length ? `lacuna sem pergunta: ${bad.join(', ')}` : `${a.evidence_matrix.gaps.length} lacunas viraram perguntas`);
    },
  },
  'G4-model': {
    boundary_is_explicit: (a) => {
      if (!a.stock_flow_spec) return missing('stock_flow_spec');
      const b = a.stock_flow_spec.boundary;
      return auto(b.inside.length > 0 && b.outside.length > 0, `dentro: ${b.inside.length} · fora: ${b.outside.length}`);
    },
    units_are_consistent: (a) => {
      if (!a.stock_flow_spec || !a.model_critique) return missing(!a.stock_flow_spec ? 'stock_flow_spec' : 'model_critique');
      const noUnit = a.stock_flow_spec.variables.filter((v) => !v.unit.trim()).map((v) => v.id);
      const failed = a.model_critique.dimensional_checks.filter((c) => !c.ok).map((c) => c.variable);
      const bad = [...noUnit, ...failed];
      const blockers = a.model_critique.blockers.length;
      return auto(bad.length === 0 && blockers === 0, bad.length ? `unidade ausente ou inconsistente: ${bad.join(', ')}` : blockers ? `${blockers} bloqueios na crítica` : 'unidades consistentes');
    },
    causal_links_have_rationale: (a) => {
      if (!a.stock_flow_spec) return missing('stock_flow_spec');
      const bad = a.stock_flow_spec.links.filter((l) => !l.rationale.trim() || l.evidence.length === 0).map((l) => `${l.from}→${l.to}`);
      return auto(bad.length === 0, bad.length ? `sem justificativa ou evidência: ${bad.join(', ')}` : `${a.stock_flow_spec.links.length} ligações justificadas`);
    },
    human_approval_is_recorded: (a) => humanSignoff(a, 'G4-model'),
  },
  'G5-simulation': {
    only_approved_model_and_parameters_are_used: (a) => {
      if (!a.scenario_runs || !a.signoff_record) return missing(!a.scenario_runs ? 'scenario_runs' : 'signoff_record');
      const ok4 = humanSignoff(a, 'G4-model').ok;
      const approved = [...a.signoff_record.signoffs].reverse().find((s) => s.gate === 'G4-model' && s.decision === 'approved');
      const sameVersion = approved?.subject_version === a.scenario_runs.model_version;
      return auto(ok4 && sameVersion && a.scenario_runs.parameters_approved, !ok4 ? 'modelo sem aprovação G4' : !sameVersion ? `versão simulada ${a.scenario_runs.model_version} ≠ aprovada ${approved?.subject_version ?? '—'}` : a.scenario_runs.parameters_approved ? 'modelo e parâmetros aprovados' : 'parâmetros não aprovados');
    },
    scenarios_are_labeled_conditional: (a) => {
      if (!a.scenario_runs) return missing('scenario_runs');
      const bad = a.scenario_runs.scenarios.filter((s) => !s.conditional || s.premissas.length === 0).map((s) => s.id);
      return auto(a.scenario_runs.scenarios.length > 0 && bad.length === 0, bad.length ? `sem rótulo condicional ou premissas: ${bad.join(', ')}` : `${a.scenario_runs.scenarios.length} cenários condicionais`);
    },
    sensitivity_and_failure_modes_are_reported: (a) => {
      if (!a.scenario_runs) return missing('scenario_runs');
      const { sensitivity, failure_modes } = a.scenario_runs;
      return auto(sensitivity.length > 0 && failure_modes.length > 0, `sensibilidade: ${sensitivity.length} · modos de falha: ${failure_modes.length}`);
    },
  },
  'G6-release': {
    audit_report_has_no_blocker: (a) => {
      if (!a.audit_report) return missing('audit_report');
      const b = a.audit_report.blockers;
      return auto(b.length === 0, b.length ? `bloqueios: ${b.map((x) => x.id).join(', ')}` : 'sem bloqueios');
    },
    report_has_source_traceability: (a) => {
      if (!a.committee_report || !a.claim_register) return missing(!a.committee_report ? 'committee_report' : 'claim_register');
      const claims = new Map(a.claim_register.claims.map((c) => [c.id, c]));
      const bad = a.committee_report.cited_claims.filter((id) => {
        const c = claims.get(id);
        return !c || (c.kind === 'fato' && !c.source);
      });
      return auto(a.committee_report.cited_claims.length > 0 && bad.length === 0, bad.length ? `citações sem origem: ${bad.join(', ')}` : `${a.committee_report.cited_claims.length} afirmações rastreáveis`);
    },
    limitations_are_visible: (a) => {
      if (!a.committee_report) return missing('committee_report');
      const n = a.committee_report.limitations.length;
      return auto(n > 0 && /limita/i.test(a.committee_report.body_md), n ? `${n} limitações listadas` : 'sem limitações');
    },
    human_signoff_exists: (a) => humanSignoff(a, 'G6-release'),
  },
};

export const GATE_IDS = Object.keys(PREDICATES) as GateId[];

/**
 * Handoffs (harness/contract.yaml → handoffs[].when): condição para o próximo agente começar.
 * Chave "from→to". O validador estrutural exige uma entrada por handoff do contrato.
 */
const HANDOFFS: Record<string, Predicate> = {
  'intake-steward→document-ingestor': (a) => {
    if (!a.case_brief) return missing('case_brief');
    const s = humanSignoff(a, 'G0-intake');
    const ok = s.ok && a.case_brief.scope_boundary.status === 'approved';
    return { kind: 'humano', ok, detail: !s.ok ? s.detail : ok ? 'escopo aprovado' : 'scope_boundary.status ≠ approved' };
  },
  'document-ingestor→ontology-mapper': (a) =>
    a.provenance_manifest ? auto(a.provenance_manifest.complete, `complete = ${a.provenance_manifest.complete}`) : missing('provenance_manifest'),
  'ontology-mapper→evidence-analyst': (a) => {
    if (!a.ontology_instances) return missing('ontology_instances');
    const e = a.ontology_instances.entities;
    const frac = e.length ? e.filter((x) => x.source_spans.length > 0).length / e.length : 0;
    return auto(frac >= EVIDENCE_COVERAGE_MIN, `entidades com trecho: ${(frac * 100).toFixed(0)}%`);
  },
  'evidence-analyst→systems-mapper': (a) =>
    a.evidence_matrix ? auto(a.evidence_matrix.review_status === 'ready', `review_status = ${a.evidence_matrix.review_status}`) : missing('evidence_matrix'),
  'systems-mapper→model-reviewer': (a) =>
    a.stock_flow_spec ? auto(a.stock_flow_spec.status === 'candidate', `status = ${a.stock_flow_spec.status}`) : missing('stock_flow_spec'),
  'model-reviewer→human-review-coordinator': (a) =>
    a.model_critique ? auto(a.model_critique.blockers.length === 0, `${a.model_critique.blockers.length} bloqueios`) : missing('model_critique'),
  'human-review-coordinator→scenario-simulator': (a) => humanSignoff(a, 'G4-model'),
  'human-review-coordinator→decision-briefing': (a) => humanSignoff(a, 'G4-model'),
  'governance-auditor→decision-briefing': (a) =>
    a.audit_report ? auto(a.audit_report.blockers.length === 0, `${a.audit_report.blockers.length} bloqueios de liberação`) : missing('audit_report'),
};

export const HANDOFF_IDS = Object.keys(HANDOFFS);

export function evaluateHandoffs(artifacts: Artifacts): Check[] {
  return Object.entries(HANDOFFS).map(([id, p]) => ({ id, ...p(artifacts) }));
}

/** Predicados implementados por gate (o teste confere contra o contrato). */
export function gatePredicates(gate: GateId): string[] {
  return Object.keys(PREDICATES[gate]);
}

export function evaluateGate(gate: GateId, artifacts: Artifacts): GateResult {
  const checks = Object.entries(PREDICATES[gate]).map(([id, p]) => ({ id, ...p(artifacts) }));
  return { gate, pass: checks.every((c) => c.ok), checks };
}
