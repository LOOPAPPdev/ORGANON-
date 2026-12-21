import { z } from 'zod';

/**
 * Contratos dos artefatos do harness (harness/contract.yaml → artifacts).
 * Cada subagente escreve um JSON em harness/runs/<caso>/<artefato>.json que MUST validar aqui.
 */

const id = z.string().min(1);
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}/, 'data ISO (AAAA-MM-DD)');

/** Trecho de origem: documento + posição de caracteres + citação literal. */
export const sourceSpan = z.object({
  document_id: id,
  start: z.number().int().nonnegative(),
  end: z.number().int().positive(),
  quote: z.string().min(1),
});
export type SourceSpan = z.infer<typeof sourceSpan>;

export const claimKind = z.enum(['fato', 'inferencia', 'hipotese']);

export const caseBrief = z.object({
  case_id: id,
  matter: z.object({ id, titulo: z.string().min(1) }),
  decision_question: z.string(),
  committee: z.object({ nome: z.string().min(1), owner: z.string() }),
  scope_boundary: z.object({
    status: z.enum(['draft', 'approved']),
    incluido: z.array(z.string()),
    excluido: z.array(z.string()),
  }),
});

export const sourceRegister = z.object({
  documents: z.array(z.object({ id, titulo: z.string().min(1), origem: z.string().min(1), authorized: z.boolean() })),
});

export const provenanceManifest = z.object({
  complete: z.boolean(),
  documents: z.array(
    z.object({
      id,
      path: z.string().min(1),
      sha256: z.string(),
      version: z.string(),
      date: z.string(),
      extraction_method: z.string(),
    }),
  ),
});

export const claimRegister = z.object({
  claims: z.array(
    z.object({
      id,
      text: z.string().min(1),
      kind: claimKind,
      method: z.string(),
      source: sourceSpan.nullable(),
    }),
  ),
});

/** Tipos da ontologia institucional (harness/ontology-source.md §2). */
export const ENTITY_TYPES = [
  'Documento', 'Materia', 'Ator', 'Territorio', 'Problema', 'Indicador',
  'Evento', 'Intervencao', 'Evidencia', 'Argumento', 'Resultado',
] as const;

export const ontologyInstances = z.object({
  entities: z.array(z.object({ id, type: z.enum(ENTITY_TYPES), label: z.string().min(1), source_spans: z.array(sourceSpan) })),
  relations: z.array(z.object({ id, from: id, to: id, type: z.string().min(1), evidence: z.array(id) })),
  unresolved: z.array(z.object({ label: z.string().min(1), motivo: z.string().min(1) })),
  missing_types: z.array(z.enum(ENTITY_TYPES)),
});

export const evidenceMatrix = z.object({
  review_status: z.enum(['draft', 'ready']),
  rows: z.array(z.object({ claim_id: id, supports: z.array(id), contradicts: z.array(id) })),
  contradictions: z.array(z.object({ id, claims: z.array(id).min(2), nota: z.string() })),
  gaps: z.array(z.object({ id, question: z.string() })),
});

export const stockFlowSpec = z.object({
  status: z.enum(['candidate', 'approved']),
  version: z.string().min(1),
  boundary: z.object({ inside: z.array(z.string()), outside: z.array(z.string()) }),
  variables: z.array(z.object({ id, kind: z.enum(['estoque', 'fluxo', 'auxiliar', 'parametro']), unit: z.string() })),
  links: z.array(
    z.object({ from: id, to: id, polarity: z.enum(['+', '-']), rationale: z.string(), evidence: z.array(id) }),
  ),
});

export const leverageRegister = z.object({
  goal: z.string().min(1),
  items: z.array(z.object({ element: id, meadows_level: z.number().int().min(1).max(12), wrong_direction_risk: z.boolean(), nota: z.string() })),
});

export const constraintRegister = z.object({
  constraints: z.array(z.object({ id, tipo: z.enum(['recurso', 'politica']), descricao: z.string().min(1), evidence: z.array(id) })),
});

export const modelCritique = z.object({
  blockers: z.array(z.object({ id, descricao: z.string().min(1) })),
  dimensional_checks: z.array(z.object({ variable: id, ok: z.boolean(), nota: z.string() })),
  assumptions: z.array(z.string()),
});

export const signoffRecord = z.object({
  signoffs: z.array(
    z.object({
      gate: z.string().min(1),
      reviewer: z.string(),
      date: isoDate,
      decision: z.enum(['approved', 'rejected']),
      subject_version: z.string().optional(),
      notes: z.string(),
    }),
  ),
});

export const scenarioRuns = z.object({
  model_version: z.string().min(1),
  parameters_approved: z.boolean(),
  scenarios: z.array(z.object({ id, label: z.string().min(1), conditional: z.boolean(), premissas: z.array(z.string()) })),
  sensitivity: z.array(z.object({ parameter: id, effect: z.string() })),
  failure_modes: z.array(z.string()),
});

export const auditReport = z.object({
  blockers: z.array(z.object({ id, descricao: z.string().min(1) })),
  limitations: z.array(z.string()),
  checklist: z.array(z.object({ item: z.string().min(1), ok: z.boolean() })),
});

export const committeeReport = z.object({
  titulo: z.string().min(1),
  cited_claims: z.array(id),
  limitations: z.array(z.string()),
  decision_questions: z.array(z.string()),
  action_checklist: z.array(z.object({ acao: z.string().min(1), responsavel: z.string().min(1) })),
  body_md: z.string().min(1),
});

/** Nome do artefato (= nome do arquivo sem .json) → schema. */
export const ARTIFACT_SCHEMAS = {
  case_brief: caseBrief,
  source_register: sourceRegister,
  provenance_manifest: provenanceManifest,
  claim_register: claimRegister,
  ontology_instances: ontologyInstances,
  evidence_matrix: evidenceMatrix,
  stock_flow_spec: stockFlowSpec,
  leverage_register: leverageRegister,
  constraint_register: constraintRegister,
  model_critique: modelCritique,
  signoff_record: signoffRecord,
  scenario_runs: scenarioRuns,
  audit_report: auditReport,
  committee_report: committeeReport,
} as const;

export type ArtifactName = keyof typeof ARTIFACT_SCHEMAS;
export type Artifacts = { [K in ArtifactName]?: z.infer<(typeof ARTIFACT_SCHEMAS)[K]> };
