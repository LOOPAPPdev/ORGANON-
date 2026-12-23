---
paths:
  - "packages/ui/**"
---
# Componentes (`@organon/ui`)

- Antes de criar, prove a lacuna: procure em `docs/design-system/showroom/INVENTORY.md`, tente outra variante e tente compor dois componentes.
- Componente novo exige: props tipadas, estados, teclado, nome acessível, teste com axe em `packages/ui/test` e story em `apps/showroom/stories/04-components`.
- Registre finalidade, uso e acessibilidade em `apps/showroom/src/registry/components.ts`.
- Só tokens. Nada de rota, loader ou texto de um cliente dentro do pacote.
- Mudança que quebra API: marque `@deprecated` com o substituto, anote no changelog e migre as rotas da matriz antes de remover.
