# Tipografia

Fonte: decisão GRID-1 · ADR-0001 · tokens: `tokens/typography.json`.

- Família `--font-sans`: Inter (OFL, arquivo próprio em `fonts/`). Código: `--font-mono`, JetBrains Mono.
- Pesos: H1 a H3 **600** (`--weight-heading`); rótulos e botões 500 (`--weight-title`); corpo 400.
- Escala: display (fluida, 62,4px a 1440) e h3 (40px) só em abertura/landing. Na tela de trabalho: `page` 24/30, `title-md` 18/24, `body` 14 (16 com toque), `cta` 14/500, `label` 13/18, `caption` 12/16.
- Utilitárias Tailwind: `text-display`, `text-h3`, `text-title`, `text-body-lg`, `text-body`, `text-cta`, `text-label`, `text-page`, `text-caption` (já com line-height).
- Campos: 14 com mouse e 16 com toque (evita zoom no iOS). Microcopy legal/auxiliar: `label` + `--color-text-muted`.
- React Native: `typography.*` em `@organon/design-system/native` traz `fontSize`, `lineHeight` (px) e `fontWeight`; display/h3 avaliados no frame de 390.
