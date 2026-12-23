---
paths:
  - "apps/web/app/**"
---
# Rotas e telas (`apps/web`)

- Importe a interface só de `@organon/ui`, `@organon/ui/charts`, `@organon/ui/workspace` e `@organon/ui/icons`.
- Estilo: utilitárias do tema (`bg-surface`, `text-muted`, `rounded-panel`) e `var(--token)`. Nenhum hex, px, ms ou `--*` novo.
- A tela de trabalho começa com `PageHeader` e usa `Grid` e `Col`. O shell global já traz cabeçalho, menu e rodapé: não recrie.
- Uma ação `primary` por seção.
- Toda tela trata quatro estados: carregando (`Skeleton`), vazio (`EmptyState`), erro (`ErrorState` ou `ErrorBoundary`) e sem permissão (`LockedAction` ou 403).
- Saída de agente leva `EvidenceTag`. Concluir, verificar, excluir e gravar no Drive exigem uma pessoa.
- Elemento local repetido em duas telas é candidato a `@organon/ui`: pare e proponha.
- Rota nova: registre em `apps/showroom/src/registry/routes.ts` e em `apps/showroom/src/screens/index.tsx`.
