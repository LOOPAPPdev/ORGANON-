# Acessibilidade

Fonte: CLAUDE.md do SOT §9 e §4.3 · README do handoff CLEMA (alvos de toque) · teste: `test/tokens.test.mjs`.

- Contraste: texto 4,5:1, UI e foco 3:1 (WCAG 1.4.3/1.4.11). Verificado no claro e no dark para todos os pares semânticos (texto, muted, ação, status, sobre bg/surface/field/action-soft).
- Foco: anel 2px `--color-focus` com offset 2px (base de `theme.css`).
- Estado nunca só por cor: forma + ícone + texto.
- Alvos de toque: mínimo 44 (`--hit-min`), padrão 48 (`--control-h-md`); no mobile 44/48/52/56 (`--mobile-touch-*`).
- `prefers-reduced-motion` respeitado (ver motion.md).
- Hairlines (`--color-border`) são decorativas; não carregam informação.
