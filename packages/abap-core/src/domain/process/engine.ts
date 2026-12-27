/**
 * The same flow, ready to run in the Flowable (ADR-0014). The engine receives only the structure and the ids: names,
 * people and times stay in ORGANON. The Flowable evaluates `${…}` inside names, so user text MUST NOT reach it.
 */
import { edgesOf } from "./flow";
import { END, type Step } from "./schema";

export const ANSWERS = ["sim", "nao"] as const;
export type Answer = (typeof ANSWERS)[number];
/** Variable with the last answer of a decision. */
export const answerVar = (step: string) => `r_${step}`;

export function toExecutable(steps: readonly Step[], key: string): string {
  if (!/^[A-Za-z_][\w-]*$/.test(key) || steps.some((s) => !/^[PM]\d{1,4}$/.test(s.id))) throw new Error("invalid id");
  let n = 0;
  const flow = (from: string, to: string, when = "") => `<sequenceFlow id="f${n++}" sourceRef="${from}" targetRef="${to}"${when ? `><conditionExpression xsi:type="tFormalExpression"><![CDATA[${when}]]></conditionExpression></sequenceFlow>` : "/>"}`;
  const edges = edgesOf(steps);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<definitions xmlns="http://www.omg.org/spec/BPMN/20100524/MODEL" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" targetNamespace="organon">',
    `<process id="${key}" name="${key}" isExecutable="true">`,
    '<startEvent id="inicio"/>',
    flow("inicio", steps[0]!.id),
    ...steps.flatMap((s) => {
      // Automatic steps are tasks too: no automation is connected yet, so a person confirms the result.
      const task = `<userTask id="${s.id}" name="${s.id}"/>`;
      const out = edges.filter((e) => e.from === s.id);
      if (s.kind !== "decisao") return [task, flow(s.id, out[0]!.to)];
      const gate = `${s.id}_x`;
      return [task, flow(s.id, gate), `<exclusiveGateway id="${gate}"/>`, ...out.map((e) => flow(gate, e.to, `\${${answerVar(s.id)} == '${e.label === "Sim" ? "sim" : "nao"}'}`))];
    }),
    `<endEvent id="${END}"/>`,
    "</process>",
    "</definitions>",
  ].join("\n");
}
