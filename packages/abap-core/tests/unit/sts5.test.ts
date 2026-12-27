import { describe, expect, it } from "vitest";
import { ACTIVITIES, activitiesOf, applyCommand, compilePackage, DOMAINS, findLoops, LEVERAGE_LEVELS, LEVERAGE_POINTS, LISTS, MAX_LOOPS, missingForPackage, newStudy, ownerOf, packageSchema, SECTIONS, simulate, StudyError, studySchema, testModel, type StudyCommand } from "../../src/domain/sts5";
import { build, SAMPLE } from "../fixtures/study";

const code = (fn: () => unknown) => {
  try {
    fn();
  } catch (e) {
    if (e instanceof StudyError) return e.code;
    throw e;
  }
  return "ok";
};
const add = (list: keyof typeof LISTS, item: unknown): StudyCommand => ({ op: "add", list, item }) as StudyCommand;

describe("activities", () => {
  it("start with only the problem and the evidence open, and open in order", () => {
    const open = (s = newStudy("x")) => activitiesOf(s).filter((a) => a.state === "pronta").map((a) => a.id);
    expect(open()).toEqual(["problema", "evidencias"]);
    expect(open(build(SAMPLE.slice(0, 1)))).toEqual(["fronteira", "iceberg", "fatores", "evidencias", "indicadores"]);
    const done = activitiesOf(build()).filter((a) => a.state === "concluida").map((a) => a.id);
    expect(done).toEqual(ACTIVITIES.map((a) => a.id).filter((id) => !["iceberg", "evidencias", "indicadores"].includes(id)));
  });

  it("cover the six domains, and every part of the study has one owner", () => {
    expect(new Set(ACTIVITIES.map((a) => a.domain))).toEqual(new Set(DOMAINS));
    for (const part of [...Object.keys(SECTIONS), ...Object.keys(LISTS)]) expect(ACTIVITIES.filter((a) => a.owns.includes(part as never)), part).toHaveLength(1);
    expect(ownerOf("horizon").id).toBe("estoques");
  });

  it("a blocked activity refuses new content", () => {
    expect(code(() => applyCommand(newStudy("x"), add("factors", { name: "Fila", basis: "hipotese" })))).toBe("blocked");
    expect(code(() => applyCommand(newStudy("x"), add("statements", { text: "Contínua", basis: "hipotese" })))).toBe("ok");
  });
});

describe("commands", () => {
  const s = build();
  it("refuse a fact without source, a broken reference, a repeated or circular relation", () => {
    expect(code(() => applyCommand(s, add("factors", { name: "Custo", basis: "fato" })))).toBe("invalid_study");
    expect(code(() => applyCommand(s, add("factors", { name: "Custo", basis: "fato", source: "Planilha" })))).toBe("ok");
    for (const l of [{ from: "V4", to: "V99" }, { from: "V4", to: "V4" }, { from: "V4", to: "V5" }, { from: "A1", to: "V5" }])
      expect(code(() => applyCommand(s, add("links", { ...l, polarity: "+", basis: "hipotese" }))), JSON.stringify(l)).toBe("invalid_study");
    expect(code(() => applyCommand(s, add("flows", { name: "Solto", from: null, to: null, rate: "constante", value: 1, basis: "hipotese" })))).toBe("invalid_study");
    expect(code(() => applyCommand(s, add("flows", { name: "Meta", from: null, to: "S11", rate: "meta", of: "S11", goal: 5, value: 0, basis: "hipotese" })))).toBe("invalid_study");
  });

  it("never remove something in use and never reuse an id", () => {
    expect(code(() => applyCommand(s, { op: "remove", list: "links", id: "L9" }))).toBe("in_use");
    expect(code(() => applyCommand(s, { op: "remove", list: "links", id: "L99" }))).toBe("not_found");
    const without = applyCommand(s, { op: "remove", list: "interventions", id: "I15" });
    const again = applyCommand(without, SAMPLE.at(-1)!);
    expect(again.interventions[0]!.id).toBe("I16");
  });

  it("refuse to overwrite a section someone else changed, but not because of another section", () => {
    const seen = s.revision;
    const other = applyCommand(s, { op: "set", section: "problem", value: { statement: "Novo", affected: "Todos" }, revision: seen });
    expect(code(() => applyCommand(other, { op: "set", section: "problem", value: { statement: "Velho", affected: "x" }, revision: seen }))).toBe("stale");
    expect(code(() => applyCommand(other, { op: "set", section: "boundary", value: { inside: ["a"], outside: ["b"] }, revision: seen }))).toBe("ok");
  });

  it("an imported document with a broken reference or an id above the counter is refused", () => {
    expect(studySchema.safeParse(s).success).toBe(true);
    expect(studySchema.safeParse({ ...s, factors: [] }).success).toBe(false);
    expect(studySchema.safeParse({ ...s, seq: 3 }).success).toBe(false);
  });
});

describe("feedback loops", () => {
  it("classify by the number of negative links and find each cycle once", () => {
    const { loops, truncated } = findLoops(build());
    expect(truncated).toBe(false);
    expect(loops.map((l) => [l.id, l.factors, l.delay])).toEqual([
      ["B1", ["V4", "V5"], false],
      ["R1", ["V4", "V5", "V6"], true],
    ]);
  });

  it("stop on a dense model instead of hanging", () => {
    const factors = Array.from({ length: 24 }, (_, i) => ({ id: `V${i}`, name: `f${i}`, unit: "", basis: "hipotese" as const, source: "" }));
    const links = factors.flatMap((a, i) => factors.filter((_, j) => j !== i && (i + j) % 9 < 1).map((b, k) => ({ id: `L${i}${k}`, from: a.id, to: b.id, polarity: "+" as const, delay: false, why: "", basis: "hipotese" as const, source: "" })));
    const dense = factors.flatMap((a, i) => [1, 2].map((d) => ({ ...links[0]!, id: `L${i}x${d}`, from: a.id, to: factors[(i + d) % 24]!.id })));
    const t = performance.now();
    const r = findLoops({ factors, links: dense });
    expect(r.loops.length).toBeLessThanOrEqual(MAX_LOOPS);
    expect(r.truncated).toBe(true);
    expect(performance.now() - t).toBeLessThan(1000);
  });
});

describe("simulation", () => {
  const base = build();
  it("matches the exact solution of a one-stock model", () => {
    // dS/dt = 20 − 0.25·S, S(0) = 100 → S(12) = 80 + 20·e^−3
    const v = simulate(base).series[0]!.values;
    expect(v).toHaveLength(7);
    expect(v[0]).toBe(100);
    expect(Math.abs(v[6]! - (80 + 20 * Math.exp(-3)))).toBeLessThan(0.1);
  });

  it("a scenario changes only its flow; the same input always gives the same output", () => {
    const c = simulate(base, base.scenarios[0]);
    expect(c.series[0]!.values.at(-1)!).toBeLessThan(simulate(base).series[0]!.values.at(-1)!);
    expect(simulate(base)).toEqual(simulate(base));
  });

  it("two outflows share a stock that runs out; it never goes negative and nothing is lost", () => {
    const f = (id: string, value: number, to: string | null) => ({ ...base.flows[0]!, id, from: "S1", to, rate: "constante" as const, value });
    const m = { ...base, stocks: [{ ...base.stocks[0]!, id: "S1", initial: 10 }, { ...base.stocks[0]!, id: "S2", initial: 0 }], flows: [f("F1", 30, "S2"), f("F2", 10, null)] };
    const r = simulate(m);
    expect(r.series[0]!.values.at(-1)).toBeCloseTo(0, 6);
    expect(r.series[1]!.values.at(-1)).toBeCloseTo(7.5, 6);
    expect(testModel(m).every((t) => t.ok)).toBe(true);
  });

  it("a correction flow reaches the goal and stops", () => {
    const m = { ...base, stocks: [{ ...base.stocks[0]!, initial: 0 }], flows: [{ ...base.flows[0]!, rate: "meta" as const, of: "S11", goal: 50, value: 2 }] };
    expect(simulate(m).series[0]!.values.at(-1)!).toBeGreaterThan(49);
    expect(simulate(m).series[0]!.values.at(-1)!).toBeLessThanOrEqual(50);
  });

  it("tests catch an idle stock, an explosion and a rate too fast for the step", () => {
    const failed = (m: Parameters<typeof testModel>[0]) => testModel(m).filter((t) => !t.ok).map((t) => t.id);
    expect(failed({ ...base, flows: [] })).toEqual(["ligado"]);
    const grow = { ...base.flows[1]!, from: null, to: "S11", value: 9 };
    expect(failed({ ...base, flows: [grow] })).toContain("finito");
    expect(failed({ ...base, flows: [{ ...grow, value: 1 }] })).toEqual(["passo"]);
  });
});

describe("E8 package", () => {
  it("needs map, loops and interventions; keeps gaps visible", () => {
    expect(missingForPackage(newStudy("x"))).toHaveLength(3);
    expect(() => compilePackage(newStudy("x"))).toThrow(/Falta/);
    const p = packageSchema.parse(compilePackage(build()));
    expect(p.leverage.map((l) => l.point)).toEqual([12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]);
    expect(p.leverage.find((l) => l.point === 9)!.interventions).toEqual(["I15"]);
    expect(p.simulation!.runs.map((r) => r.name)).toEqual(["Sem mudança", "Entrega mais rápida"]);
    expect(p.claims).toEqual({ fato: 0, hipotese: 9, inferencia: 2, projecao: 0 });
    expect(p.gaps).toEqual(["Iceberg: não concluída", "Evidências: não concluída", "Indicadores: não concluída"]);
  });

  it("the four levels hold the 12 points exactly once", () => {
    expect(LEVERAGE_LEVELS.flatMap((l) => l.points)).toEqual(LEVERAGE_POINTS.map((p) => p.point));
  });
});

describe("messages for people", () => {
  it("every refusal of a field is a sentence in Portuguese, never the library text", () => {
    const say = (list: "actors" | "stocks" | "factors" | "scenarios", item: unknown) => {
      try {
        applyCommand(build(SAMPLE), { op: "add", list, item });
      } catch (e) {
        return (e as StudyError).message;
      }
    };
    expect(say("actors", { name: "" })).toMatch(/^[A-Z][^A-Z]*\.$/);
    expect(say("stocks", { name: "Fila", initial: NaN, basis: "hipotese" })).toBe("Informe um número.");
    expect(say("factors", { name: "Custo", basis: "x" })).toBe("Escolha uma opção da lista.");
    expect(say("factors", { name: "Custo", basis: "fato" })).toBe("Um fato precisa de fonte.");
    for (const m of [say("actors", {}), say("scenarios", {}), say("factors", { name: "x".repeat(90), basis: "fato", source: "y".repeat(400) })]) expect(m).not.toMatch(/invalid|expected|too/i);
  });
});
