import { z } from "zod";
import { deliverableTypeName, sourceSchema, type NewDeliverable } from "../../domain/deliverables";
import { compileProcess, designSchema, missingFor, processPackageSchema, SIDES } from "../../domain/process";
import { compilePackage, missingForPackage, packageSchema, STUDY_ID, studySchema, type Study } from "../../domain/sts5";
import type { ActivityRecord } from "../governance-service";

/**
 * Agents, skills, tools and workflows that really run (ADR-0011). Nothing simulated enters here: the 12 agents
 * declared in `polis.workflow.yaml` are a demonstration and join this catalog only when they get a skill that runs.
 */

/** Diagnostic as the packages read it. */
export const diagnosticSnapshot = z.object({ id: z.string(), name: z.string(), organization: z.string(), perMonth: z.number().nullable(), design: designSchema });

/** Operations a skill may ask for. The runtime records each call as `tool.requested` before running it. */
export interface Tools {
  "governance.read": () => Promise<ActivityRecord[]>;
  /** The STS5 study of the run's own project. `null` when there is none. */
  "study.read": () => Promise<Study | null>;
  /** One diagnostic of the run's own project: its process design and what the package needs to say about it. */
  "diagnostic.read": (id: string) => Promise<z.output<typeof diagnosticSnapshot> | null>;
  /** Refused by the server unless a person approved the run (the approval is read from the database). */
  "deliverable.publish": (input: NewDeliverable) => Promise<{ id: string; version: number }>;
}
export type ToolId = keyof Tools;

export interface SkillContext {
  tools: Pick<Tools, ToolId>;
  /** Records a progress message (`message.delta`). */
  say: (text: string) => Promise<void>;
  signal: AbortSignal;
}

/** A skill that cannot work with what it read. The code is recorded in the run and explained on the screen. */
export class SkillRefusal extends Error {
  constructor(readonly code: "study_incomplete" | "process_incomplete") {
    super(code);
  }
}

/** Contract of a skill: validated input and output, declared tools. The runtime does not know who computes it. */
export interface SkillDef {
  id: string;
  version: number;
  title: string;
  tools: readonly ToolId[];
  input: z.ZodType;
  output: z.ZodType;
  run: (input: never, ctx: SkillContext) => Promise<unknown>;
}

const defineSkill = <I extends z.ZodType, O extends z.ZodType>(s: Omit<SkillDef, "input" | "output" | "run"> & { input: I; output: O; run: (input: z.output<I>, ctx: SkillContext) => Promise<z.input<O>> }): SkillDef => s as unknown as SkillDef;

export interface AgentDef {
  id: string;
  name: string;
  /** `rules`: fixed code, no AI model. */
  kind: "rules" | "ai";
  skills: readonly string[];
  /** Explicit grants: a skill that needs a tool outside this list cannot be used by the agent. */
  tools: readonly ToolId[];
}

export interface RunState {
  /** Index of the next step to run. */
  next: number;
  outputs: Record<string, unknown>;
}

export type StepDef =
  | { id: string; title: string; kind: "skill"; agent: string; skill: string; input: (s: RunState, runInput: Record<string, unknown>) => unknown }
  | { id: string; title: string; kind: "approval"; summary: (s: RunState) => string; preview: string };

export interface WorkflowDef {
  id: string;
  version: number;
  title: string;
  description: string;
  input: z.ZodType<Record<string, unknown>>;
  /** Section of the project where the person chooses the input. Without it, the workflow starts with no input. */
  startsIn?: string;
  steps: readonly StepDef[];
}

export interface Registry {
  agents: readonly AgentDef[];
  skills: readonly SkillDef[];
  workflows: readonly WorkflowDef[];
}

/** Fails at boot when a step uses an unknown agent or skill, or a tool the agent was not granted. */
export function defineRegistry(r: Registry): Registry {
  for (const w of r.workflows) {
    if (new Set(w.steps.map((s) => s.id)).size !== w.steps.length) throw new Error(`${w.id}: etapa repetida`);
    for (const s of w.steps) {
      if (s.kind === "approval") continue;
      const agent = r.agents.find((a) => a.id === s.agent);
      const skill = r.skills.find((k) => k.id === s.skill);
      if (!agent || !skill) throw new Error(`${w.id}/${s.id}: agente ou skill desconhecido`);
      if (!agent.skills.includes(skill.id)) throw new Error(`${w.id}/${s.id}: ${agent.id} não declara ${skill.id}`);
      const missing = skill.tools.filter((t) => !agent.tools.includes(t));
      if (missing.length) throw new Error(`${w.id}/${s.id}: ${agent.id} sem permissão para ${missing.join(", ")}`);
    }
  }
  return r;
}

// ---------- First real workflow: roadmap (E5) from the project's governance data. Fixed rules, no AI. ----------

const activity = z.object({
  id: z.string(),
  phase: z.string(),
  title: z.string(),
  owner: z.string(),
  status: z.string(),
  due: z.string().nullable(),
  dependsOn: z.string().nullable(),
  deliverable: z.string(),
  evidence: z.number().int().nonnegative(),
});
const snapshot = z.object({ activities: z.array(activity).min(1, "projeto sem atividades") });

export const roadmapSchema = z.object({
  title: z.string(),
  phases: z.array(z.object({ name: z.string(), items: z.array(activity) })).min(1),
  /** Facts missing in the source. Shown as gaps, never filled in. */
  gaps: z.object({ withoutDue: z.array(z.string()), withoutOwner: z.array(z.string()) }),
});
export type Roadmap = z.infer<typeof roadmapSchema>;
const publication = z.object({ id: z.string(), version: z.number().int().positive() });

const readGovernance = defineSkill({
  id: "governance.snapshot",
  version: 1,
  title: "Ler as atividades do projeto",
  tools: ["governance.read"],
  input: z.object({}),
  output: snapshot,
  run: async (_input, { tools, say }) => {
    const rows = await tools["governance.read"]();
    await say(`${rows.length} atividades lidas`);
    return {
      activities: rows.map((a) => ({ id: a.id, phase: a.phase, title: a.title, owner: a.owner ?? "", status: a.status, due: a.due, dependsOn: a.dependencyId, deliverable: a.deliverable, evidence: a.evidenceCount })),
    };
  },
});

const compileRoadmap = defineSkill({
  id: "roadmap.compile",
  version: 1,
  title: "Montar o roadmap por fase",
  tools: [],
  input: snapshot.extend({ title: z.string() }),
  output: roadmapSchema,
  run: async ({ activities, title }, { say }) => {
    const names = [...new Set(activities.map((a) => a.phase))];
    const phases = names.map((name) => ({ name, items: activities.filter((a) => a.phase === name) }));
    const withoutDue = activities.filter((a) => !a.due).map((a) => a.id);
    const withoutOwner = activities.filter((a) => !a.owner.trim()).map((a) => a.id);
    await say(`${phases.length} fases; ${withoutDue.length} atividades sem prazo`);
    return { title, phases, gaps: { withoutDue, withoutOwner } };
  },
});

const publishRoadmap = defineSkill({
  id: "roadmap.publish",
  version: 1,
  title: "Gravar a versão aprovada",
  tools: ["deliverable.publish"],
  input: roadmapSchema,
  output: publication,
  run: (roadmap, { tools }) =>
    tools["deliverable.publish"]({
      id: "roadmap",
      type: "E5",
      title: roadmap.title,
      content: roadmap,
      sources: roadmap.phases.flatMap((p) => p.items.map((i) => ({ kind: "activity" as const, ref: i.id }))) satisfies z.input<typeof sourceSchema>[],
    }),
});

// ---------- STS5 Package (E8): system map, causal diagram and 12 leverage points. Fixed rules, no AI. ----------

const readStudy = defineSkill({
  id: "study.snapshot",
  version: 1,
  title: "Ler o estudo sistêmico do projeto",
  tools: ["study.read"],
  input: z.object({}),
  output: z.object({ study: studySchema }),
  run: async (_input, { tools, say }) => {
    const study = await tools["study.read"]();
    if (!study) throw new SkillRefusal("study_incomplete");
    await say(`Estudo na revisão ${study.revision}`);
    return { study };
  },
});

const compileStudy = defineSkill({
  id: "sts5.compile",
  version: 1,
  title: "Montar o pacote STS5",
  tools: [],
  input: z.object({ study: studySchema }),
  output: packageSchema,
  run: async ({ study }, { say }) => {
    if (missingForPackage(study).length) throw new SkillRefusal("study_incomplete");
    const pack = compilePackage(study);
    await say(`${pack.loops.length} laços; ${pack.gaps.length} lacunas`);
    return pack;
  },
});

const publishStudy = defineSkill({
  id: "sts5.publish",
  version: 1,
  title: "Gravar a versão aprovada",
  tools: ["deliverable.publish"],
  input: packageSchema,
  output: publication,
  run: (pack, { tools }) => tools["deliverable.publish"]({ id: "sts5-package", type: "E8", title: pack.title, content: pack, sources: [{ kind: "model", ref: `${STUDY_ID}@${pack.study.revision}` }] }),
});

// ---------- AS-IS (E3) and TO-BE (E4). Fixed rules, no AI. ----------

const processInput = z.object({ side: z.enum(SIDES), diagnostic: diagnosticSnapshot });
const readDiagnostic = defineSkill({
  id: "process.snapshot",
  version: 1,
  title: "Ler o processo do diagnóstico",
  tools: ["diagnostic.read"],
  input: z.object({ modelId: z.string() }),
  output: diagnosticSnapshot,
  run: async ({ modelId }, { tools, say }) => {
    const d = await tools["diagnostic.read"](modelId);
    if (!d) throw new SkillRefusal("process_incomplete");
    await say(`${d.id} na revisão ${d.design.revision}`);
    return d;
  },
});

const compileSide = defineSkill({
  id: "process.compile",
  version: 1,
  title: "Montar o documento do processo",
  tools: [],
  input: processInput,
  output: processPackageSchema,
  run: async ({ side, diagnostic: { design, ...about } }, { say }) => {
    if (missingFor(design, side).length) throw new SkillRefusal("process_incomplete");
    const pack = compileProcess(design, side, about);
    await say(`${(pack.target ?? design.steps).length} etapas; ${pack.gaps.length} lacunas`);
    return pack;
  },
});

const publishSide = defineSkill({
  id: "process.publish",
  version: 1,
  title: "Gravar a versão aprovada",
  tools: ["deliverable.publish"],
  input: processPackageSchema,
  output: publication,
  run: (pack, { tools }) =>
    tools["deliverable.publish"]({ id: `${pack.side}-${pack.diagnostic.id.toLowerCase()}`, type: pack.side === "to-be" ? "E4" : "E3", title: pack.title, content: pack, sources: [{ kind: "model", ref: `${pack.diagnostic.id}@${pack.diagnostic.revision}` }] }),
});

/** Same steps for both sides; only the deliverable changes. */
const processWorkflow = (side: (typeof SIDES)[number], title: string, description: string): WorkflowDef => ({
  id: `${side}-package`,
  version: 1,
  title,
  description,
  startsIn: "diagnostico",
  input: z.object({ modelId: z.string().regex(/^DIAG-\d{2}$/) }).strict(),
  steps: [
    { id: "ler", title: "Ler o processo", kind: "skill", agent: "process-analyst", skill: "process.snapshot", input: (_s, i) => ({ modelId: i.modelId }) },
    { id: "montar", title: "Montar o documento", kind: "skill", agent: "process-analyst", skill: "process.compile", input: (s) => ({ side, diagnostic: s.outputs.ler }) },
    {
      id: "revisar",
      title: "Aprovar o documento",
      kind: "approval",
      preview: "montar",
      summary: (s) => {
        const p = processPackageSchema.parse(s.outputs.montar);
        return side === "to-be"
          ? `Gravar o TO-BE. Etapas: ${p.before.steps} hoje, ${p.after!.steps} depois. Mudanças: ${p.design.changes.length}. Lacunas: ${p.gaps.length}.`
          : `Gravar o AS-IS. Etapas: ${p.before.steps}. Sistemas: ${p.design.systems.length}. Problemas: ${p.design.problems.length}. Lacunas: ${p.gaps.length}.`;
      },
    },
    { id: "gravar", title: "Gravar a versão", kind: "skill", agent: "process-analyst", skill: "process.publish", input: (s) => s.outputs.montar },
  ],
});

export const REGISTRY = defineRegistry({
  agents: [
    {
      id: "roadmap-builder",
      name: "Montador de roadmap",
      kind: "rules",
      skills: ["governance.snapshot", "roadmap.compile", "roadmap.publish"],
      tools: ["governance.read", "deliverable.publish"],
    },
    {
      id: "sts5-packager",
      name: "Montador do pacote STS5",
      kind: "rules",
      skills: ["study.snapshot", "sts5.compile", "sts5.publish"],
      tools: ["study.read", "deliverable.publish"],
    },
    {
      id: "process-analyst",
      name: "Analista de processos",
      kind: "rules",
      skills: ["process.snapshot", "process.compile", "process.publish"],
      tools: ["diagnostic.read", "deliverable.publish"],
    },
  ],
  skills: [readDiagnostic, compileSide, publishSide, readGovernance, compileRoadmap, publishRoadmap, readStudy, compileStudy, publishStudy],
  workflows: [
    {
      id: "roadmap-from-governance",
      version: 1,
      title: `E5 · ${deliverableTypeName("E5")}`,
      description: "Lê as atividades do projeto, monta o roadmap por fase, espera a sua aprovação e grava a versão.",
      input: z.object({ title: z.string().trim().min(2).max(120).default("Roadmap do projeto") }).strict(),
      steps: [
        { id: "ler", title: "Ler as atividades", kind: "skill", agent: "roadmap-builder", skill: "governance.snapshot", input: () => ({}) },
        { id: "montar", title: "Montar o roadmap", kind: "skill", agent: "roadmap-builder", skill: "roadmap.compile", input: (s, i) => ({ ...(s.outputs.ler as object), title: i.title }) },
        {
          id: "revisar",
          title: "Aprovar o roadmap",
          kind: "approval",
          preview: "montar",
          summary: (s) => {
            const r = roadmapSchema.parse(s.outputs.montar);
            return `Gravar o roadmap com ${r.phases.length} fases e ${r.phases.reduce((n, p) => n + p.items.length, 0)} atividades (${r.gaps.withoutDue.length} sem prazo).`;
          },
        },
        { id: "gravar", title: "Gravar a versão", kind: "skill", agent: "roadmap-builder", skill: "roadmap.publish", input: (s) => s.outputs.montar },
      ],
    },
    {
      id: "sts5-package",
      version: 1,
      title: "E8 · Pacote STS5",
      description: "Lê o estudo sistêmico, monta mapa, laços e 12 alavancas, espera a sua aprovação e grava a versão.",
      input: z.object({}).strict(),
      steps: [
        { id: "ler", title: "Ler o estudo", kind: "skill", agent: "sts5-packager", skill: "study.snapshot", input: () => ({}) },
        { id: "montar", title: "Montar o pacote", kind: "skill", agent: "sts5-packager", skill: "sts5.compile", input: (s) => s.outputs.ler },
        {
          id: "revisar",
          title: "Aprovar o pacote",
          kind: "approval",
          preview: "montar",
          summary: (s) => {
            const p = packageSchema.parse(s.outputs.montar);
            return `Gravar o pacote STS5. Atores: ${p.content.actors.length}. Laços: ${p.loops.length}. Intervenções: ${p.content.interventions.length}. Lacunas: ${p.gaps.length}.`;
          },
        },
        { id: "gravar", title: "Gravar a versão", kind: "skill", agent: "sts5-packager", skill: "sts5.publish", input: (s) => s.outputs.montar },
      ],
    },
    processWorkflow("as-is", "E3 · AS-IS e infraestrutura", "Lê o processo de hoje, monta o documento, espera a sua aprovação e grava a versão."),
    processWorkflow("to-be", "E4 · TO-BE", "Aplica as mudanças ao AS-IS, compara os dois lados, espera a sua aprovação e grava a versão."),
  ],
});
