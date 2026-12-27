import { describe, expect, it } from "vitest";
import { project } from "../../src/domain/diagram";
import { buildProcess, emptySession, fromDiagnostic, processOf, diagnosticSessionSchema, type Process } from "../../src/domain/models";
import { applyDesign, compileProcess, DesignError, designSchema, edgesOf, END, flowIssues, fromProcess, gapsFor, metricsOf, missingFor, newDesign, processPackageSchema, targetSteps, toBpmn, type Design, type DesignCommand } from "../../src/domain/process";
import { buildDesign, DESIGN } from "../fixtures/design";

const run = (d: Design, c: DesignCommand, seed: () => Design = newDesign) => applyDesign(d, c, seed);
const code = (f: () => unknown) => {
  try {
    f();
  } catch (e) {
    if (e instanceof DesignError) return e.code;
    throw e;
  }
  return "ok";
};
const change = (item: object): DesignCommand => ({ op: "add", list: "changes", item: { effect: "efeito", assumption: "premissa", criterion: "medir", ...item } });
const paths = (d: Design) => edgesOf(targetSteps(d)).map((e) => `${e.from}>${e.to}${e.label ? `:${e.label}` : ""}`);
const asIs = () => buildDesign(DESIGN.slice(0, 5));

describe("AS-IS", () => {
  it("steps connect in list order; a decision has a yes and a no", () => {
    expect(edgesOf(asIs().steps).map((e) => `${e.from}>${e.to}${e.label ? `:${e.label}` : ""}`)).toEqual(["P1>P2", "P2>P3", "P3>P4:Sim", "P3>P2:Não", "P4>P5", `P5>${END}`]);
    expect(flowIssues(asIs().steps)).toEqual([]);
  });

  it("counts only what was informed: a missing time never becomes zero", () => {
    expect(metricsOf(asIs().steps, 100)).toEqual({ steps: 5, auto: 0, handoffs: 3, peopleMinutes: 80, withoutTime: 0, monthlyHours: 80 * 100 / 60 });
    const d = run(asIs(), { op: "add", list: "steps", item: { name: "Arquivar", actor: "Vendas", basis: "hipotese" } });
    expect(metricsOf(d.steps, 100)).toMatchObject({ peopleMinutes: null, withoutTime: 1, monthlyHours: null });
    expect(metricsOf(asIs().steps, null).monthlyHours).toBeNull();
    expect(metricsOf([], 10).peopleMinutes).toBeNull();
  });

  it("finds a step nobody reaches, a loop without exit and a decision that decides nothing", () => {
    const set = (id: string, over: object) => { const d = asIs(); const s = d.steps.find((x) => x.id === id)!; return run(d, { op: "edit", list: "steps", id, rev: s.rev, item: { ...s, ...over } }).steps; };
    expect(flowIssues(set("P1", { next: "P3" }))).toEqual([]);
    expect(flowIssues(set("P1", { next: "P5" })).join(" ")).toMatch(/Nada leva até P2.*P3.*P4/);
    expect(flowIssues(set("P5", { next: "P1" })).join(" ")).toContain("P5 · Entregar nunca chega ao fim");
    expect(flowIssues(set("P3", { no: "P4" })).join(" ")).toContain("o sim e o não vão para o mesmo lugar");
    expect(flowIssues([])).toHaveLength(1);
  });

  it("refuses bad input with a sentence in Portuguese and keeps the document untouched", () => {
    const d = asIs();
    const say = (c: DesignCommand) => { try { run(d, c); } catch (e) { return (e as DesignError).message; } };
    expect(say({ op: "add", list: "steps", item: { name: "X", actor: "Ana", basis: "hipotese" } })).toBe("Dê um nome à etapa.");
    expect(say({ op: "add", list: "steps", item: { name: "Pagar", actor: "Ana", basis: "fato" } })).toBe("Um fato precisa de fonte.");
    expect(say({ op: "add", list: "steps", item: { name: "Certo?", kind: "decisao", actor: "Ana", basis: "hipotese" } })).toBe("Diga para onde vai o não.");
    expect(say({ op: "add", list: "steps", item: { name: "Pagar", actor: "Ana", next: "P99", basis: "hipotese" } })).toContain("não existe");
    expect(say(change({ kind: "automatizar", step: "P2" }))).toBe("Informe o tempo depois da automação.");
    expect(say(change({ kind: "alterar", step: "P2" }))).toBe("Diga o que muda na etapa.");
    expect(d).toEqual(asIs());
  });

  it("protects references, versions and ids", () => {
    const d = buildDesign();
    expect(code(() => run(d, { op: "remove", list: "steps", id: "P2" }))).toBe("in_use");
    expect(code(() => run(d, { op: "remove", list: "steps", id: "P99" }))).toBe("not_found");
    const p5 = d.steps.at(-1)!;
    const edited = run(d, { op: "edit", list: "steps", id: "P5", rev: p5.rev, item: { ...p5, name: "Entregar no local" } });
    expect(edited.steps.at(-1)).toMatchObject({ id: "P5", name: "Entregar no local", rev: d.revision + 1 });
    expect(code(() => run(edited, { op: "edit", list: "steps", id: "P5", rev: p5.rev, item: p5 }))).toBe("stale");
    const again = run(run(d, { op: "remove", list: "changes", id: "M11" }), DESIGN.at(-1)!);
    expect(again.changes.at(-1)!.id).toBe("M12");
    expect(code(() => run(d, change({ kind: "remover", step: "P2" })))).toBe("invalid_design");
    expect(designSchema.safeParse(d).success).toBe(true);
    expect(designSchema.safeParse({ ...d, seq: 3 }).success).toBe(false);
    expect(designSchema.safeParse({ ...d, steps: d.steps.filter((s) => s.id !== "P2") }).success).toBe(false);
  });

  it("moves a step; the edges of the list change nothing", () => {
    const d = asIs();
    expect(run(d, { op: "move", id: "P5", to: "up" }).steps.map((s) => s.id)).toEqual(["P1", "P2", "P3", "P5", "P4"]);
    expect(run(d, { op: "move", id: "P1", to: "up" })).toBe(d);
  });
});

describe("TO-BE", () => {
  it("applies every change and keeps the flow connected", () => {
    const d = buildDesign();
    expect(paths(d)).toEqual(["P1>P2", "P2>P3", "P3>P5:Sim", "P3>P2:Não", "P5>M11", `M11>${END}`]);
    const t = targetSteps(d);
    expect(t.find((s) => s.id === "P2")).toMatchObject({ auto: true, minutes: 1, system: "T6", actor: "Vendas", basis: "projecao" });
    expect(t.find((s) => s.id === "P1")).toMatchObject({ basis: "fato", minutes: 10 });
    expect(metricsOf(t, 100)).toMatchObject({ steps: 5, auto: 1, handoffs: 2, peopleMinutes: 47 });
    expect(flowIssues(t)).toEqual([]);
  });

  it("removing the target of a jump lands on the next living step; removing everything after it ends the flow", () => {
    const d = asIs();
    expect(paths(run(d, change({ kind: "remover", step: "P2" })))).toEqual(["P1>P3", "P3>P4:Sim", "P3>P3:Não", "P4>P5", `P5>${END}`]);
    expect(paths(run(run(d, change({ kind: "remover", step: "P4" })), change({ kind: "remover", step: "P5" })))).toContain(`P3>${END}:Sim`);
  });

  it("adds at the start, and several after the same step in the order written", () => {
    let d = asIs();
    for (const [name, step] of [["Antes", null], ["Um", "P1"], ["Dois", "P1"]] as const) d = run(d, change({ kind: "incluir", step, name, actor: "Ana" }));
    expect(targetSteps(d).map((s) => s.name).slice(0, 5)).toEqual(["Antes", "Receber pedido", "Um", "Dois", "Digitar pedido"]);
    expect(flowIssues(targetSteps(d))).toEqual([]);
  });

  it("a step added after a jump inherits the jump", () => {
    let d = asIs();
    const p1 = d.steps[0]!;
    d = run(d, { op: "edit", list: "steps", id: "P1", rev: p1.rev, item: { ...p1, next: "P3" } });
    d = run(d, change({ kind: "incluir", step: "P1", name: "Nova", actor: "Ana" }));
    expect(paths(d).slice(0, 2)).toEqual(["P1>M6", "M6>P3"]);
  });

  it("random changes never create a dangling connection", () => {
    let seed = 7;
    const next = (n: number) => (seed = (seed * 1103515245 + 12345) % 2147483648) % n;
    for (let t = 0; t < 300; t++) {
      let d = buildDesign([]);
      for (let i = 0; i < 6; i++) d = run(d, { op: "add", list: "steps", item: { name: `Etapa ${i}`, actor: "Ana", kind: i > 1 && next(3) === 0 ? "decisao" : "tarefa", no: "P1", basis: "hipotese" } });
      for (let i = 0; i < 5; i++) {
        const step = `P${next(6) + 1}`;
        const c = [change({ kind: "remover", step }), change({ kind: "incluir", step, name: "Nova", actor: "Bia" }), change({ kind: "alterar", step, minutes: 3 })][next(3)]!;
        if (code(() => run(d, c)) === "ok") d = run(d, c);
      }
      const steps = targetSteps(d);
      const ids = new Set([...steps.map((s) => s.id), END]);
      expect(edgesOf(steps).every((e) => ids.has(e.to))).toBe(true);
    }
  });
});

describe("from what the diagnostic already knows", () => {
  const session = () => {
    const s = emptySession("Exemplo", "s1", "2026-12-27");
    const a = (value: string | number) => ({ value, origin: "consultant", verification: "needs_review" });
    s.questionnaire.answers = { ...s.questionnaire.answers, activities: a("1. Receber pedido - Vendas\n2. Entregar - Operação"), bottlenecks: a("Atraso no fim do mês"), systems: a("Planilha; ERP\nplanilha"), frequency_month: a(100) };
    return s;
  };

  it("brings steps, problems and systems once, without inventing time or system of a step", () => {
    const s = session();
    const seed = () => fromProcess(buildProcess(s), ["Planilha", "ERP", "planilha"], "Respostas de DIAG-01").design;
    const before = run(newDesign(), { op: "add", list: "systems", item: { name: "ERP", link: "api", basis: "hipotese" } });
    const d = run(before, { op: "bring" }, seed);
    expect(d.steps).toMatchObject([{ id: "P2", name: "Receber pedido", actor: "Vendas", minutes: null, system: null, basis: "hipotese" }, { id: "P3", actor: "Operação" }]);
    expect(d.systems.map((x) => x.name)).toEqual(["ERP", "planilha"]);
    expect(d.problems.map((x) => x.text)).toEqual(["Atraso no fim do mês"]);
    expect(designSchema.safeParse(d).success).toBe(true);
    expect(code(() => run(d, { op: "bring" }, seed))).toBe("not_empty");
    expect(code(() => run(newDesign(), { op: "bring" }))).toBe("not_found");
  });

  it("an imported diagram keeps its decision; what does not fit is counted, not hidden", () => {
    const n = (id: string, type: "start" | "end" | "task" | "decision") => ({ id, type, label: `Nó ${id}`, verification: id === "a" ? "confirmed" : "unverified" });
    const e = (source: string, target: string, label?: string) => ({ id: `${source}${target}`, source, target, kind: "sequence", label });
    const p: Process = { id: "p", name: "p", version: 1, status: "draft", risks: [], nodes: [n("s", "start"), n("a", "task"), n("b", "decision"), n("c", "task"), n("z", "end")], edges: [e("s", "a"), e("a", "b"), e("a", "c"), e("b", "a", "Não"), e("b", "c", "Sim"), e("c", "z")] };
    const { design, lost } = fromProcess(p, [], "Diagrama importado");
    expect(edgesOf(design.steps).map((x) => `${x.from}>${x.to}${x.label ?? ""}`)).toEqual(["P1>P2", "P2>P3Sim", "P2>P1Não", `P3>${END}`]);
    expect(lost).toBe(1);
    expect(design.steps[0]).toMatchObject({ basis: "fato", source: "Diagrama importado" });
    expect(designSchema.safeParse(design).success).toBe(true);
  });

  it("the design becomes the process of the session, with labelled branches, and every view draws it", () => {
    const s = diagnosticSessionSchema.parse({ ...session(), design: buildDesign() });
    expect(processOf(s).nodes).toHaveLength(7);
    const g = fromDiagnostic(s, "DIAG-01", "t");
    expect(g.edges.filter((x) => x.label).map((x) => x.label)).toEqual(["Sim", "Não"]);
    const view = project(g, "bpmn");
    expect(view.eventLinks).toEqual([{ from: "event:start", to: "P1" }, { from: "P5", to: "event:end" }]);
    expect(view.warnings).toEqual([]);
  });

  it("a flow that goes back to the first step, or never ends, still draws", () => {
    let d = asIs();
    const p5 = d.steps.at(-1)!;
    d = run(d, { op: "edit", list: "steps", id: "P5", rev: p5.rev, item: { ...p5, next: "P1" } });
    const s = diagnosticSessionSchema.parse({ ...session(), design: d });
    expect(project(fromDiagnostic(s, "x", "t"), "bpmn").eventLinks).toEqual([{ from: "event:start", to: "P1" }]);
  });
});

describe("deliverables", () => {
  const about = { id: "DIAG-01", name: "Pedidos", organization: "Exemplo", perMonth: 100 };
  it("E3 needs a complete flow; E4 also needs changes and a complete result", () => {
    expect(missingFor(asIs(), "as-is")).toEqual([]);
    expect(missingFor(asIs(), "to-be")).toEqual(["Registre ao menos uma mudança."]);
    expect(missingFor(buildDesign(), "to-be")).toEqual([]);
    const loop = run(asIs(), change({ kind: "remover", step: "P2" }));
    expect(missingFor(loop, "to-be")).toEqual(["P3 · Pedido correto? volta para ela mesma."]);
  });

  it("the package carries both sides, the numbers and the gaps", () => {
    const p = processPackageSchema.parse(compileProcess(buildDesign(), "to-be", about));
    expect([p.before.peopleMinutes, p.after!.peopleMinutes]).toEqual([80, 47]);
    expect(p.gaps).toEqual(["Problemas sem mudança: G8"]);
    expect(gapsFor(asIs(), "as-is", null)).toEqual(["Sem volume por mês nas respostas", "Nenhum sistema registrado", "4 de 5 etapas ainda não são fato confirmado"]);
  });

  it("BPMN: every reference resolves, text is escaped and nothing pretends to be executable", () => {
    const d = run(buildDesign(), { op: "add", list: "steps", item: { name: `A & B <"x">\u0007`, actor: "P&D", basis: "hipotese" } });
    const xml = toBpmn(targetSteps(d), "DIAG-01", "Pedidos & entregas", () => "Planilha");
    expect(xml).toContain('isExecutable="false"');
    expect(xml).toContain("A &#38; B &#60;&#34;x&#34;&#62;");
    expect(xml).not.toContain("\u0007");
    const ids = new Set([...xml.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]!));
    expect(ids.size).toBe([...xml.matchAll(/ id="/g)].length);
    for (const m of xml.matchAll(/(?:sourceRef|targetRef|bpmnElement|processRef)="([^"]+)"|<(?:flowNodeRef|incoming|outgoing)>([^<]+)</g)) expect(ids.has(m[1] ?? m[2]!), m[0]).toBe(true);
    expect(xml).not.toMatch(/NaN|undefined|Infinity/);
  });
});
