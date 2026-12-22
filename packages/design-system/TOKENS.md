# ORGANON · Design tokens e sistema (inventário para auditoria)

> GERADO por packages/design-system/scripts/build.mjs a partir de tokens/*.json e themes/*.json. Não edite à mão: altere a fonte DTCG e rode o build.
> Regerar: `pnpm --filter @organon/design-system build`. Conferir: `pnpm --filter @organon/design-system check`.

## 1. Visão geral

```text
tokens/*.json + themes/{light,dark,mobile}.json   (fonte DTCG, única)
        │  scripts/build.mjs
        ├─► src/generated/tokens.css        :root, [data-theme=dark], reduced-motion
        ├─► src/generated/theme.css         @theme inline (utilitárias Tailwind v4)
        ├─► src/generated/tokens.ts         espelho TS (d3, motion)
        ├─► src/generated/native.js         React Native (Expo)
        ├─► src/generated/illustrations.*   sprite + registro das ilustrações
        └─► TOKENS.md                       este arquivo
consumidores: @organon/ui · apps/web · apps/mobile · odoo-eop (sync-ds.mjs)
```

| Métrica | Valor |
|---|---|
| Tokens (base + claro + móvel) | 139 |
| Sobrescritas do tema dark | 13 |
| Com variável CSS | 126 |
| Com utilitária Tailwind | 61 |
| Nível `aprovado` | 16 |
| Nível `derivado` | 23 |
| Nível `observado` | 36 |
| Nível `proposto` | 64 |

Níveis (ADR-0001): `observado` = medido no SOT · `derivado` = calculado de outro token · `proposto` = sugestão sem decisão · `aprovado` = decisão registrada de pessoa.

## 2. Tokens por arquivo

### 2.1 `themes/light.json` (27)

| Token | CSS | Tailwind | Valor (fonte) | Claro | Escuro | Nível | Origem · decisão |
|---|---|---|---|---|---|---|---|
| `color.bg` | `--color-bg` | `--color-bg` | `{color.palette.white}` | `#FBFAFA` | `#17171A` | aprovado | Canva DAHeZZXltuU (logo ÓRGANON), lido via conector em 2026-12-22 · BRAND-1 |
| `color.text` | `--color-text` | `--color-text` | `{color.palette.black}` | `#000000` | `#FBFAFA` | aprovado | Canva DAHeZZXltuU (logo ÓRGANON), lido via conector em 2026-12-22 · BRAND-1 |
| `color.action` | `--color-action` | `--color-action` | `{color.palette.blue}` | `#2965B0` | `#759BCB` | aprovado | Canva DAHeZZXltuU (logo ÓRGANON), lido via conector em 2026-12-22 · BRAND-1 |
| `color.textMuted` | `--color-text-muted` | `--color-muted` | `rgba(0, 4, 9, 0.59)` | `#00040996` | `#FCFCFC96` | observado | ADMIN_POLIS src/styles/tokens.css |
| `color.field` | `--color-field` | `--color-field` | `{color.palette.gray}` | `#F0F0F0` | `#29292C` | observado | ADMIN_POLIS src/styles/tokens.css |
| `color.bgDark` | `--color-bg-dark` | — | `{color.palette.night}` | `#17171A` | = | observado | ADMIN_POLIS src/styles/tokens.css |
| `color.onAction` | `--color-on-action` | `--color-on-action` | `{color.palette.white}` | `#FBFAFA` | `#17171A` | derivado | ADMIN_POLIS src/styles/tokens.css |
| `color.surface` | `--color-surface` | `--color-surface` | `{color.palette.paper}` | `#FFFFFF` | `#202023` | proposto | ADMIN_POLIS src/styles/tokens.css |
| `color.actionSoft` | `--color-action-soft` | `--color-action-soft` | `color-mix(in srgb, {color.action} 10%, {color.bg})` | `#E6EBF3` | `#20242C` | derivado | ADMIN_POLIS src/styles/tokens.css |
| `color.actionHover` | `--color-action-hover` | `--color-action-hover` | `color-mix(in srgb, {color.action} 88%, {color.palette.black})` | `#24599B` | `#85A6D0` | derivado | ADMIN_POLIS src/styles/tokens.css |
| `color.actionPressed` | `--color-action-pressed` | `--color-action-pressed` | `color-mix(in srgb, {color.action} 76%, {color.palette.black})` | `#1F4D86` | `#95B2D6` | derivado | ADMIN_POLIS src/styles/tokens.css |
| `color.fieldHover` | `--color-field-hover` | `--color-field-hover` | `color-mix(in srgb, {color.text} 6%, {color.field})` | `#E2E2E2` | `#363638` | derivado | ADMIN_POLIS src/styles/tokens.css |
| `color.border` | `--color-border` | `--color-line` | `color-mix(in srgb, {color.text} 10%, transparent)` | `#0000001A` | `#FBFAFA1A` | derivado | ADMIN_POLIS src/styles/tokens.css |
| `color.borderStrong` | `--color-border-strong` | `--color-line-strong` | `color-mix(in srgb, {color.text} 20%, transparent)` | `#00000033` | `#FBFAFA33` | derivado | ADMIN_POLIS src/styles/tokens.css |
| `color.bgSubtle` | `--color-bg-subtle` | `--color-bg-subtle` | `color-mix(in srgb, {color.field} 60%, {color.bg})` | `#F4F4F4` | `#222225` | derivado | ADMIN_POLIS src/styles/tokens.css |
| `color.focus` | `--color-focus` | — | `{color.action}` | `#2965B0` | `#759BCB` | derivado | ADMIN_POLIS src/styles/tokens.css |
| `color.overlay` | `--color-overlay` | — | `rgba(17, 17, 18, 0.4)` | `#11111266` | = | derivado | ADMIN_POLIS src/styles/tokens.css |
| `color.danger` | `--color-danger` | `--color-danger` | `{color.palette.red}` | `#D70015` | `#E66975` | aprovado | ORGANON docs/decisions/ADR-0001-organon-design-system.md · DS-1 |
| `color.warning` | `--color-warning` | `--color-warning` | `{color.palette.amber}` | `#B25000` | `#C68046` | aprovado | ORGANON docs/decisions/ADR-0001-organon-design-system.md · DS-2 |
| `color.success` | `--color-success` | `--color-success` | `{color.action}` | `#2965B0` | `#759BCB` | aprovado | ORGANON docs/decisions/ADR-0001-organon-design-system.md · DS-2 |
| `color.onDanger` | `--color-on-danger` | `--color-on-danger` | `{color.palette.white}` | `#FBFAFA` | `#17171A` | aprovado | ORGANON docs/decisions/ADR-0001-organon-design-system.md · DS-1 |
| `color.brandBlue` | `--color-brand-blue` | `--color-brand-blue` | `{color.palette.blue}` | `#2965B0` | = | aprovado | Canva DAHeZZXltuU (logo ÓRGANON), lido via conector em 2026-12-22 · BRAND-1 |
| `color.brandBlack` | `--color-brand-black` | `--color-brand-black` | `{color.palette.black}` | `#000000` | = | aprovado | Canva DAHeZZXltuU (logo ÓRGANON), lido via conector em 2026-12-22 · BRAND-1 |
| `color.brandCanvas` | `--color-brand-canvas` | `--color-brand-canvas` | `{color.palette.white}` | `#FBFAFA` | = | aprovado | Canva DAHeZZXltuU (logo ÓRGANON), lido via conector em 2026-12-22 · BRAND-1 |
| `color.brandOnBlue` | `--color-brand-on-blue` | `--color-brand-on-blue` | `color-mix(in srgb, {color.palette.paper} 57%, {color.palette.blue})` | `#A3BDDD` | = | derivado | Canva DAHeZZXltuU (logo ÓRGANON), lido via conector em 2026-12-22 · BRAND-1 |
| `color.brandOnBlack` | `--color-brand-on-black` | `--color-brand-on-black` | `color-mix(in srgb, {color.palette.paper} 57%, {color.palette.black})` | `#919191` | = | derivado | Canva DAHeZZXltuU (logo ÓRGANON), lido via conector em 2026-12-22 · BRAND-1 |
| `color.brandWordmark` | `--color-brand-wordmark` | `--color-brand-wordmark` | `color-mix(in srgb, {color.palette.black} 57%, {color.palette.white})` | `#6C6C6C` | = | derivado | Canva DAHeZZXltuU (logo ÓRGANON), lido via conector em 2026-12-22 · BRAND-1 |

### 2.2 `tokens/colors.json` (17)

| Token | CSS | Tailwind | Valor (fonte) | Claro | Escuro | Nível | Origem · decisão |
|---|---|---|---|---|---|---|---|
| `color.palette.white` | — | — | `#FBFAFA` | `#FBFAFA` | = | aprovado | Canva DAHeZZXltuU (logo ÓRGANON), lido via conector em 2026-12-22 · BRAND-1 |
| `color.palette.ink` | — | — | `#111112` | `#111112` | = | observado | ADMIN_POLIS src/styles/tokens.css --color-text |
| `color.palette.blue` | — | — | `#2965B0` | `#2965B0` | = | aprovado | Canva DAHeZZXltuU (logo ÓRGANON), lido via conector em 2026-12-22 · BRAND-1 |
| `color.palette.gray` | — | — | `#F0F0F0` | `#F0F0F0` | = | observado | ADMIN_POLIS src/styles/tokens.css --color-field |
| `color.palette.night` | — | — | `#17171A` | `#17171A` | = | observado | ADMIN_POLIS src/styles/tokens.css --color-bg-dark |
| `color.palette.paper` | — | — | `#FFFFFF` | `#FFFFFF` | = | proposto | ADMIN_POLIS src/styles/tokens.css --color-surface |
| `color.palette.black` | — | — | `#000000` | `#000000` | = | aprovado | Canva DAHeZZXltuU (logo ÓRGANON), lido via conector em 2026-12-22 · BRAND-1 |
| `color.palette.red` | — | — | `#D70015` | `#D70015` | = | aprovado | ORGANON docs/decisions/ADR-0001-organon-design-system.md · DS-1 |
| `color.palette.amber` | — | — | `#B25000` | `#B25000` | = | aprovado | ORGANON docs/decisions/ADR-0001-organon-design-system.md · DS-2 |
| `gradient.showcase` | `--gradient-showcase` | — | `radial-gradient(60% 70% at 95% 105%, color-mix(in srgb, {viz.3} 75%, {color.bg}) 0%, transparent 100%), linear-gradient(180deg, {color.bg} 30%, color-mix(in srgb, {viz.4} 70%, {color.bg}) 100%)` | `radial-gradient(60% 70% at 95% 105%, color-mix(in srgb, #8DB6EC 75%, #FBFAFA) 0%, transparent 100%), linear-gradient(180deg, #FBFAFA 30%, color-mix(in srgb, #C0D8F4 70%, #FBFAFA) 100%)` | `radial-gradient(60% 70% at 95% 105%, color-mix(in srgb, #8DB6EC 75%, #17171A) 0%, transparent 100%), linear-gradient(180deg, #17171A 30%, color-mix(in srgb, #C0D8F4 70%, #17171A) 100%)` | derivado | ADMIN_POLIS src/styles/tokens.css |
| `gradient.panel` | `--gradient-panel` | — | `linear-gradient(180deg, {color.bg}, color-mix(in srgb, {color.action} 14%, {color.bg}))` | `linear-gradient(180deg, #FBFAFA, color-mix(in srgb, #2965B0 14%, #FBFAFA))` | `linear-gradient(180deg, #17171A, color-mix(in srgb, color-mix(in srgb, #2965B0 64%, #FBFAFA) 14%, #17171A))` | derivado | ADMIN_POLIS src/styles/tokens.css |
| `gradient.accent` | `--gradient-accent` | — | `linear-gradient(135deg, {viz.3} 0%, {viz.1} 50%, {viz.4} 100%)` | `linear-gradient(135deg, #8DB6EC 0%, #2965B0 50%, #C0D8F4 100%)` | = | derivado | ADMIN_POLIS src/styles/tokens.css |
| `gradient.poster` | `--gradient-poster` | — | `linear-gradient(160deg, {viz.4} 0%, {color.actionSoft} 55%, {viz.3} 100%)` | `linear-gradient(160deg, #C0D8F4 0%, color-mix(in srgb, #2965B0 10%, #FBFAFA) 55%, #8DB6EC 100%)` | `linear-gradient(160deg, #C0D8F4 0%, color-mix(in srgb, color-mix(in srgb, #2965B0 64%, #FBFAFA) 10%, #17171A) 55%, #8DB6EC 100%)` | derivado | ADMIN_POLIS src/styles/tokens.css |
| `mask.fadeX` | `--mask-fade-x` | — | `linear-gradient(90deg, transparent 0, #000 8%, #000 92%, transparent 100%)` | `linear-gradient(90deg, transparent 0, #000 8%, #000 92%, transparent 100%)` | = | derivado | ADMIN_POLIS src/styles/tokens.css |
| `mask.fadeBottom` | `--mask-fade-bottom` | — | `linear-gradient(180deg, #000 60%, transparent 100%)` | `linear-gradient(180deg, #000 60%, transparent 100%)` | = | derivado | ADMIN_POLIS src/styles/tokens.css |
| `mask.fadeTop` | `--mask-fade-top` | — | `linear-gradient(0deg, #000 60%, transparent 100%)` | `linear-gradient(0deg, #000 60%, transparent 100%)` | = | derivado | ADMIN_POLIS src/styles/tokens.css |
| `mask.radial` | `--mask-radial` | — | `radial-gradient(closest-side, #000 55%, transparent 100%)` | `radial-gradient(closest-side, #000 55%, transparent 100%)` | = | derivado | ADMIN_POLIS src/styles/tokens.css |

### 2.3 `tokens/viz.json` (6)

| Token | CSS | Tailwind | Valor (fonte) | Claro | Escuro | Nível | Origem · decisão |
|---|---|---|---|---|---|---|---|
| `viz.1` | `--viz-1` | `--color-viz-1` | `{color.palette.blue}` | `#2965B0` | = | observado | ADMIN_POLIS CLAUDE.md §4.2 |
| `viz.2` | `--viz-2` | `--color-viz-2` | `#4A8BDB` | `#4A8BDB` | = | observado | ADMIN_POLIS CLAUDE.md §4.2 |
| `viz.3` | `--viz-3` | `--color-viz-3` | `#8DB6EC` | `#8DB6EC` | = | observado | ADMIN_POLIS CLAUDE.md §4.2 |
| `viz.4` | `--viz-4` | `--color-viz-4` | `#C0D8F4` | `#C0D8F4` | = | observado | ADMIN_POLIS CLAUDE.md §4.2 |
| `viz.ink` | `--viz-ink` | `--color-ink` | `{color.palette.ink}` | `#111112` | `#FBFAFA` | observado | ADMIN_POLIS CLAUDE.md §4.2 |
| `viz.gray` | `--viz-gray` | `--color-gray` | `#7A7A80` | `#7A7A80` | = | observado | ADMIN_POLIS CLAUDE.md §4.2 |

### 2.4 `tokens/illustration.json` (10)

| Token | CSS | Tailwind | Valor (fonte) | Claro | Escuro | Nível | Origem · decisão |
|---|---|---|---|---|---|---|---|
| `illustration.color.red` | `--illus-red` | — | `#E2452F` | `#E2452F` | = | proposto | Kit de ícones (Archive.zip → ICONS/tokens.css, 'valores sugeridos: confirmar com o vetor original'), recebido em 2026-12-22 · DS-ICON-1 (pendente) |
| `illustration.color.blue` | `--illus-blue` | — | `#2F55C9` | `#2F55C9` | = | proposto | Kit de ícones (Archive.zip → ICONS/tokens.css, 'valores sugeridos: confirmar com o vetor original'), recebido em 2026-12-22 · DS-ICON-1 (pendente) |
| `illustration.color.navy` | `--illus-navy` | — | `#1B1E6B` | `#1B1E6B` | = | proposto | Kit de ícones (Archive.zip → ICONS/tokens.css, 'valores sugeridos: confirmar com o vetor original'), recebido em 2026-12-22 · DS-ICON-1 (pendente) |
| `illustration.color.ink` | `--illus-ink` | — | `#111111` | `#111111` | = | proposto | Kit de ícones (Archive.zip → ICONS/tokens.css, 'valores sugeridos: confirmar com o vetor original'), recebido em 2026-12-22 · DS-ICON-1 (pendente) |
| `illustration.color.yellow` | `--illus-yellow` | — | `#F2C230` | `#F2C230` | = | proposto | Kit de ícones (Archive.zip → ICONS/tokens.css, 'valores sugeridos: confirmar com o vetor original'), recebido em 2026-12-22 · DS-ICON-1 (pendente) |
| `illustration.color.green` | `--illus-green` | — | `#3E7A4A` | `#3E7A4A` | = | proposto | Kit de ícones (Archive.zip → ICONS/tokens.css, 'valores sugeridos: confirmar com o vetor original'), recebido em 2026-12-22 · DS-ICON-1 (pendente) |
| `illustration.color.bg` | `--illus-bg` | — | `#FFFFFF` | `#FFFFFF` | = | proposto | Kit de ícones (Archive.zip → ICONS/tokens.css, 'valores sugeridos: confirmar com o vetor original'), recebido em 2026-12-22 · DS-ICON-1 (pendente) |
| `illustration.size.sm` | `--illus-size-sm` | — | `32px` | `32px` | = | proposto | Kit de ícones (Archive.zip → ICONS/tokens.css, 'valores sugeridos: confirmar com o vetor original'), recebido em 2026-12-22 · DS-ICON-1 (pendente) |
| `illustration.size.md` | `--illus-size-md` | — | `64px` | `64px` | = | proposto | Kit de ícones (Archive.zip → ICONS/tokens.css, 'valores sugeridos: confirmar com o vetor original'), recebido em 2026-12-22 · DS-ICON-1 (pendente) |
| `illustration.size.lg` | `--illus-size-lg` | — | `128px` | `128px` | = | proposto | Kit de ícones (Archive.zip → ICONS/tokens.css, 'valores sugeridos: confirmar com o vetor original'), recebido em 2026-12-22 · DS-ICON-1 (pendente) |

### 2.5 `tokens/typography.json` (16)

| Token | CSS | Tailwind | Valor (fonte) | Claro | Escuro | Nível | Origem · decisão |
|---|---|---|---|---|---|---|---|
| `font.family.sans` | `--font-sans` | `--font-sans` | `["Optimistic","optimisticAI","system-ui","-apple-system","Segoe UI","Roboto","sans-serif"]` | `["Optimistic","optimisticAI","system-ui","-apple-system","Segoe UI","Roboto","sans-serif"]` | = | aprovado | ADMIN_POLIS src/styles/tokens.css · DS-3 |
| `font.family.mono` | `--font-mono` | `--font-mono` | `["ui-monospace","SF Mono","Menlo","Consolas","monospace"]` | `["ui-monospace","SF Mono","Menlo","Consolas","monospace"]` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `font.size.display` | `--font-display` | `--text-display` | `clamp(2.5rem, 1.6rem + 3vw, 3.9028rem)` | `clamp(2.5rem, 1.6rem + 3vw, 3.9028rem)` | = | observado | ADMIN_POLIS src/styles/tokens.css |
| `font.size.h3` | `--font-h3` | `--text-h3` | `clamp(2rem, 1.7rem + 1vw, 2.5rem)` | `clamp(2rem, 1.7rem + 1vw, 2.5rem)` | = | observado | ADMIN_POLIS src/styles/tokens.css |
| `font.size.titleMd` | `--font-title-md` | `--text-title` | `1.25rem` | `1.25rem` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `font.size.bodyLg` | `--font-body-lg` | `--text-body-lg` | `1.125rem` | `1.125rem` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `font.size.body` | `--font-body` | `--text-body` | `1rem` | `1rem` | = | observado | ADMIN_POLIS src/styles/tokens.css |
| `font.size.cta` | `--font-cta` | `--text-cta` | `0.875rem` | `0.875rem` | = | observado | ADMIN_POLIS src/styles/tokens.css |
| `font.size.label` | `--font-label` | `--text-label` | `0.75rem` | `0.75rem` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `font.lineHeight.display` | `--lh-display` | `--text-display--line-height` | `1.08` | `1.08` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `font.lineHeight.h3` | `--lh-h3` | `--text-h3--line-height` | `1.15` | `1.15` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `font.lineHeight.titleMd` | `--lh-title-md` | `--text-title--line-height` | `1.4` | `1.4` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `font.lineHeight.body` | `--lh-body` | `--text-body-lg--line-height` `--text-body--line-height` | `1.55` | `1.55` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `font.lineHeight.label` | `--lh-label` | `--text-cta--line-height` `--text-label--line-height` | `1.33` | `1.33` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `font.weight.title` | `--weight-title` | — | `500` | `500` | = | observado | ADMIN_POLIS src/styles/tokens.css |
| `font.weight.body` | `--weight-body` | — | `400` | `400` | = | observado | ADMIN_POLIS src/styles/tokens.css |

### 2.6 `tokens/radius.json` (7)

| Token | CSS | Tailwind | Valor (fonte) | Claro | Escuro | Nível | Origem · decisão |
|---|---|---|---|---|---|---|---|
| `radius.pill` | `--radius-pill` | `--radius-pill` | `999px` | `999px` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `radius.hair` | `--radius-hair` | `--radius-hair` | `3px` | `3px` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `radius.tile` | `--radius-tile` | `--radius-tile` | `14px` | `14px` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `radius.field` | `--radius-field` | `--radius-field` | `12px` | `12px` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `radius.panel` | `--radius-panel` | `--radius-panel` | `16px` | `16px` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `radius.media` | `--radius-media` | `--radius-media` | `24px` | `24px` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `radius.xl` | `--radius-xl` | `--radius-xl` | `32px` | `32px` | = | proposto | ADMIN_POLIS src/styles/tokens.css |

### 2.7 `tokens/spacing.json` (28)

| Token | CSS | Tailwind | Valor (fonte) | Claro | Escuro | Nível | Origem · decisão |
|---|---|---|---|---|---|---|---|
| `space.1` | `--space-1` | — | `4px` | `4px` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `space.2` | `--space-2` | — | `8px` | `8px` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `space.3` | `--space-3` | — | `12px` | `12px` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `space.4` | `--space-4` | — | `16px` | `16px` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `space.5` | `--space-5` | — | `24px` | `24px` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `space.6` | `--space-6` | — | `32px` | `32px` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `space.7` | `--space-7` | — | `48px` | `48px` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `space.8` | `--space-8` | — | `64px` | `64px` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `space.9` | `--space-9` | — | `96px` | `96px` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `layout.gutter` | `--gutter` | — | `{space.5}` | `24px` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `layout.sectionY` | `--section-y` | — | `{space.9}` | `96px` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `layout.gapCard` | `--gap-card` | — | `{space.4}` | `16px` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `layout.gapSplit` | `--gap-split` | — | `{space.8}` | `64px` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `layout.container` | `--container` | — | `1200px` | `1200px` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `layout.containerNarrow` | `--container-narrow` | — | `720px` | `720px` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `layout.containerWide` | `--container-wide` | — | `1360px` | `1360px` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `layout.containerSite` | `--container-site` | — | `1440px` | `1440px` | = | observado | ADMIN_POLIS src/styles/tokens.css |
| `layout.containerMedia` | `--container-media` | — | `1074px` | `1074px` | = | observado | ADMIN_POLIS src/styles/tokens.css |
| `layout.navH` | `--nav-h` | — | `72px` | `72px` | = | observado | ADMIN_POLIS src/styles/tokens.css |
| `layout.heroMinH` | `--hero-min-h` | — | `75.75rem` | `75.75rem` | = | observado | ADMIN_POLIS src/styles/tokens.css |
| `layout.featureRowH` | `--feature-row-h` | — | `46.75rem` | `46.75rem` | = | observado | ADMIN_POLIS src/styles/tokens.css |
| `layout.featureMockH` | `--feature-mock-h` | — | `35.5rem` | `35.5rem` | = | observado | ADMIN_POLIS src/styles/tokens.css |
| `layout.showcasePanelH` | `--showcase-panel-h` | — | `37.875rem` | `37.875rem` | = | observado | ADMIN_POLIS src/styles/tokens.css |
| `layout.heroFieldW` | `--hero-field-w` | — | `28.75rem` | `28.75rem` | = | observado | ADMIN_POLIS src/styles/tokens.css |
| `control.hitMin` | `--hit-min` | — | `44px` | `44px` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `control.sm` | `--control-h-sm` | — | `36px` | `36px` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `control.md` | `--control-h-md` | — | `48px` | `48px` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `control.lg` | `--control-h-lg` | — | `56px` | `56px` | = | proposto | ADMIN_POLIS src/styles/tokens.css |

### 2.8 `tokens/elevation.json` (6)

| Token | CSS | Tailwind | Valor (fonte) | Claro | Escuro | Nível | Origem · decisão |
|---|---|---|---|---|---|---|---|
| `shadow.sm` | `--shadow-sm` | `--shadow-sm` | `{"offsetX":"0","offsetY":"1px","blur":"2px","color":"rgba(17, 17, 18, 0.06)"}` | `{"offsetX":"0","offsetY":"1px","blur":"2px","color":"rgba(17, 17, 18, 0.06)"}` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `shadow.float` | `--shadow-float` | `--shadow-float` | `{"offsetX":"0","offsetY":"8px","blur":"24px","color":"rgba(17, 17, 18, 0.08)"}` | `{"offsetX":"0","offsetY":"8px","blur":"24px","color":"rgba(17, 17, 18, 0.08)"}` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `shadow.overlay` | `--shadow-overlay` | `--shadow-overlay` | `{"offsetX":"0","offsetY":"24px","blur":"64px","color":"rgba(17, 17, 18, 0.14)"}` | `{"offsetX":"0","offsetY":"24px","blur":"64px","color":"rgba(17, 17, 18, 0.14)"}` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `z.nav` | `--z-nav` | — | `50` | `50` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `z.sheet` | `--z-sheet` | — | `60` | `60` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `z.modal` | `--z-modal` | — | `70` | `70` | = | proposto | ADMIN_POLIS src/styles/tokens.css |

### 2.9 `tokens/motion.json` (6)

| Token | CSS | Tailwind | Valor (fonte) | Claro | Escuro | Nível | Origem · decisão |
|---|---|---|---|---|---|---|---|
| `motion.duration.fast` | `--dur-fast` | — | `150ms` | `150ms` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `motion.duration.base` | `--dur-base` | — | `300ms` | `300ms` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `motion.duration.slow` | `--dur-slow` | — | `500ms` | `500ms` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `motion.easing.standard` | `--ease-standard` | `--ease-standard` | `[0.2,0,0,1]` | `[0.2,0,0,1]` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `motion.easing.decel` | `--ease-decel` | `--ease-decel` | `[0,0,0,1]` | `[0,0,0,1]` | = | proposto | ADMIN_POLIS src/styles/tokens.css |
| `motion.easing.emphasized` | `--ease-emphasized` | `--ease-emphasized` | `[0.3,0,0,1.15]` | `[0.3,0,0,1.15]` | = | proposto | ADMIN_POLIS src/styles/tokens.css |

### 2.10 `tokens/breakpoints.json` (4)

| Token | CSS | Tailwind | Valor (fonte) | Claro | Escuro | Nível | Origem · decisão |
|---|---|---|---|---|---|---|---|
| `breakpoint.sm` | — | `--breakpoint-sm` | `40rem` | `40rem` | = | proposto | ADMIN_POLIS src/styles/globals.css @theme |
| `breakpoint.md` | — | `--breakpoint-md` | `48rem` | `48rem` | = | proposto | ADMIN_POLIS src/styles/globals.css @theme |
| `breakpoint.lg` | — | `--breakpoint-lg` | `64rem` | `64rem` | = | proposto | ADMIN_POLIS src/styles/globals.css @theme |
| `breakpoint.xl` | — | `--breakpoint-xl` | `80rem` | `80rem` | = | proposto | ADMIN_POLIS src/styles/globals.css @theme |

### 2.11 `themes/mobile.json` (12)

| Token | CSS | Tailwind | Valor (fonte) | Claro | Escuro | Nível | Origem · decisão |
|---|---|---|---|---|---|---|---|
| `mobile.frame.width` | `--mobile-frame-w` | — | `390px` | `390px` | = | observado | CLEMA design-handoff-cleansea-app/README.md §App shell |
| `mobile.frame.height` | `--mobile-frame-h` | — | `844px` | `844px` | = | observado | CLEMA design-handoff-cleansea-app/README.md §App shell |
| `mobile.header.height` | `--mobile-header-h` | — | `56px` | `56px` | = | observado | CLEMA design-handoff-cleansea-app/README.md §App shell |
| `mobile.bottomBar.height` | `--mobile-bottom-bar-h` | — | `68px` | `68px` | = | observado | CLEMA design-handoff-cleansea-app/README.md §App shell |
| `mobile.drawer.width` | `--mobile-drawer-w` | — | `296px` | `296px` | = | observado | CLEMA design-handoff-cleansea-app/README.md §App shell |
| `mobile.fab.size` | `--mobile-fab` | — | `52px` | `52px` | = | observado | CLEMA design-handoff-cleansea-app/README.md §App shell |
| `mobile.touch.min` | `--mobile-touch-min` | — | `44px` | `44px` | = | observado | CLEMA design-handoff-cleansea-app/README.md §App shell |
| `mobile.touch.default` | `--mobile-touch` | — | `48px` | `48px` | = | observado | CLEMA design-handoff-cleansea-app/README.md §App shell |
| `mobile.touch.terminal` | `--mobile-touch-terminal` | — | `52px` | `52px` | = | observado | CLEMA design-handoff-cleansea-app/README.md §App shell |
| `mobile.touch.large` | `--mobile-touch-lg` | — | `56px` | `56px` | = | observado | CLEMA design-handoff-cleansea-app/README.md §App shell |
| `mobile.content.padding` | `--mobile-content-pad` | — | `{space.4}` | `16px` | = | derivado | CLEMA design-handoff-cleansea-app/README.md §App shell |
| `mobile.content.gap` | `--mobile-content-gap` | — | `{space.3}` | `12px` | = | derivado | CLEMA design-handoff-cleansea-app/README.md §App shell |

## 3. Marca (BRAND-1, ADR-0005)

| Arquivo | Uso |
|---|---|
| `brand/favicon.ico` | Ícone de app / favicon |
| `brand/organon-icon-512.png` | Ícone de app / favicon |
| `brand/organon-lockup-black.png` | Logo completo |
| `brand/organon-lockup-blue.png` | Logo completo |
| `brand/organon-symbol-black.png` | Símbolo |
| `brand/organon-symbol-blue.png` | Símbolo |
| `brand/organon-wordmark.png` | Palavra |

Componente: `<Logo variant="lockup|symbol|wordmark" tone="blue|black" />` (`@organon/ui`).

## 4. Ilustrações temáticas (cards e infográficos)

Paleta fechada: `--illus-red` #E2452F · `--illus-blue` #2F55C9 · `--illus-navy` #1B1E6B · `--illus-ink` #111111 · `--illus-yellow` #F2C230 · `--illus-green` #3E7A4A · `--illus-bg` #FFFFFF.

| Categoria | Com SVG | Total |
|---|---|---|
| agropecuária | 7 | 7 |
| alimentação | 1 | 1 |
| animais | 8 | 8 |
| assistência social | 1 | 1 |
| ciência e tecnologia | 3 | 3 |
| comunicação | 2 | 2 |
| cultura e religião | 1 | 1 |
| dados e indicadores | 6 | 6 |
| defesa e segurança | 1 | 1 |
| desastres e emergências | 2 | 2 |
| economia e finanças | 5 | 5 |
| educação | 9 | 9 |
| energia e clima | 9 | 9 |
| forma abstrata | 9 | 9 |
| habitação | 26 | 26 |
| instituições e governo | 15 | 15 |
| interface | 1 | 1 |
| justiça | 2 | 2 |
| lazer, esporte e cultura | 3 | 3 |
| meio ambiente | 11 | 11 |
| mobilidade e sinalização | 1 | 1 |
| participação cívica | 4 | 4 |
| pessoas e comunidade | 15 | 15 |
| relações internacionais | 1 | 1 |
| saúde | 19 | 19 |
| serviços e atendimento | 9 | 9 |
| tecnologia e conectividade | 4 | 4 |
| território | 7 | 7 |
| trabalho e indústria | 4 | 4 |
| transporte | 9 | 9 |
| água e saneamento | 5 | 5 |
| **Total** | **200** | **200** |

| Slug | Categoria | Status | Origem |
|---|---|---|---|
| `casa-abrigo` | habitação | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `aviacao` | transporte | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `telecomunicacoes` | tecnologia e conectividade | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `internet` | tecnologia e conectividade | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `planejamento-tecnico` | trabalho e indústria | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `leitura` | educação | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `comunidade` | habitação | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `marcador` | forma abstrata | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `edificio-construcao` | habitação | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `busca` | tecnologia e conectividade | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `saude-mental-neurologia` | saúde | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `saude-cardiovascular` | saúde | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `saude-respiratoria` | saúde | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `medicamentos` | saúde | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `beneficio-financeiro` | economia e finanças | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `unidade-federativa` | território | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `unidade-federativa-2` | território | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `arvore` | meio ambiente | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `vegetacao` | meio ambiente | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `palmeira` | meio ambiente | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `florestas` | meio ambiente | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `diversidade-grupos-populacionais` | pessoas e comunidade | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `energia-solar` | energia e clima | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `calor` | energia e clima | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `clima-arido-semiarido` | meio ambiente | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `saude-mental-neurociencia` | saúde | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `pecuaria` | agropecuária | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `bairro-cidade` | habitação | rascunho | âncora autoral ORGANON, 2026-12-22 |
| `pecuaria-leiteira` | agropecuária | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `bairro-cidade-2` | habitação | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `animais-domesticos-caes` | animais | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `pesca` | agropecuária | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `cidadao-trabalhador` | pessoas e comunidade | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `fauna-silvestre` | animais | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `lavoura-campo` | agropecuária | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `incendio-erupcao` | desastres e emergências | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `cuidado-doacao` | saúde | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `saude-materna-e-infantil` | saúde | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `familia-cuidado` | pessoas e comunidade | rascunho | âncora autoral ORGANON, 2026-12-22 |
| `sede-de-governo` | instituições e governo | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `predio-publico` | instituições e governo | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `predio-publico-classico` | instituições e governo | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `patrimonio-historico` | cultura e religião | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `clima` | energia e clima | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `industria` | trabalho e indústria | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `emprego` | trabalho e indústria | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `acolhimento` | pessoas e comunidade | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `predio-residencial` | habitação | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `casa` | habitação | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `bairro-comunidade` | habitação | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `lar` | habitação | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `livros-acervo` | educação | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `livros-conhecimento` | educação | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `documentos-tecnologia` | forma abstrata | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `estatisticas` | dados e indicadores | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `documentos-telas` | dados e indicadores | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `escola-estudante` | educação | rascunho | âncora autoral ORGANON, 2026-12-22 |
| `retrato` | pessoas e comunidade | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `casal` | pessoas e comunidade | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `trabalhador-rural` | agropecuária | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `retrato-com-folha` | pessoas e comunidade | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `saude-respiratoria-2` | saúde | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `poupanca` | economia e finanças | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `unidade-federativa-3` | território | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `montanha-geometria` | forma abstrata | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `montanha-geometria-2` | forma abstrata | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `acesso-convergencia` | instituições e governo | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `casa-2` | habitação | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `pagamento-beneficio` | economia e finanças | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `edificio-moradia` | habitação | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `premio` | forma abstrata | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `orcamento` | dados e indicadores | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `simbolo-de-linhas` | forma abstrata | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `montanha-geometria-3` | forma abstrata | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `emblema` | instituições e governo | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `tribunal-banco-instituicao` | instituições e governo | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `casa-rural` | habitação | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `casa-celeiro` | habitação | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `casa-3` | habitação | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `clima-arido-semiarido-2` | meio ambiente | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `casa-garagem` | habitação | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `casa-de-tijolos` | habitação | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `casa-4` | habitação | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `casa-5` | habitação | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `localizacao` | mobilidade e sinalização | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `unidade-federativa-4` | território | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `cavalo` | animais | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `cidadao` | pessoas e comunidade | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `dialogo-participacao` | participação cívica | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `ensino-superior` | educação | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `voto` | participação cívica | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `cupula` | forma abstrata | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `sol-nascente` | energia e clima | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `justica` | justiça | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `saude-respiratoria-3` | saúde | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `moeda` | economia e finanças | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `transporte-rodoviario` | transporte | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `circulo` | forma abstrata | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `sol` | energia e clima | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `animais-domesticos-caes-2` | animais | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `edificio-comunitario` | habitação | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `biodiversidade-marinha` | meio ambiente | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `aprovacao` | serviços e atendimento | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `saude-mental-cuidado` | saúde | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `esporte` | lazer, esporte e cultura | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `diversidade` | pessoas e comunidade | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `estacao` | instituições e governo | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `transporte-individual` | transporte | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `forcas-armadas` | defesa e segurança | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `prazo` | serviços e atendimento | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `meta` | dados e indicadores | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `familia-protecao-da-infancia` | pessoas e comunidade | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `escrita` | educação | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `ouvidoria` | serviços e atendimento | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `escola-universidade-publica` | educação | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `transporte-ferroviario` | transporte | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `energia-eletrica` | energia e clima | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `infancia` | pessoas e comunidade | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `mulher` | pessoas e comunidade | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `servicos-digitais` | tecnologia e conectividade | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `abastecimento` | água e saneamento | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `alimentacao` | alimentação | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `desempenho` | dados e indicadores | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `indicadores` | dados e indicadores | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `frio` | energia e clima | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `cuidado-saude-geral` | saúde | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `maternidade` | saúde | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `envio` | serviços e atendimento | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `cidade` | habitação | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `usuario` | pessoas e comunidade | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `logistica` | transporte | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `animais-domesticos-gatos` | animais | rascunho | âncora autoral ORGANON, 2026-12-22 |
| `pronto-atendimento` | saúde | rascunho | âncora autoral ORGANON, 2026-12-22 |
| `aves-fauna-silvestre` | animais | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `gestacao` | saúde | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `transporte-coletivo` | transporte | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `aves-paz` | animais | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `edificio-institucional` | instituições e governo | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `ajuda` | assistência social | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `pesquisa` | ciência e tecnologia | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `transporte-escolar` | educação | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `transporte-publico-urbano` | transporte | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `cidade-portuaria` | território | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `incendio-defesa-civil` | desastres e emergências | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `dialogo-debate` | participação cívica | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `rodovias` | transporte | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `exames-de-imagem` | saúde | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `ciencia-e-tecnologia` | ciência e tecnologia | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `acesso-entrada` | serviços e atendimento | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `tratamento` | saúde | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `comunicacao` | comunicação | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `habitacao-coletiva` | habitação | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `predio-institucional` | instituições e governo | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `cidade-urbanismo` | território | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `petroleo-e-gas` | energia e clima | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `transporte-maritimo` | transporte | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `bairro` | habitação | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `servidor-publico` | trabalho e indústria | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `parceria` | instituições e governo | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `formulario` | serviços e atendimento | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `pagamento-cartao` | economia e finanças | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `relacoes-exteriores` | relações internacionais | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `documentos-arquivo` | serviços e atendimento | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `moradia` | habitação | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `ilhas` | meio ambiente | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `oceano` | meio ambiente | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `bairro-vila` | habitação | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `rins` | saúde | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `pesquisa-cientifica` | ciência e tecnologia | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `poder-legislativo` | instituições e governo | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `petroleo` | energia e clima | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `agua` | água e saneamento | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `agua-potavel` | água e saneamento | rascunho | kit (Archive.zip), C2PA: Claude |
| `saneamento` | água e saneamento | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `campanha` | comunicação | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `nautica` | lazer, esporte e cultura | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `musica` | lazer, esporte e cultura | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `atendimento-domiciliar` | habitação | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `tribunal-banco` | instituições e governo | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `familia` | pessoas e comunidade | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `mapa-nacional` | território | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `comunidade-diversa` | pessoas e comunidade | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `sistema-prisional` | justiça | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `lavoura-campo-2` | agropecuária | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `cao-de-assistencia` | animais | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `saude-mental-identidade` | saúde | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `codigo-de-barras` | serviços e atendimento | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `seta-direcional` | interface | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `apoio` | saúde | rascunho | kit (Archive.zip), C2PA: Claude |
| `montanhas` | meio ambiente | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `lago` | meio ambiente | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `atendimento-presencial` | serviços e atendimento | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `higiene` | água e saneamento | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `consulta-publica` | participação cívica | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `biblioteca` | educação | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `abrigo` | habitação | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `correios-ou-escola` | instituições e governo | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `predio-governamental` | instituições e governo | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `poder-executivo` | instituições e governo | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `hortifruti` | agropecuária | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |

Lista completa dos 200 slugs: `illustrations/manifest.json`. Uso: `<Illustration name="agua-potavel" />` ou `<SemanticIcon name="…" variant="illustration" />` (`@organon/ui`).

## 5. Ícones de interface (roteamento semântico)

Os ícones de UI vêm de Lucide (ISC), escolhidos por chave semântica em `packages/ui/src/icons/semantic-icons.json`. O inventário completo está em `packages/ui/docs/Icons.md`.

## 6. Pendências de decisão

| Id | Pergunta | Estado |
|---|---|---|
| DS-ICON-1 | Paleta das ilustrações: manter os valores sugeridos do kit (#2F55C9) ou alinhar ao azul da marca (#2965B0)? | pendente (pessoa) |
| DS-ICON-2 | Revisar e aprovar as 200 ilustrações, uma a uma (etapa 5 do kit); o agente não marca `aprovado` | pendente (pessoa) |
| BRAND-1a | Nome da fonte do logo (Canva só expõe o fontRef) | pendente |
| BRAND-1b | Rampa `--viz-2..4` ainda derivada do azul antigo | pendente |
