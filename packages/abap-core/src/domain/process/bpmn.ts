/**
 * BPMN 2.0 file (OMG) of one side of the design, with its drawing. It opens in any BPMN tool, Flowable Modeler included.
 * `isExecutable="false"`: it is a model to review. Deploying it to an engine is the job of the Flowable adapter (ADR-0013).
 */
import { NODE_W, project } from "../diagram/views";
import { fromProcess as graphOf } from "../models/graph";
import { toProcess } from "./convert";
import { edgesOf } from "./flow";
import { END, type Step } from "./schema";

const esc = (s: string) =>
  s
    // Control characters are not allowed in XML 1.0, not even escaped.
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, "")
    .replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function toBpmn(steps: readonly Step[], id: string, name: string, systemName: (id: string) => string | null): string {
  const process = toProcess(steps, id, name);
  const graph = graphOf(process, id, name);
  const view = project(graph, "bpmn");
  const lanes = view.decorations.filter((d) => d.kind === "lane");
  const event = (kind: "start" | "end") => view.decorations.find((d) => d.kind === kind)!;
  const flows = [{ id: "f0", from: "inicio", to: steps[0]!.id, label: undefined }, ...edgesOf(steps).map((e, i) => ({ id: `f${i + 1}`, from: e.from, to: e.to, label: e.label }))];
  const box = (nid: string) => (nid === "inicio" ? round(event("start")) : nid === END ? round(event("end")) : byId.get(nid)?.kind === "decisao" ? gate(view.placements[nid]!) : view.placements[nid]!);
  type Box = { x: number; y: number; w: number; h: number };
  const centred = (b: Box, w: number, h: number): Box => ({ x: b.x + (b.w - w) / 2, y: b.y + (b.h - h) / 2, w, h });
  const round = (b: Box) => centred(b, 36, 36);
  const gate = (b: Box) => centred(b, 50, 50);
  const byId = new Map(steps.map((s) => [s.id, s]));
  const refs = (nid: string) => flows.map((f) => (f.to === nid ? `<incoming>${f.id}</incoming>` : f.from === nid ? `<outgoing>${f.id}</outgoing>` : "")).sort().join("");
  const element = (s: Step) => {
    const tag = s.kind === "decisao" ? "exclusiveGateway" : s.auto ? "serviceTask" : "userTask";
    const doc = [`Quem faz: ${s.actor}`, s.system ? `Sistema: ${systemName(s.system) ?? s.system}` : "", s.minutes === null ? "" : `Tempo: ${s.minutes} min`].filter(Boolean).join(". ");
    return `<${tag} id="${s.id}" name="${esc(s.name)}"><documentation>${esc(doc)}</documentation>${refs(s.id)}</${tag}>`;
  };
  const bounds = (b: Box) => `<dc:Bounds x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}"/>`;
  const shape = (nid: string, b: Box, extra = "") => `<bpmndi:BPMNShape id="${nid}_di" bpmnElement="${nid}"${extra}>${bounds(b)}</bpmndi:BPMNShape>`;
  const pool = { x: Math.min(...lanes.map((l) => l.x)) - 30, y: Math.min(...lanes.map((l) => l.y)), w: Math.max(...lanes.map((l) => l.w)) + 30, h: lanes.reduce((n, l) => n + l.h, 0) };
  const line = (from: string, to: string) => {
    const [a, b] = [box(from), box(to)];
    const [ay, by] = [a.y + a.h / 2, b.y + b.h / 2];
    // Forward: right side to left side. Backwards: out of the bottom, below both, into the bottom.
    if (b.x >= a.x + a.w) {
      // Same row, jumping over other steps: go around them, above.
      if (ay === by && b.x - (a.x + a.w) > NODE_W) return [[a.x + a.w / 2, a.y], [a.x + a.w / 2, a.y - 20], [b.x + b.w / 2, b.y - 20], [b.x + b.w / 2, b.y]];
      const mid = (a.x + a.w + b.x) / 2;
      return ay === by ? [[a.x + a.w, ay], [b.x, by]] : [[a.x + a.w, ay], [mid, ay], [mid, by], [b.x, by]];
    }
    const low = Math.max(a.y + a.h, b.y + b.h) + 14;
    return [[a.x + a.w / 2, a.y + a.h], [a.x + a.w / 2, low], [b.x + b.w / 2, low], [b.x + b.w / 2, b.y + b.h]];
  };
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<definitions xmlns="http://www.omg.org/spec/BPMN/20100524/MODEL" xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI" xmlns:dc="http://www.omg.org/spec/DD/20100524/DC" xmlns:di="http://www.omg.org/spec/DD/20100524/DI" id="definicoes" targetNamespace="https://organon/processos">',
    `<collaboration id="colaboracao"><participant id="participante" name="${esc(name)}" processRef="processo"/></collaboration>`,
    `<process id="processo" name="${esc(name)}" isExecutable="false">`,
    `<laneSet id="raias">${lanes.map((l, i) => `<lane id="raia${i}" name="${esc(l.label)}">${steps.filter((s) => s.actor === l.label).map((s) => `<flowNodeRef>${s.id}</flowNodeRef>`).join("")}</lane>`).join("")}</laneSet>`,
    `<startEvent id="inicio" name="Início">${refs("inicio")}</startEvent>`,
    ...steps.map(element),
    `<endEvent id="${END}" name="Fim">${refs(END)}</endEvent>`,
    ...flows.map((f) => `<sequenceFlow id="${f.id}" sourceRef="${f.from}" targetRef="${f.to}"${f.label ? ` name="${f.label}"` : ""}/>`),
    "</process>",
    '<bpmndi:BPMNDiagram id="desenho"><bpmndi:BPMNPlane id="plano" bpmnElement="colaboracao">',
    shape("participante", pool, ' isHorizontal="true"'),
    ...lanes.map((l, i) => shape(`raia${i}`, l, ' isHorizontal="true"')),
    shape("inicio", box("inicio")),
    ...steps.map((s) => shape(s.id, box(s.id))),
    shape(END, box(END)),
    ...flows.map((f) => `<bpmndi:BPMNEdge id="${f.id}_di" bpmnElement="${f.id}">${line(f.from, f.to).map(([x, y]) => `<di:waypoint x="${x}" y="${y}"/>`).join("")}</bpmndi:BPMNEdge>`),
    "</bpmndi:BPMNPlane></bpmndi:BPMNDiagram>",
    "</definitions>",
  ].join("\n");
}
