---
name: ds-audit
description: Audita o design system do ÓRGANON contra o código (tokens, componentes, padrões duplicados, documentação, acessibilidade). Use quando a pessoa pedir auditoria do design system, procurar duplicação ou perguntar o que falta.
---
# Auditoria do design system

Só leitura. Não corrija durante a auditoria.

1. Rode `pnpm ds:audit`, `pnpm ds:gate` e `pnpm showroom:check`.
2. Leia `docs/design-system/showroom/AUDIT.md`: é a base de comparação.
3. Procure duplicação: componentes locais em `apps/web/app` que repetem um de `@organon/ui`.
4. Compare a documentação com o código em `packages/ui/docs` e `packages/design-system/foundations`.
5. Confira os componentes sem uso no topo de `INVENTORY.md`.
6. Confira a lista `KNOWN` em `tests/showroom/showroom.spec.ts`.

## Formato
| Achado | Evidência (arquivo:linha) | Efeito | Proposta | Quem decide |
|---|---|---|---|---|

Separe fato, hipótese e recomendação. Atualize `AUDIT.md` com a data.
