# ADR-0001 — Design System único do ORGANON

| Campo | Valor |
|---|---|
| Estado | **Aceito** (decisão do dono, 2026-12-21) · valores marcados `proposto` aguardam aprovação |
| Autoridade | Fonte de autoridade do design system no ORGANON |
| Substitui (no ORGANON) | ABAP ADR-007 ("ABAP é o único DS"), POLIS CLAUDE.md R1 (Starlink como sistema), ADMIN_POLIS CLAUDE.md §0 (Muse prevalece), decisão D1 de [ORGANON-UNIFICATION-001](../unification/ORGANON-UNIFICATION-001.md) |
| Evidência | [DESIGN-SYSTEM-CONSOLIDATION.md](../design-system/DESIGN-SYSTEM-CONSOLIDATION.md) · `node scripts/ds-audit.mjs` |

## Contexto

O ORGANON incorpora quatro bases visuais. Cada uma se declara a única. Sem uma regra de autoridade, a fusão gera estilos duplicados e regras em conflito.

## Decisão

1. **Uma fonte.** Os tokens, fundamentos e regras visuais ficam só em `packages/design-system`. Os componentes e padrões ficam só em `packages/ui`. Os apps não declaram tokens, cores nem medidas próprias.
2. **Hierarquia de referências** (em conflito, vence a de cima):

| Ordem | Referência | Papel |
|---|---|---|
| 1 | **POLIS Landing** (repositório POLIS, `@polis/tokens`) | SOT visual principal: identidade, tipografia de display, ritmo, padrões gerais, pipeline DTCG |
| 2 | **CLEMA `/app`** (ABAP-MANEGEMENT `clients/prj-01-cleansea`) | SOT de mobile e operação: alvos de toque, shell móvel, densidade, comportamento responsivo |
| 3 | **POLIS Dashboard** (ADMIN_POLIS, Muse) | SOT de analytics: rampa de dataviz, codificação semântica de estado e evidência, workspace |
| 4 | **ABAP (admin)** | Referência complementar para estruturas administrativas: tabelas, formulários, canvas, governança |

3. **Características de produto = temas, nunca forks.** Um produto só muda tokens semânticos via `packages/design-system/themes/<produto>`. Ele nunca recria um componente.
4. **Tudo é refeito.** Cada tela e componente incorporado é reconstruído sobre `packages/ui`. Copiar a interface antiga não conta como migração.
5. **Exceção = registro.** Um desvio só vale com uma linha em `packages/design-system/EXCEPTIONS.md` (o quê, por quê, dono, prazo).
6. **Escopo.** Este ADR governa o ORGANON. Os repositórios de origem mantêm as próprias regras até cada um registrar um ADR de alinhamento (pendente).

## Valores de consolidação (proposto)

Pontos onde as fontes já convergem (fato medido) e a escolha proposta:

| Fundamento | Convergência medida | Proposta |
|---|---|---|
| Acento | POLIS light `#0066cc` = CLEMA `accent-700`/link `#06c` | `accent` = `#0066cc` |
| Erro | POLIS `red-600` = CLEMA `danger` = `#d70015` | `status.error` = `#d70015` (encerra a decisão "sem vermelho" do Muse) |
| Espaço | 4, 8, 12, 16, 24 nas três fontes | escala de 4 pt do POLIS (4 → 192) |
| Motion rápido | 150 ms nas três fontes | `duration.fast` = 150 ms; `reduced` = 1 ms |
| Viewport móvel | POLIS `breakpoint-sm` 390 = frame CLEMA 390 | breakpoints do POLIS (390/768/1024/1440) |
| Display | D-DIN (POLIS, SIL OFL) | `font.display` = D-DIN |
| Texto de UI | Optimistic→`system-ui` (Muse) · `-apple-system` (CLEMA) | `font.text` = pilha do sistema; `font.mono` = `ui-monospace` |
| Toque | CLEMA 48 (mín. 44) · POLIS `target-min` 44 | `target.default` 48, `target.min` 44 |
| Dataviz | Muse: rampa azul + forma/ícone para estado | rampa derivada de `accent`; estado nunca só por cor |

## Consequências

- `packages/ui` atual (`@repo/ui`, starter do Turborepo) é substituído por `@organon/ui`.
- `@organon/cleansea-tokens` e o consumo direto de `@polis/*` pelos apps viram transitórios. Eles saem quando `@organon/design-system` existir.
- O POLIS Dashboard é importado do ADMIN_POLIS para `apps/polis-dashboard`.
- A homogeneização só é declarada com os quatro níveis de [ORGANON-DS-VALIDATION-001](../design-system/DESIGN-SYSTEM-CONSOLIDATION.md#7-critério-de-aceite) verificados.
