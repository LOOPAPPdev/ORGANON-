---
name: validate-ui
description: Valida uma mudança de interface do ÓRGANON antes da entrega (tokens, catálogo, build, stories, acessibilidade, larguras). Use depois de mudar rota, componente, token ou story, ou quando a pessoa pedir para validar a interface.
---
# Validar a interface

Rode na raiz e guarde a saída.

| Ordem | Comando | Prova |
|---|---|---|
| 1 | `pnpm guard` e `pnpm ds:gate` | Sem legado e sem valor visual fora de token |
| 2 | `pnpm check-types` e `pnpm test` | Tipos e testes |
| 3 | `pnpm showroom:catalog` e `pnpm showroom:check` | Rota, componente e story ligados |
| 4 | `pnpm --filter @organon/showroom build` | Storybook compila |
| 5 | `pnpm showroom:test` | Renderização, interação, axe claro e escuro, sem rolagem lateral |
| 6 | `pnpm e2e` | Só se mudou rota, layout ou acesso |

Para uma parte só: `SHOWROOM_ONLY=<trecho do id> pnpm showroom:test`.

## Confira com os olhos
Abra a story em 390 e 1440, no claro e no escuro. O axe não vê hierarquia, corte de texto nem alinhamento.

## Relate
- Cada comando com o resultado real. Falha aparece com a saída.
- O que não foi testado.
- Não declare cobertura completa sem evidência. Não desative teste para passar.
