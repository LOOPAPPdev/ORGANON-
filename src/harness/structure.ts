import { load } from 'js-yaml';
import { z } from 'zod';
import { ARTIFACT_SCHEMAS } from './artifacts.ts';
import { GATE_IDS, HANDOFF_IDS, gatePredicates, type GateId } from './gates.ts';

/**
 * Validação estrutural do harness: contrato × mapa de skills × workflow × agentes × skills × app.
 * Puro: recebe o texto dos arquivos e devolve a lista de erros (vazia = coerente).
 */

const contractSchema = z.object({
  inputs: z.object({ required: z.array(z.string()), optional: z.array(z.string()) }),
  agents: z.array(z.object({ id: z.string(), role: z.string(), produces: z.array(z.string()), tools: z.array(z.string()) })),
  artifacts: z.record(z.string(), z.object({ owner: z.string(), required: z.boolean() })),
  handoffs: z.array(z.object({ from: z.string(), to: z.string(), when: z.string() })),
  gates: z.array(z.object({ id: z.string(), phase: z.string(), pass_if: z.array(z.string()) })),
  prohibited: z.array(z.string()),
});

const skillsMapSchema = z.object({
  orchestrator: z.string(),
  app_orquestrador: z.string(),
  skills: z.record(z.string(), z.object({ origem: z.string(), licenca: z.string(), status: z.enum(['local', 'referencia']), uso: z.string() })),
  agents: z.record(z.string(), z.object({ skills: z.array(z.string()), app_agentes: z.array(z.string()), gate: z.string().nullable() })),
});

const workflowSchema = z.object({
  id: z.string(),
  passos: z.array(
    z.object({
      id: z.string(),
      agente: z.string(),
      entradas: z.array(z.string()),
      saidas: z.array(z.string()).min(1),
      gate: z.string().nullable(),
      humano: z.boolean(),
      opcional: z.boolean().optional(),
      se_falhar: z.string(),
    }),
  ),
});

export type Contract = z.infer<typeof contractSchema>;
export type SkillsMap = z.infer<typeof skillsMapSchema>;
export type HarnessWorkflow = z.infer<typeof workflowSchema>;

export interface HarnessSources {
  contract: string;
  skillsMap: string;
  workflow: string;
  /** Texto de src/workflow/polis.workflow.yaml (agentes do app). */
  appWorkflow: string;
  /** nome do arquivo sem .md → conteúdo, de .claude/agents/. */
  agentFiles: Record<string, string>;
  /** nome da pasta → conteúdo do SKILL.md, de .claude/skills/. */
  skillFiles: Record<string, string>;
}

const FRONT = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/;

export function frontmatter(md: string): { data: Record<string, unknown>; body: string } | null {
  const m = FRONT.exec(md.replace(/\r\n/g, '\n'));
  if (!m) return null;
  let data: unknown;
  try {
    data = load(m[1] ?? '');
  } catch {
    return null;
  }
  return data && typeof data === 'object' ? { data: data as Record<string, unknown>, body: m[2] ?? '' } : null;
}

function parse<T>(schema: z.ZodType<T>, text: string, label: string, errors: string[]): T | null {
  const r = schema.safeParse(load(text));
  if (r.success) return r.data;
  for (const i of r.error.issues) errors.push(`${label}: ${i.path.join('.') || '(raiz)'} — ${i.message}`);
  return null;
}

/** Artefatos do contrato que vivem dentro de outro JSON (não têm arquivo próprio). */
export const EMBEDDED: Record<string, string> = {
  gap_register: 'evidence_matrix.gaps',
  action_checklist: 'committee_report.action_checklist',
};

const AGENT_NAME = /^[a-z0-9][a-z0-9-]{1,48}[a-z0-9]$/;
const COLORS = new Set(['blue', 'cyan', 'green', 'yellow', 'magenta', 'red']);

export function validateHarness(src: HarnessSources): string[] {
  const errors: string[] = [];
  const contract = parse(contractSchema, src.contract, 'contract.yaml', errors);
  const map = parse(skillsMapSchema, src.skillsMap, 'skills-map.yaml', errors);
  const wf = parse(workflowSchema, src.workflow, 'workflow', errors);
  if (!contract || !map || !wf) return errors;

  const agentIds = new Set(contract.agents.map((a) => a.id));

  // 1. Agentes: contrato ⇄ .claude/agents ⇄ skills-map.
  for (const id of agentIds) {
    const md = src.agentFiles[id];
    if (!md) { errors.push(`agente ${id}: falta .claude/agents/${id}.md`); continue; }
    const fm = frontmatter(md);
    if (!fm) { errors.push(`agente ${id}: frontmatter inválido`); continue; }
    const { name, description, model, color, tools } = fm.data;
    if (name !== id) errors.push(`agente ${id}: name "${String(name)}" ≠ nome do arquivo`);
    if (!AGENT_NAME.test(id)) errors.push(`agente ${id}: nome fora do padrão (minúsculas, hífen, 3–50)`);
    if (typeof description !== 'string' || !description.startsWith('Use this agent when') || description.length > 5000) errors.push(`agente ${id}: description deve começar com "Use this agent when" (≤5000)`);
    if (model !== 'inherit') errors.push(`agente ${id}: model deve ser inherit`);
    if (typeof color !== 'string' || !COLORS.has(color)) errors.push(`agente ${id}: color inválida`);
    if (Array.isArray(tools) && tools.includes('Agent')) errors.push(`agente ${id}: subagente não pode despachar subagentes (tool Agent)`);
    if (!/## When to invoke/.test(fm.body)) errors.push(`agente ${id}: falta seção "## When to invoke"`);
    if (fm.body.length < 500 || fm.body.length > 10000) errors.push(`agente ${id}: prompt fora de 500–10000 caracteres (${fm.body.length})`);
    const mapped = map.agents[id];
    if (!mapped) { errors.push(`skills-map: falta agente ${id}`); continue; }
    for (const s of mapped.skills) if (!fm.body.includes(s)) errors.push(`agente ${id}: prompt não cita a skill ${s}`);
  }
  for (const id of Object.keys(src.agentFiles)) if (!agentIds.has(id)) errors.push(`.claude/agents/${id}.md não está no contrato`);
  for (const id of Object.keys(map.agents)) if (!agentIds.has(id)) errors.push(`skills-map: agente ${id} não está no contrato`);

  // 2. Skills: mapa ⇄ .claude/skills.
  for (const [id, s] of Object.entries(map.skills)) {
    const md = src.skillFiles[id];
    if (s.status === 'referencia') { if (md) errors.push(`skill ${id}: marcada como referência mas está vendorizada`); continue; }
    if (!md) { errors.push(`skill ${id}: falta .claude/skills/${id}/SKILL.md`); continue; }
    const fm = frontmatter(md);
    if (!fm || fm.data.name !== id) errors.push(`skill ${id}: frontmatter name ≠ pasta`);
    if (!fm || typeof fm.data.description !== 'string') errors.push(`skill ${id}: sem description`);
  }
  for (const id of Object.keys(src.skillFiles)) if (!map.skills[id]) errors.push(`.claude/skills/${id} não está no skills-map`);
  for (const [agent, a] of Object.entries(map.agents))
    for (const s of a.skills) if (map.skills[s]?.status !== 'local') errors.push(`skills-map: ${agent} usa skill não local: ${s}`);
  if (map.skills[map.orchestrator]?.status !== 'local') errors.push(`skills-map: orquestrador ${map.orchestrator} não é skill local`);

  // 3. Agentes do app cobertos por algum agente do harness.
  const app = load(src.appWorkflow) as { agentes?: Record<string, unknown> };
  const covered = new Set([map.app_orquestrador, ...Object.values(map.agents).flatMap((a) => a.app_agentes)]);
  for (const id of Object.keys(app.agentes ?? {})) if (!covered.has(id)) errors.push(`agente do app "${id}" sem agente do harness`);
  for (const id of covered) if (!(id in (app.agentes ?? {}))) errors.push(`skills-map cita agente do app inexistente: ${id}`);

  // 4. Gates: contrato ⇄ implementação.
  const contractGates = new Map(contract.gates.map((g) => [g.id, g]));
  for (const g of contract.gates) {
    if (!GATE_IDS.includes(g.id as GateId)) { errors.push(`gate ${g.id}: sem implementação em gates.ts`); continue; }
    const impl = new Set(gatePredicates(g.id as GateId));
    for (const p of g.pass_if) if (!impl.has(p)) errors.push(`gate ${g.id}: predicado sem checagem: ${p}`);
    for (const p of impl) if (!g.pass_if.includes(p)) errors.push(`gate ${g.id}: checagem fora do contrato: ${p}`);
  }

  // 5. Workflow: agentes, gates, artefatos, retorno, handoffs.
  const steps = new Map(wf.passos.map((p, i) => [p.id, i]));
  const known = new Set([...Object.keys(ARTIFACT_SCHEMAS), ...contract.inputs.required, ...contract.inputs.optional]);
  const produced = new Set<string>(contract.inputs.required);
  for (const p of wf.passos) {
    if (!agentIds.has(p.agente)) errors.push(`workflow ${p.id}: agente desconhecido ${p.agente}`);
    if (p.gate && !contractGates.has(p.gate)) errors.push(`workflow ${p.id}: gate desconhecido ${p.gate}`);
    if (p.gate && map.agents[p.agente]?.gate !== p.gate) errors.push(`workflow ${p.id}: gate ${p.gate} ≠ skills-map (${map.agents[p.agente]?.gate ?? 'null'})`);
    if (!steps.has(p.se_falhar) || (steps.get(p.se_falhar) ?? 0) > (steps.get(p.id) ?? 0)) errors.push(`workflow ${p.id}: se_falhar deve apontar para este passo ou um anterior`);
    if (p.humano && !p.gate) errors.push(`workflow ${p.id}: passo humano sem gate`);
    for (const e of p.entradas) {
      if (!known.has(e)) errors.push(`workflow ${p.id}: entrada desconhecida ${e}`);
      else if (!produced.has(e) && e !== 'signoff_record') errors.push(`workflow ${p.id}: entrada ${e} ainda não produzida`);
    }
    for (const s of p.saidas) { if (!(s in ARTIFACT_SCHEMAS)) errors.push(`workflow ${p.id}: saída sem schema ${s}`); produced.add(s); }
  }
  for (const id of agentIds)
    if (id !== 'human-review-coordinator' && !wf.passos.some((p) => p.agente === id)) errors.push(`workflow: agente ${id} sem passo`);
  for (const h of contract.handoffs) if (!HANDOFF_IDS.includes(`${h.from}→${h.to}`)) errors.push(`handoff ${h.from}→${h.to}: sem implementação em gates.ts`);
  const firstStep = (agent: string) => wf.passos.findIndex((p) => p.agente === agent);
  for (const h of contract.handoffs) {
    if (h.from === 'human-review-coordinator' || h.to === 'human-review-coordinator') continue;
    if (firstStep(h.from) < 0 || firstStep(h.to) < 0 || firstStep(h.from) > firstStep(h.to)) errors.push(`handoff ${h.from}→${h.to}: ordem invertida no workflow`);
  }
  for (const [name, a] of Object.entries(contract.artifacts))
    if (a.required && !(name in ARTIFACT_SCHEMAS) && !(name in EMBEDDED)) errors.push(`artefato obrigatório ${name} sem schema`);

  return errors;
}
