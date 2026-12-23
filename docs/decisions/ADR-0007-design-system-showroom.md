# ADR-0007 · Showroom do design system em Storybook

**Status:** proposto em 2026-12-23. Espera o aceite do dono do design system.

**Contexto.** O repositório tinha tokens DTCG e uma biblioteca de componentes madura, mas nenhum catálogo executável. Havia duas páginas de catálogo escritas à mão (`/design-system` e `/abap/showcase`). Nada ligava rota, template, componente e exemplo. O dono pediu um showroom em Storybook e regras de reuso para o Claude Code.

**Decisão**

```text
packages/design-system ─► packages/ui ─► apps/showroom ◄─ apps/web/app/routes
   (tokens DTCG)          (componentes)   (Storybook)       (telas reais, dados fictícios)
                                              │
                                 scripts/catalog.mjs
                                              ├─► INVENTORY.md
                                              ├─► ROUTE-MATRIX.md
                                              └─► catalog.json
```

1. O showroom é um workspace próprio, `apps/showroom`. Assim `ds:gate`, `guard` e `propagation` valem para ele, e `@organon/ui` não ganha dependência de Storybook.
2. O Page Storyboard abre os módulos de rota reais. Um plugin troca os imports de servidor por funções que falham se alguém as chamar.
3. Inventário e matriz são gerados do código. Só finalidade, uso e tipologia são escritos à mão.
4. Os templates são receitas no showroom, não API de `@organon/ui`.
5. A regressão visual é local. As fontes mudam entre máquinas.

**Consequências.** Componente sem story ou rota sem registro quebra o CI. O lockfile ganha o Storybook 11 como dependência de desenvolvimento; o Worker não muda.

**Alternativas descartadas.** Stories dentro de `packages/ui` (traria o Storybook para a biblioteca). Telas desenhadas para o showroom (ficariam diferentes do app). Ampliar `/design-system` (sem controles de props, sem testes e publicado junto com o app).

**Decisões que faltam:** onde hospedar o showroom; promover templates para `@organon/ui`; o destino das duas páginas de catálogo antigas.
