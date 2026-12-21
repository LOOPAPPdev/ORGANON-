# Cor

Fonte: CLAUDE.md do SOT (ADMIN_POLIS) §4.1 e §4.3 · ADR-0001 (DS-1/DS-2) · tokens: `tokens/colors.json` (primitivos), `themes/light.json`, `themes/dark.json`.

- **Camadas.** Primitivos (`color.palette.*`) não viram CSS var. Os semânticos (`--color-*`) apontam para eles; componentes usam só semânticos.
- **Ênfase:** fundo 10 · texto 8 · secundário 5 · **azul 4** · campo 3 · dark 2. O azul (`--color-action`) é escasso: ação primária, item ativo/selecionado e foco. Nunca fundo de área grande.
- **Status:** `--color-danger` `#D70015` (DS-1), `--color-warning` `#B25000` (DS-2), `--color-success` = ação + ícone ✓. Sem verde.
- **Estado nunca só por cor:** forma + preenchimento + ícone + texto (SOT §4.3).
- **Dark** (`[data-theme='dark']`): valores do SOT (`#17171A`, `#FCFCFC`, muted 59%). O azul, o perigo e o aviso do SOT ficam abaixo de 4,5:1 sobre `#17171A` (2,75 · 3,32 · 3,44). Proposta (`proposto`, a aprovar): clarear a própria cor do SOT com `#FCFCFC` — ação `#5B94D6` (5,68:1), perigo `#E76A76` (5,71:1), aviso `#C78047` (5,63:1); texto sobre ação/perigo passa a `#17171A`. Nenhum matiz novo.
- Contraste AA de todos os pares semânticos claro e dark é verificado em `test/tokens.test.mjs`.
