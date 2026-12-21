# Dataviz

Fonte: CLAUDE.md do SOT §4.2, §4.3 e §0.1 · tokens: `tokens/viz.json`.

- Rampa: `--viz-1` #005AC0 · `--viz-2` #4A8BDB · `--viz-3` #8DB6EC · `--viz-4` #C0D8F4 · `--viz-ink` · `--viz-gray`. Sequência azul para magnitude/ordem; tinta e cinza para categorias neutras. **Sem novos matizes.**
- Evidência: extraído = viz-1 sólido · inferido = viz-2 tracejado · simulado = viz-3 pontilhado · validado = viz-ink + check-duplo.
- viz-3/viz-4 são preenchimentos: não usar como texto nem como única marca sobre `--color-bg` (< 3:1). Rotule ou contorne.
- Dark: `--viz-ink` vira #FCFCFC. viz-1 sobre #17171A dá ~2,7:1 — em marcas finas no dark use `--color-action` (claro no dark) ou contorno; a rampa não muda (pendente de decisão).
- Painéis de visualização em `--gradient-panel`. Diagramas sistêmicos: skill `cld-fluxo-integro`, paleta branca.
- Viz em SVG/d3 usa `viz.*` de `@organon/design-system/tokens` (CSS var, segue o tema).
