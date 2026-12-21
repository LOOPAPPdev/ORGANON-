# ADR-0001 — Design System único do ORGANON

| Campo | Valor |
|---|---|
| Estado | **Aceito** (decisão do dono, 2026-12-21; SOT principal confirmado: ADMIN_POLIS / Muse). Valores marcados `proposto` aguardam aprovação |
| Autoridade | Fonte de autoridade do design system no ORGANON |
| Substitui (no ORGANON) | ABAP ADR-007 ("ABAP é o único DS"), POLIS CLAUDE.md R1 (Starlink como sistema), decisão D1 de [ORGANON-UNIFICATION-001](../unification/ORGANON-UNIFICATION-001.md) |
| Evidência | [DESIGN-SYSTEM-CONSOLIDATION.md](../design-system/DESIGN-SYSTEM-CONSOLIDATION.md) · `node scripts/ds-audit.mjs` |

## Contexto

O ORGANON incorpora quatro bases visuais. Cada uma se declara a única. Sem uma regra de autoridade, a fusão gera estilos duplicados e regras em conflito.

## Decisão

1. **Uma fonte.** Os tokens, fundamentos e regras visuais ficam só em `packages/design-system`. Os componentes e padrões ficam só em `packages/ui`. Os apps não declaram tokens, cores nem medidas próprias.
2. **Os 3 SOT e as referências complementares** (em conflito, vence a de cima):

| Ordem | Referência | Repositório (fato) | Papel |
|---|---|---|---|
| 1 | **POLIS Landing** (Muse) | `l29963691-byte/ADMIN_POLIS`, `src/landing`, Worker `polis-landing` | **SOT visual principal**: identidade, tokens-semente (`src/styles/tokens.css`), tipografia, DNA Muse (§4.5 do CLAUDE.md do ADMIN_POLIS) |
| 2 | **POLIS Dashboard** | `ADMIN_POLIS`, `src/workspace` + `src/viz`, rota `/dashboard` | SOT de analytics: rampa de dataviz, codificação de estado e evidência, workspace |
| 3 | **CLEMA `/app`** | `LOOPAPPdev/ABAP-MANEGEMENT`, `clients/prj-01-cleansea`, Worker `clema` | SOT de mobile e operação: shell móvel, alvos de toque, densidade, comportamento responsivo |
| 4 | POLIS site (Starlink) — complementar | `LOOPAPPdev/POLIS` | pipeline DTCG + Style Dictionary, fundamentos escritos (`design-system/foundations`), testes de contraste |
| 5 | ABAP (admin) — complementar | `ABAP-MANEGEMENT/apps/abap` | estruturas administrativas: tabelas, formulários, canvas, tooltip |

3. **Características de produto = temas, nunca forks.** Um produto só muda tokens semânticos via `packages/design-system/themes/<produto>`. Ele nunca recria um componente.
4. **Tudo é refeito.** Cada tela e componente incorporado é reconstruído sobre `packages/ui`. Copiar a interface antiga não conta como migração.
5. **Exceção = registro.** Um desvio só vale com uma linha em `packages/design-system/EXCEPTIONS.md` (o quê, por quê, dono, prazo).
6. **Escopo.** Este ADR governa o ORGANON. Os repositórios de origem mantêm as próprias regras até cada um registrar um ADR de alinhamento (pendente).
7. **Formato.** Os tokens-semente do Muse são reescritos em DTCG e compilados com o pipeline do POLIS (Style Dictionary). O pipeline vem do POLIS site; os **valores** vêm do Muse.

## Valores oficiais (proposto, base Muse)

| Fundamento | Valor Muse (SOT 1) | Convergência medida com os outros SOT | Contraste em `#FCFCFC` |
|---|---|---|---|
| Fundo / texto | `#FCFCFC` / `#111112` | CLEMA `#FFF` / `#1D1D1F` → adota Muse | 18,39:1 |
| Texto secundário | `rgba(0,4,9,.59)` | CLEMA `#6E6E73` → adota Muse | 5,30:1 |
| Ação / acento | `#005AC0` | CLEMA `#0071E3` → adota Muse (o README do handoff CLEMA autoriza "swap the tokens and keep everything else") | 6,35:1 |
| Campo | `#F0F0F0` | — | acento sobre campo 5,72:1 |
| Dark | `#17171A` | CLEMA `#000` → adota Muse | 17,44:1 |
| Fonte | Optimistic → `system-ui` (sem licença: usar fallback) | CLEMA `-apple-system`: ambos resolvem para a fonte do sistema | — |
| Raio | pílula 999 · campo 12 · painel 16 · mídia 24 | CLEMA card 12, sheet 16 = Muse | — |
| Espaço | 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 | CLEMA 4/8/12/16/24 = Muse; 6/10/14/20 → mapear para a escala | — |
| Motion | 150 / 300 / 500 ms · `cubic-bezier(.2,0,0,1)` | CLEMA drawer usa a **mesma** curva; 150 ms nos dois | — |
| Toque | 48 (mín. 44) | CLEMA 48 (mín. 44) = Muse | — |
| Viewport móvel | 390×844 (critério de aceite Muse) | CLEMA frame 390×844 = Muse | — |
| Dataviz | rampa `viz-1…4` a partir de `#005AC0`; estado por forma + ícone + texto | — | — |

### Decisões abertas de valor (bloqueiam só o token citado)

| ID | Conflito | Proposta |
|---|---|---|
| DS-1 | O Muse não tem vermelho (erro = preto + ícone). O CLEMA precisa de `bad`/`danger` para a operação. | criar `status.danger` = `#d70015` (CLEMA = POLIS site; 5,25:1) |
| DS-2 | O Muse proíbe verde e laranja. O CLEMA usa `ok` (verde) e `warn` (laranja). | `warning` = `#B25000` (5,07:1); `success` = acento + ícone ✓ (regra Muse "delta positivo = azul") |
| DS-3 | Optimistic é proprietária. | manter `system-ui` até haver licença |

## Consequências

- `packages/ui` atual (`@repo/ui`, starter do Turborepo) é substituído por `@organon/ui`. As primitivas do ADMIN_POLIS (23) são a base.
- `@organon/cleansea-tokens` (acento `#0071E3`) e o consumo direto de `@polis/*` pelos apps viram transitórios. Eles saem quando `@organon/design-system` existir.
- O ADMIN_POLIS (Landing + Dashboard) é importado para o ORGANON.
- A homogeneização só é declarada com os quatro níveis de [ORGANON-DS-VALIDATION-001](../design-system/DESIGN-SYSTEM-CONSOLIDATION.md#7-critério-de-aceite) verificados.
