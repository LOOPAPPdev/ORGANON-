# Tipografia

Fonte: CLAUDE.md do SOT §4.4 e §4.5 · ADR-0001 DS-3 · tokens: `tokens/typography.json`.

- Família `--font-sans`: Optimistic → `system-ui`. Optimistic é proprietária: **não embutir** sem licença (DS-3).
- Pesos: títulos **500** (`--weight-title`), nunca bold; corpo 400.
- Escala: display (fluida, 62,4px a 1440) e h3 (40px) só em abertura/landing. No workspace: `title-md` 20/28, `body` 16, `cta` 14/500, `label` 12/16.
- Utilitárias Tailwind: `text-display`, `text-h3`, `text-title`, `text-body-lg`, `text-body`, `text-cta`, `text-label` (já com line-height).
- Campos: 16px (evita zoom no iOS). Microcopy legal/auxiliar: `label` + `--color-text-muted`.
- React Native: `typography.*` em `@organon/design-system/native` traz `fontSize`, `lineHeight` (px) e `fontWeight`; display/h3 avaliados no frame de 390.
