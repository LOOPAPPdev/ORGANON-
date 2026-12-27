/** Donella Meadows, "Leverage Points: Places to Intervene in a System" (1999). 12 = shallowest, 1 = deepest. */
export const LEVERAGE_LEVELS = [
  { id: 1, name: "Estrutura", points: [12, 11, 10] },
  { id: 2, name: "Dinâmica", points: [9, 8, 7] },
  { id: 3, name: "Organização", points: [6, 5, 4] },
  { id: 4, name: "Propósito e pensamento", points: [3, 2, 1] },
] as const;

export const LEVERAGE_POINTS: readonly { point: number; name: string }[] = [
  { point: 12, name: "Números e parâmetros" },
  { point: 11, name: "Tamanho dos estoques de proteção" },
  { point: 10, name: "Estrutura física de estoques e fluxos" },
  { point: 9, name: "Tamanho dos atrasos" },
  { point: 8, name: "Força dos laços de equilíbrio" },
  { point: 7, name: "Ganho dos laços de reforço" },
  { point: 6, name: "Quem tem acesso à informação" },
  { point: 5, name: "Regras do sistema" },
  { point: 4, name: "Poder de mudar a própria estrutura" },
  { point: 3, name: "Objetivo do sistema" },
  { point: 2, name: "Paradigma que originou o sistema" },
  { point: 1, name: "Capacidade de ir além de paradigmas" },
];
export const LEVERAGE_SOURCE = "Donella Meadows, Leverage Points: Places to Intervene in a System (1999)";
export const leveragePoint = (p: number) => LEVERAGE_POINTS.find((x) => x.point === p)?.name ?? "";
