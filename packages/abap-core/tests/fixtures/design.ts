import { applyDesign, newDesign, type Design, type DesignCommand } from "../../src/domain/process";

const h = { basis: "hipotese" };
/** Fictitious order process: a review that can send the work back, one system, two problems and four changes. */
export const DESIGN: DesignCommand[] = [
  { op: "add", list: "steps", item: { name: "Receber pedido", actor: "Vendas", minutes: 10, basis: "fato", source: "Entrevista fictícia" } }, // P1
  { op: "add", list: "steps", item: { name: "Digitar pedido", actor: "Vendas", minutes: 20, ...h } }, // P2
  { op: "add", list: "steps", item: { name: "Pedido correto?", kind: "decisao", actor: "Operação", minutes: 5, no: "P2", ...h } }, // P3
  { op: "add", list: "steps", item: { name: "Conferir de novo", actor: "Financeiro", minutes: 15, ...h } }, // P4
  { op: "add", list: "steps", item: { name: "Entregar", actor: "Operação", minutes: 30, ...h } }, // P5
  { op: "add", list: "systems", item: { name: "Planilha", use: "Pedidos", link: "manual", ...h } }, // T6
  { op: "add", list: "problems", item: { text: "Digitação dupla", step: "P2", ...h } }, // G7
  { op: "add", list: "problems", item: { text: "Conferência repetida", step: "P4", ...h } }, // G8
  { op: "add", list: "changes", item: { kind: "automatizar", step: "P2", system: "T6", minutes: 1, solves: "G7", effect: "Menos digitação", assumption: "Pedido chega digital", criterion: "Tempo por pedido" } }, // M9
  { op: "add", list: "changes", item: { kind: "remover", step: "P4", effect: "Uma conferência só", assumption: "A primeira conferência basta", criterion: "Erros por mês" } }, // M10
  { op: "add", list: "changes", item: { kind: "incluir", step: "P5", name: "Avisar cliente", actor: "Vendas", minutes: 2, effect: "Cliente informado", assumption: "Contato atualizado", criterion: "Reclamações" } }, // M11
];
const none = () => newDesign();
export const buildDesign = (commands: readonly DesignCommand[] = DESIGN): Design => commands.reduce((d, c) => applyDesign(d, c, none), newDesign());
