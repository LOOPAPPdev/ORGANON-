import { findLoops } from "./loops";
import type { ListName, Section, Study } from "./schema";
import { testModel } from "./simulation";

export const DOMAINS = ["system-thinking", "mapping", "modeling", "dynamics", "practice", "quali-quant"] as const;
export type DomainSlug = (typeof DOMAINS)[number];

export type ActivityState = "bloqueada" | "pronta" | "concluida";
interface ActivityDef {
  id: string;
  domain: DomainSlug;
  title: string;
  /** What completes it, in one line. */
  done: string;
  needs: readonly string[];
  check: (s: Study) => boolean;
  /** Content this activity owns. While it is blocked, the server refuses new content in it. */
  owns: readonly (Section | ListName)[];
  /** Calculated by the system: there is nothing to fill in. */
  auto?: boolean;
}

/** Dependencies of the architecture document (§6.4). Evidence is continuous: it never waits for anything. */
export const ACTIVITIES: readonly ActivityDef[] = [
  { id: "problema", domain: "system-thinking", title: "Problema", done: "Escreva o problema e quem ele afeta.", needs: [], check: (s) => !!s.problem.statement && !!s.problem.affected, owns: ["problem"] },
  { id: "fronteira", domain: "system-thinking", title: "Fronteira", done: "Diga o que está dentro e o que está fora.", needs: ["problema"], check: (s) => s.boundary.inside.length > 0 && s.boundary.outside.length > 0, owns: ["boundary"] },
  { id: "iceberg", domain: "system-thinking", title: "Iceberg", done: "Preencha os quatro níveis.", needs: ["problema"], check: (s) => Object.values(s.iceberg).every((l) => l.length > 0), owns: ["iceberg"] },
  { id: "atores", domain: "mapping", title: "Atores", done: "Registre ao menos dois atores.", needs: ["fronteira"], check: (s) => s.actors.length >= 2, owns: ["actors"] },
  { id: "relacoes", domain: "mapping", title: "Relações entre atores", done: "Ligue ao menos dois atores.", needs: ["atores"], check: (s) => s.ties.length > 0, owns: ["ties"] },
  { id: "fatores", domain: "mapping", title: "Fatores", done: "Registre ao menos três fatores que variam.", needs: ["problema"], check: (s) => s.factors.length >= 3, owns: ["factors"] },
  { id: "causas", domain: "modeling", title: "Relações causais", done: "Ligue ao menos três fatores com polaridade.", needs: ["fatores"], check: (s) => new Set(s.links.flatMap((l) => [l.from, l.to])).size >= 3, owns: ["links"] },
  { id: "lacos", domain: "modeling", title: "Laços", done: "O sistema acha os laços sozinho. É preciso ao menos um.", needs: ["causas"], check: (s) => findLoops(s).loops.length > 0, owns: [], auto: true },
  { id: "hipotese", domain: "modeling", title: "Hipótese dinâmica", done: "Explique como os laços geram o problema.", needs: ["lacos"], check: (s) => !!s.hypothesis.statement, owns: ["hypothesis"] },
  { id: "estoques", domain: "dynamics", title: "Estoques e fluxos", done: "Registre ao menos um estoque e um fluxo.", needs: ["hipotese"], check: (s) => s.stocks.length > 0 && s.flows.length > 0, owns: ["stocks", "flows", "horizon"] },
  { id: "teste", domain: "dynamics", title: "Teste do modelo", done: "O sistema confere a conta. Todos os testes precisam passar.", needs: ["estoques"], check: (s) => { const t = testModel(s); return t.length > 0 && t.every((x) => x.ok); }, owns: [], auto: true },
  { id: "cenarios", domain: "dynamics", title: "Cenários", done: "Crie ao menos um cenário com premissa.", needs: ["teste"], check: (s) => s.scenarios.length > 0, owns: ["scenarios"] },
  { id: "alavancas", domain: "practice", title: "Intervenções e alavancas", done: "Registre ao menos uma intervenção ligada a uma causa.", needs: ["lacos"], check: (s) => s.interventions.length > 0, owns: ["interventions"] },
  { id: "evidencias", domain: "quali-quant", title: "Evidências", done: "Atividade contínua. Registre ao menos um fato com fonte.", needs: [], check: (s) => s.statements.some((e) => e.basis === "fato"), owns: ["statements"] },
  { id: "indicadores", domain: "quali-quant", title: "Indicadores", done: "Registre ao menos um indicador com partida e meta.", needs: ["problema"], check: (s) => s.indicators.length > 0, owns: ["indicators"] },
];

export interface Activity {
  id: string;
  domain: DomainSlug;
  title: string;
  done: string;
  state: ActivityState;
  auto: boolean;
  /** Titles of the activities still missing. */
  waiting: string[];
}

/** State of every activity, from the content alone. An activity completes only when everything before it is complete. */
export function activitiesOf(s: Study): Activity[] {
  const state = new Map<string, ActivityState>();
  return ACTIVITIES.map((a) => {
    const waiting = a.needs.filter((n) => state.get(n) !== "concluida");
    state.set(a.id, waiting.length ? "bloqueada" : a.check(s) ? "concluida" : "pronta");
    return { id: a.id, domain: a.domain, title: a.title, done: a.done, auto: a.auto ?? false, state: state.get(a.id)!, waiting: waiting.map((n) => ACTIVITIES.find((x) => x.id === n)!.title) };
  });
}

export const ownerOf = (part: Section | ListName) => ACTIVITIES.find((a) => a.owns.includes(part))!;
