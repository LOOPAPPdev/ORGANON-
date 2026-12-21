# Charts

**Fonte:** `src/charts/`

`@organon/ui/charts`: `BarsViz`, `LinesViz`, `NetworkViz`, `MatrixViz`, `ListViz`, `Iceberg`, `RegionViz`, `VizTable`, geometria (`route`, `validateNetwork`, `icebergGeometry`) e linked brushing (`BrushProvider`, `useBrush`, `useBrushHandlers`).

## Variantes
por `spec.kind`: bars (incl. `diverging`) · lines · network · iceberg (mini/side/full) · list · matrix

## Props
`spec` (tipos em `types.ts`) · `fraction` 0–1 (reveal por etapa, padrão 1) · `label` (nome acessível)

## Estados
reveal progressivo · brushing ativo (`action-soft`/contorno action) · sem dados ("Sem dados para …")

## Acessibilidade
`role=img` + `<title>`/`<desc>` nos SVG; `VizTable` como alternativa "Ver como tabela". Evidência por forma de traço/textura + cor.

## Do
Redes seguem a skill `cld-fluxo-integro` (`validateNetwork` no teste). Dados vêm do consumidor (o ui não tem dados de demo).

## Don't
Sem novos matizes: só `--viz-*`, ink e gray. Nunca gráfico vazio.
