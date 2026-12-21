// Perfis do handoff (README, seção Roles). Dados simulados.
export const ROLES = [
  { key: "felipe", name: "Felipe", role: "Gestor", home: "Painel" },
  { key: "cecilia", name: "Cecília", role: "Gerente comercial", home: "Nova operação" },
  { key: "marcos", name: "Marcos", role: "Gerente operacional", home: "Painel" },
  { key: "joao", name: "João", role: "Visitador de bordo", home: "Painel" },
  { key: "paulo", name: "Paulo", role: "Motorista", home: "Mobilização" },
] as const;

export type RoleKey = (typeof ROLES)[number]["key"];
