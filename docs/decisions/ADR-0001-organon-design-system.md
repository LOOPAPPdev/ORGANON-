# ADR-0001 — Design System único do ORGANON

| Campo | Valor |
|---|---|
| Estado | **Aceito** · revisão 4 (2026-12-21, decisão do dono) · DS-1, DS-2, DS-3 e DS-4 aprovados · exceção `/apresentacao/*` em [ADR-0003](ADR-0003-cleansea-presentation-own-design-system.md) · tema `/organon` em [ADR-0004](ADR-0004-organon-landing-theme.md) |
| Autoridade | Fonte de autoridade do design system no ORGANON. Prevalece sobre os `CLAUDE.md` de `legacy/**` |
| Substitui | ABAP ADR-007, POLIS CLAUDE.md R1, revisões 1 e 2 deste ADR, decisão D1 de [ORGANON-UNIFICATION-001](../unification/ORGANON-UNIFICATION-001.md) |
| Evidência | [DESIGN-SYSTEM-CONSOLIDATION.md](../design-system/DESIGN-SYSTEM-CONSOLIDATION.md) · `pnpm ds:audit` · `pnpm guard` |

## Decisão

1. **SOT único: ADMIN_POLIS** (`legacy/admin-polis`, importado com histórico). A **Landing** e o **Dashboard** governam 100% dos tokens, fundamentos e componentes de todo o ORGANON.
2. **CLEMA `/app` é complementar só para o que o SOT não tem:** telas de apresentação mobile (shell móvel, apresentação guiada, roteiro). Ele não define tokens: tudo é reskinado com o SOT.
3. **Fora do ORGANON:**
   - POLIS site (Starlink, `LOOPAPPdev/POLIS`), por inteiro.
   - Do ABAP: o `ui`, o design system, os pacotes de componentes e a tipografia (DM Sans/Mono). O repositório ABAP vem completo para `legacy/abap`, mas essas partes não são usadas.
4. **Todas as telas do ABAP são refeitas** sobre `@organon/ui` e `@organon/design-system`. As funcionalidades, regras e serviços do ABAP são preservados.
5. **Uma fonte.** Os tokens ficam só em `packages/design-system` e os componentes só em `packages/ui`. Os apps não declaram tokens, cores nem medidas.
6. **Produto = tema, nunca fork.** Um desvio só vale com uma linha em `packages/design-system/EXCEPTIONS.md` (o quê, por quê, dono, prazo).
7. **Formato.** Os tokens-semente (`legacy/admin-polis/src/styles/tokens.css`) são reescritos em DTCG e compilados para CSS, TS e React Native.
8. **Guard.** `pnpm guard` falha se `apps/` ou `packages/` importarem `legacy/**`, `@polis/*`, `@abap/*` ou as fontes do DS do ABAP.

## Valores oficiais (proposto, base SOT)

| Fundamento | Valor SOT | O que o CLEMA adota | Contraste em `#FCFCFC` |
|---|---|---|---|
| Fundo / texto | `#FCFCFC` / `#111112` | substitui `#FFF` / `#1D1D1F` | 18,39:1 |
| Texto secundário | `rgba(0,4,9,.59)` | substitui `#6E6E73` | 5,30:1 |
| Ação | `#005AC0` | substitui `#0071E3` (o README do handoff autoriza trocar os tokens) | 6,35:1 |
| Campo / dark | `#F0F0F0` / `#17171A` | substitui `#F5F5F7` / `#000` | 5,72:1 · 17,44:1 |
| Fonte | Optimistic → `system-ui` | igual no fallback | — |
| Raio | 999 · 12 · 16 · 24 | 4/6/8/10/28 → mapear para a escala | — |
| Espaço | 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 | 6/10/14/20 → mapear | — |
| Motion | 150/300/500 · `cubic-bezier(.2,0,0,1)` | igual | — |
| Toque / viewport | 48 (mín. 44) · 390×844 | igual | — |

### Decisões de valor — **aprovadas pelo dono em 2026-12-21**

| ID | Conflito | Proposta |
|---|---|---|
| DS-1 | O SOT não tem vermelho. A operação móvel precisa de "falha". | `status.danger` = `#d70015` (5,25:1) |
| DS-2 | O SOT proíbe verde e laranja. | `status.warning` = `#B25000` (5,07:1); sucesso = ação + ✓ |
| DS-3 | Optimistic é proprietária. | `system-ui` até haver licença |
| DS-4 | No dark (`#17171A`), ação, perigo e aviso do SOT ficam abaixo de AA (2,75 · 3,32 · 3,44:1). | Clarear a própria cor do SOT com `#FCFCFC`, sem matiz novo: ação `#5B94D6` (5,68:1), perigo `#E76A76` (5,71:1), aviso `#C78047` (5,63:1). `on-action`/`on-danger` = `#17171A`; hover e pressed clareiam |

## Consequências

- `@repo/ui` (starter) é substituído por `@organon/ui`. `@organon/cleansea-tokens` é transitório: sai quando o `apps/mobile` ler `@organon/design-system`.
- Os `CLAUDE.md` dentro de `legacy/` são históricos. Em conflito, vale este ADR.
- O plano de execução está em [BUILD-PLAN.md](../BUILD-PLAN.md).
