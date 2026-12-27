import { applyCommand, newStudy, type Study, type StudyCommand } from "../../src/domain/sts5";

/** Fictional company, built only through commands: ids follow the order below. */
export const SAMPLE: StudyCommand[] = [
  { op: "set", section: "problem", value: { statement: "O prazo de entrega cresce todo mês.", affected: "Clientes e equipe de operação" }, revision: 99 },
  { op: "set", section: "boundary", value: { inside: ["Operação"], outside: ["Transporte de terceiros"] }, revision: 99 },
  { op: "add", list: "actors", item: { name: "Operação", role: "Executa" } }, // A1
  { op: "add", list: "actors", item: { name: "Cliente" } }, // A2
  { op: "add", list: "ties", item: { from: "A2", to: "A1", label: "cobra prazo", basis: "hipotese" } }, // R3
  { op: "add", list: "factors", item: { name: "Pedidos em atraso", basis: "hipotese" } }, // V4
  { op: "add", list: "factors", item: { name: "Horas extras", basis: "hipotese" } }, // V5
  { op: "add", list: "factors", item: { name: "Cansaço", basis: "hipotese" } }, // V6
  { op: "add", list: "links", item: { from: "V4", to: "V5", polarity: "+", basis: "hipotese" } }, // L7
  { op: "add", list: "links", item: { from: "V5", to: "V4", polarity: "-", basis: "hipotese" } }, // L8
  { op: "add", list: "links", item: { from: "V5", to: "V6", polarity: "+", delay: true, basis: "inferencia" } }, // L9
  { op: "add", list: "links", item: { from: "V6", to: "V4", polarity: "+", basis: "inferencia" } }, // L10
  { op: "set", section: "hypothesis", value: { statement: "A hora extra alivia hoje e cansa depois." }, revision: 99 },
  { op: "add", list: "stocks", item: { name: "Fila", unit: "pedidos", initial: 100, basis: "hipotese" } }, // S11
  { op: "add", list: "flows", item: { name: "Entrada", from: null, to: "S11", rate: "constante", value: 20, basis: "hipotese" } }, // F12
  { op: "add", list: "flows", item: { name: "Entrega", from: "S11", to: null, rate: "proporcional", of: "S11", value: 0.25, basis: "hipotese" } }, // F13
  { op: "add", list: "scenarios", item: { name: "Entrega mais rápida", flow: "F13", percent: 50, assumption: "Uma pessoa a mais" } }, // C14
  { op: "add", list: "interventions", item: { problem: "Atraso", mechanism: "L9", point: 9, action: "Limitar horas extras", effect: "Menos cansaço", assumption: "A demanda não sobe", criterion: "Fila menor em 3 meses", source: "Entrevista fictícia" } }, // I15
];
export const build = (commands: readonly StudyCommand[] = SAMPLE): Study => commands.reduce(applyCommand, newStudy("Teste"));
