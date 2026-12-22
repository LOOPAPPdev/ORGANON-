# Contrato — tokens (`@organon/design-system`)

Dono: `organon-ds-architect`. **Os nomes abaixo são congelados.** Renomear exige pedido ao coordenador e atualização de todos os consumidores.

## Uso
```css
@import 'tailwindcss';
@import '@organon/design-system/tokens.css';
@import '@organon/design-system/theme.css';
```
- TS: `import { color, viz, dur, ease, breakpoints, status } from '@organon/design-system/tokens'`.
- React Native: `import { light, dark, mobile } from '@organon/design-system/native'` (tipos em `native.d.ts`). `light.color.action`, `light.space[4]`, `light.typography.body`, `mobile.header.height` etc.; px = número; cor = `#RRGGBB(AA)` (color-mix resolvido); ms = número; responsivo avaliado no frame 390×844.
- Fonte DTCG: `tokens/*.json` + `themes/{light,dark,mobile}.json` (também exportados como `@organon/design-system/tokens/*.json` e `/themes/*.json`). Saídas versionadas em `src/generated/`: `pnpm --filter @organon/design-system build` regenera, `... check` falha se estiverem desatualizadas.
- Tema: `[data-theme='dark']` no `<html>`.
- Temas de produto (aninháveis): `import '@organon/design-system/organon.css'` na rota e `data-theme='organon'` / `'organon-navy'` no elemento. O build reemite no escopo os tokens derivados. Movimento em TS: `@organon/design-system/organon`. Ver ADR-0006.

## Utilitárias Tailwind garantidas (`@theme`)

`--breakpoint-lg` · `--breakpoint-md` · `--breakpoint-sm` · `--breakpoint-xl` · `--color-action` · `--color-action-hover` · `--color-action-pressed` · `--color-action-soft` · `--color-bg` · `--color-bg-subtle` · `--color-danger` · `--color-field` · `--color-field-hover` · `--color-gray` · `--color-ink` · `--color-line` · `--color-line-strong` · `--color-muted` · `--color-on-action` · `--color-on-danger` · `--color-success` · `--color-surface` · `--color-text` · `--color-viz-1` · `--color-viz-2` · `--color-viz-3` · `--color-viz-4` · `--color-warning` · `--ease-decel` · `--ease-emphasized` · `--ease-standard` · `--font-mono` · `--font-sans` · `--radius-field` · `--radius-hair` · `--radius-media` · `--radius-panel` · `--radius-pill` · `--radius-tile` · `--radius-xl` · `--shadow-float` · `--shadow-overlay` · `--shadow-sm` · `--text-body` · `--text-body--line-height` · `--text-body-lg` · `--text-body-lg--line-height` · `--text-cta` · `--text-cta--line-height` · `--text-display` · `--text-display--line-height` · `--text-h3` · `--text-h3--line-height` · `--text-label` · `--text-label--line-height` · `--text-title` · `--text-title--line-height`

## Variáveis CSS (98 congeladas + 12 aditivas)

- **color**: `--color-action` `--color-action-hover` `--color-action-pressed` `--color-action-soft` `--color-bg` `--color-bg-dark` `--color-bg-subtle` `--color-border` `--color-border-strong` `--color-danger` `--color-field` `--color-field-hover` `--color-focus` `--color-on-action` `--color-on-danger` `--color-overlay` `--color-success` `--color-surface` `--color-text` `--color-text-muted` `--color-warning`
- **container**: `--container` `--container-media` `--container-narrow` `--container-site` `--container-wide`
- **control**: `--control-h-lg` `--control-h-md` `--control-h-sm`
- **dur**: `--dur-base` `--dur-fast` `--dur-slow`
- **ease**: `--ease-decel` `--ease-emphasized` `--ease-standard`
- **feature**: `--feature-mock-h` `--feature-row-h`
- **font**: `--font-body` `--font-body-lg` `--font-cta` `--font-display` `--font-h3` `--font-label` `--font-mono` `--font-sans` `--font-title-md`
- **gap**: `--gap-card` `--gap-split`
- **gradient**: `--gradient-accent` `--gradient-panel` `--gradient-poster` `--gradient-showcase`
- **gutter**: `--gutter`
- **hero**: `--hero-field-w` `--hero-min-h`
- **hit**: `--hit-min`
- **lh**: `--lh-body` `--lh-display` `--lh-h3` `--lh-label` `--lh-title-md`
- **mask**: `--mask-fade-bottom` `--mask-fade-top` `--mask-fade-x` `--mask-radial`
- **nav**: `--nav-h`
- **radius**: `--radius-field` `--radius-hair` `--radius-media` `--radius-panel` `--radius-pill` `--radius-tile` `--radius-xl`
- **section**: `--section-y`
- **shadow**: `--shadow-float` `--shadow-overlay` `--shadow-sm`
- **showcase**: `--showcase-panel-h`
- **space**: `--space-1` `--space-2` `--space-3` `--space-4` `--space-5` `--space-6` `--space-7` `--space-8` `--space-9`
- **viz**: `--viz-1` `--viz-2` `--viz-3` `--viz-4` `--viz-gray` `--viz-ink`
- **weight**: `--weight-body` `--weight-title`
- **z**: `--z-modal` `--z-nav` `--z-sheet`
- **mobile** (aditivas, T1.3, medidas do shell CLEMA): `--mobile-bottom-bar-h` `--mobile-content-gap` `--mobile-content-pad` `--mobile-drawer-w` `--mobile-fab` `--mobile-frame-h` `--mobile-frame-w` `--mobile-header-h` `--mobile-touch` `--mobile-touch-lg` `--mobile-touch-min` `--mobile-touch-terminal`

## Regras
- Nenhum consumidor declara `--*` próprio. Exceção só via `packages/design-system/EXCEPTIONS.md`.
- Tema dark: `--color-action`, `--color-on-action`, `--color-action-hover/-pressed`, `--color-danger`, `--color-on-danger` e `--color-warning` têm valores dark **propostos** (AA sobre `#17171A`); nomes inalterados. Ver `packages/design-system/foundations/color.md`.
- DS-1/DS-2/DS-3 aprovados: `--color-danger` `#D70015`, `--color-warning` `#B25000`, `--color-success` = ação; fonte `system-ui` até licença da Optimistic.

## Aditivos e trocas GRID-1 (2026-12-22)

**Quebra:** `--space-N` agora vale N × 4 px. Equivalência: antigo 5 → `--space-6`, 6 → `--space-8`, 7 → `--space-12`, 8 → `--space-16`, 9 → `--space-24`. Valores novos de raio, tipografia, gutter e `--z-*`: `docs/design-system/ui-spec.md`.

**Variáveis fora da lista acima:** `--accent` `--border-subtle` `--color-brand-black` `--color-brand-blue` `--color-brand-canvas` `--color-brand-on-black` `--color-brand-on-blue` `--color-brand-wordmark` `--density-card-pad` `--density-compact-card-pad` `--density-compact-gap` `--density-compact-row-h` `--density-gap` `--density-row-h` `--diagram-border` `--diagram-core` `--diagram-core-w` `--diagram-muted` `--diagram-root` `--diagram-surface` `--diagram-text` `--dur-chevron` `--dur-crossfade` `--dur-disclosure` `--dur-overlay` `--dur-panel` `--dur-segmented` `--ease-disclosure` `--ease-overlay` `--ease-panel` `--ease-segmented` `--font-caption` `--font-page` `--grid-cols` `--grid-gutter` `--grid-master-w` `--grid-max-w` `--grid-read-w` `--hit-min-fine` `--illus-bg` `--illus-blue` `--illus-green` `--illus-ink` `--illus-navy` `--illus-red` `--illus-size-lg` `--illus-size-md` `--illus-size-sm` `--illus-yellow` `--kpi-h` `--lh-caption` `--lh-page` `--logo-h-lg` `--logo-h-md` `--logo-h-sm` `--logo-h-xl` `--measure` `--radius-item` `--radius-tag` `--shell-backdrop-blur` `--shell-backdrop-opacity` `--shell-canvas-w-min` `--shell-inspector-w` `--shell-inspector-w-max` `--shell-inspector-w-min` `--shell-rail-w` `--shell-rail-w-max` `--shell-rail-w-min` `--shell-sidebar-w` `--shell-sidebar-w-max` `--shell-sidebar-w-min` `--shell-toolbar-h` `--shell-toolbar-h-compact` `--space-10` `--space-12` `--space-16` `--space-24` `--status-danger` `--status-success` `--status-warning` `--surface-canvas` `--surface-card` `--surface-muted` `--surface-raised` `--text-primary` `--text-secondary` `--weight-heading` `--z-dropdown` `--z-toast` `--z-tooltip`
