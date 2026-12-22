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
| Tokens (base + claro + móvel) | 213 |
| Sobrescritas do tema dark | 20 |
| Com variável CSS | 200 |
| Com utilitária Tailwind | 67 |
| Nível `aprovado` | 153 |
| Nível `derivado` | 27 |
| Nível `observado` | 32 |
| Nível `proposto` | 1 |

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
| `color.brandWordmark` | `--color-brand-wordmark` | `--color-brand-wordmark` | `color-mix(in srgb, {color.palette.black} 57%, {color.palette.white})` | `#6C6C6C` | `#BBBABB` | derivado | Canva DAHeZZXltuU (logo ÓRGANON), lido via conector em 2026-12-22 · BRAND-1 |

### 2.2 `tokens/colors.json` (17)

| Token | CSS | Tailwind | Valor (fonte) | Claro | Escuro | Nível | Origem · decisão |
|---|---|---|---|---|---|---|---|
| `color.palette.white` | — | — | `#FBFAFA` | `#FBFAFA` | = | aprovado | Canva DAHeZZXltuU (logo ÓRGANON), lido via conector em 2026-12-22 · BRAND-1 |
| `color.palette.ink` | — | — | `#111112` | `#111112` | = | observado | ADMIN_POLIS src/styles/tokens.css --color-text |
| `color.palette.blue` | — | — | `#2965B0` | `#2965B0` | = | aprovado | Canva DAHeZZXltuU (logo ÓRGANON), lido via conector em 2026-12-22 · BRAND-1 |
| `color.palette.gray` | — | — | `#F0F0F0` | `#F0F0F0` | = | observado | ADMIN_POLIS src/styles/tokens.css --color-field |
| `color.palette.night` | — | — | `#17171A` | `#17171A` | = | observado | ADMIN_POLIS src/styles/tokens.css --color-bg-dark |
| `color.palette.paper` | — | — | `#FFFFFF` | `#FFFFFF` | = | aprovado | ADMIN_POLIS src/styles/tokens.css --color-surface |
| `color.palette.black` | — | — | `#000000` | `#000000` | = | aprovado | Canva DAHeZZXltuU (logo ÓRGANON), lido via conector em 2026-12-22 · BRAND-1 |
| `color.palette.red` | — | — | `#D70015` | `#D70015` | = | aprovado | ORGANON docs/decisions/ADR-0001-organon-design-system.md · DS-1 |
| `color.palette.amber` | — | — | `#B25000` | `#B25000` | = | aprovado | ORGANON docs/decisions/ADR-0001-organon-design-system.md · DS-2 |
| `gradient.showcase` | `--gradient-showcase` | — | `radial-gradient(60% 70% at 95% 105%, color-mix(in srgb, {viz.3} 75%, {color.bg}) 0%, transparent 100%), linear-gradient(180deg, {color.bg} 30%, color-mix(in srgb, {viz.4} 70%, {color.bg}) 100%)` | `radial-gradient(60% 70% at 95% 105%, color-mix(in srgb, color-mix(in srgb, #2965B0 50%, #FBFAFA) 75%, #FBFAFA) 0%, transparent 100%), linear-gradient(180deg, #FBFAFA 30%, color-mix(in srgb, color-mix(in srgb, #2965B0 25%, #FBFAFA) 70%, #FBFAFA) 100%)` | `radial-gradient(60% 70% at 95% 105%, color-mix(in srgb, color-mix(in srgb, #2965B0 50%, #FBFAFA) 75%, #17171A) 0%, transparent 100%), linear-gradient(180deg, #17171A 30%, color-mix(in srgb, color-mix(in srgb, #2965B0 25%, #FBFAFA) 70%, #17171A) 100%)` | derivado | ADMIN_POLIS src/styles/tokens.css |
| `gradient.panel` | `--gradient-panel` | — | `linear-gradient(180deg, {color.bg}, color-mix(in srgb, {color.action} 14%, {color.bg}))` | `linear-gradient(180deg, #FBFAFA, color-mix(in srgb, #2965B0 14%, #FBFAFA))` | `linear-gradient(180deg, #17171A, color-mix(in srgb, color-mix(in srgb, #2965B0 64%, #FBFAFA) 14%, #17171A))` | derivado | ADMIN_POLIS src/styles/tokens.css |
| `gradient.accent` | `--gradient-accent` | — | `linear-gradient(135deg, {viz.3} 0%, {viz.1} 50%, {viz.4} 100%)` | `linear-gradient(135deg, color-mix(in srgb, #2965B0 50%, #FBFAFA) 0%, #2965B0 50%, color-mix(in srgb, #2965B0 25%, #FBFAFA) 100%)` | = | derivado | ADMIN_POLIS src/styles/tokens.css |
| `gradient.poster` | `--gradient-poster` | — | `linear-gradient(160deg, {viz.4} 0%, {color.actionSoft} 55%, {viz.3} 100%)` | `linear-gradient(160deg, color-mix(in srgb, #2965B0 25%, #FBFAFA) 0%, color-mix(in srgb, #2965B0 10%, #FBFAFA) 55%, color-mix(in srgb, #2965B0 50%, #FBFAFA) 100%)` | `linear-gradient(160deg, color-mix(in srgb, #2965B0 25%, #FBFAFA) 0%, color-mix(in srgb, color-mix(in srgb, #2965B0 64%, #FBFAFA) 10%, #17171A) 55%, color-mix(in srgb, #2965B0 50%, #FBFAFA) 100%)` | derivado | ADMIN_POLIS src/styles/tokens.css |
| `mask.fadeX` | `--mask-fade-x` | — | `linear-gradient(90deg, transparent 0, #000 8%, #000 92%, transparent 100%)` | `linear-gradient(90deg, transparent 0, #000 8%, #000 92%, transparent 100%)` | = | derivado | ADMIN_POLIS src/styles/tokens.css |
| `mask.fadeBottom` | `--mask-fade-bottom` | — | `linear-gradient(180deg, #000 60%, transparent 100%)` | `linear-gradient(180deg, #000 60%, transparent 100%)` | = | derivado | ADMIN_POLIS src/styles/tokens.css |
| `mask.fadeTop` | `--mask-fade-top` | — | `linear-gradient(0deg, #000 60%, transparent 100%)` | `linear-gradient(0deg, #000 60%, transparent 100%)` | = | derivado | ADMIN_POLIS src/styles/tokens.css |
| `mask.radial` | `--mask-radial` | — | `radial-gradient(closest-side, #000 55%, transparent 100%)` | `radial-gradient(closest-side, #000 55%, transparent 100%)` | = | derivado | ADMIN_POLIS src/styles/tokens.css |

### 2.3 `tokens/viz.json` (6)

| Token | CSS | Tailwind | Valor (fonte) | Claro | Escuro | Nível | Origem · decisão |
|---|---|---|---|---|---|---|---|
| `viz.1` | `--viz-1` | `--color-viz-1` | `{color.palette.blue}` | `#2965B0` | = | observado | ADMIN_POLIS CLAUDE.md §4.2 |
| `viz.2` | `--viz-2` | `--color-viz-2` | `color-mix(in srgb, {color.palette.blue} 80%, {color.palette.white})` | `#5383BF` | = | derivado | Derivado do azul da marca (BRAND-1) a 80%; auditoria 2026-12-22 (P3/C1) · BRAND-1b (resolvido pelo dono em 2026-12-22: "Corrija os 16") |
| `viz.3` | `--viz-3` | `--color-viz-3` | `color-mix(in srgb, {color.palette.blue} 50%, {color.palette.white})` | `#92B0D5` | = | derivado | Derivado do azul da marca (BRAND-1) a 50%; auditoria 2026-12-22 (P3/C1) · BRAND-1b (resolvido pelo dono em 2026-12-22: "Corrija os 16") |
| `viz.4` | `--viz-4` | `--color-viz-4` | `color-mix(in srgb, {color.palette.blue} 25%, {color.palette.white})` | `#C7D5E8` | = | derivado | Derivado do azul da marca (BRAND-1) a 25%; auditoria 2026-12-22 (P3/C1) · BRAND-1b (resolvido pelo dono em 2026-12-22: "Corrija os 16") |
| `viz.ink` | `--viz-ink` | `--color-ink` | `{color.palette.ink}` | `#111112` | `#FBFAFA` | observado | ADMIN_POLIS CLAUDE.md §4.2 |
| `viz.gray` | `--viz-gray` | `--color-gray` | `#7A7A80` | `#7A7A80` | = | observado | ADMIN_POLIS CLAUDE.md §4.2 |

### 2.4 `tokens/illustration.json` (10)

| Token | CSS | Tailwind | Valor (fonte) | Claro | Escuro | Nível | Origem · decisão |
|---|---|---|---|---|---|---|---|
| `illustration.color.red` | `--illus-red` | — | `#E2452F` | `#E2452F` | = | aprovado | Kit de ícones (Archive.zip → ICONS/tokens.css, 'valores sugeridos: confirmar com o vetor original'), recebido em 2026-12-22 · DS-ICON-1 (pendente) |
| `illustration.color.blue` | `--illus-blue` | — | `{color.palette.blue}` | `#2965B0` | = | derivado | Kit de ícones (Archive.zip → ICONS/tokens.css, 'valores sugeridos: confirmar com o vetor original'), recebido em 2026-12-22; alinhado ao azul da marca #2965B0 em 2026-12-22 (auditoria C1). O SVG-fonte continua com #2F55C9 (sourceHex) para preservar a proveniência C2PA dos originais. · DS-ICON-1 (resolvido pelo dono em 2026-12-22: alinhar ao azul da marca) |
| `illustration.color.navy` | `--illus-navy` | — | `#1B1E6B` | `#1B1E6B` | = | aprovado | Kit de ícones (Archive.zip → ICONS/tokens.css, 'valores sugeridos: confirmar com o vetor original'), recebido em 2026-12-22 · DS-ICON-1 (pendente) |
| `illustration.color.ink` | `--illus-ink` | — | `#111111` | `#111111` | = | aprovado | Kit de ícones (Archive.zip → ICONS/tokens.css, 'valores sugeridos: confirmar com o vetor original'), recebido em 2026-12-22 · DS-ICON-1 (pendente) |
| `illustration.color.yellow` | `--illus-yellow` | — | `#F2C230` | `#F2C230` | = | aprovado | Kit de ícones (Archive.zip → ICONS/tokens.css, 'valores sugeridos: confirmar com o vetor original'), recebido em 2026-12-22 · DS-ICON-1 (pendente) |
| `illustration.color.green` | `--illus-green` | — | `#3E7A4A` | `#3E7A4A` | = | aprovado | Kit de ícones (Archive.zip → ICONS/tokens.css, 'valores sugeridos: confirmar com o vetor original'), recebido em 2026-12-22 · DS-ICON-1 (pendente) |
| `illustration.color.bg` | `--illus-bg` | — | `#FFFFFF` | `#FFFFFF` | = | aprovado | Kit de ícones (Archive.zip → ICONS/tokens.css, 'valores sugeridos: confirmar com o vetor original'), recebido em 2026-12-22 · DS-ICON-1 (pendente) |
| `illustration.size.sm` | `--illus-size-sm` | — | `32px` | `32px` | = | aprovado | Kit de ícones (Archive.zip → ICONS/tokens.css, 'valores sugeridos: confirmar com o vetor original'), recebido em 2026-12-22 · DS-ICON-1 (pendente) |
| `illustration.size.md` | `--illus-size-md` | — | `64px` | `64px` | = | aprovado | Kit de ícones (Archive.zip → ICONS/tokens.css, 'valores sugeridos: confirmar com o vetor original'), recebido em 2026-12-22 · DS-ICON-1 (pendente) |
| `illustration.size.lg` | `--illus-size-lg` | — | `128px` | `128px` | = | aprovado | Kit de ícones (Archive.zip → ICONS/tokens.css, 'valores sugeridos: confirmar com o vetor original'), recebido em 2026-12-22 · DS-ICON-1 (pendente) |

### 2.5 `tokens/typography.json` (21)

| Token | CSS | Tailwind | Valor (fonte) | Claro | Escuro | Nível | Origem · decisão |
|---|---|---|---|---|---|---|---|
| `font.family.sans` | `--font-sans` | `--font-sans` | `["Inter","Segoe UI","system-ui","-apple-system","sans-serif"]` | `["Inter","Segoe UI","system-ui","-apple-system","sans-serif"]` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `font.family.mono` | `--font-mono` | `--font-mono` | `["JetBrains Mono","Cascadia Code","Consolas","monospace"]` | `["JetBrains Mono","Cascadia Code","Consolas","monospace"]` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `font.size.display` | `--font-display` | `--text-display` | `clamp(2.5rem, 1.6rem + 3vw, 3.9028rem)` | `clamp(2.5rem, 1.6rem + 3vw, 3.9028rem)` | = | observado | ADMIN_POLIS src/styles/tokens.css |
| `font.size.h3` | `--font-h3` | `--text-h3` | `clamp(2rem, 1.7rem + 1vw, 2.5rem)` | `clamp(2rem, 1.7rem + 1vw, 2.5rem)` | = | observado | ADMIN_POLIS src/styles/tokens.css |
| `font.size.titleMd` | `--font-title-md` | `--text-title` | `1.125rem` | `1.125rem` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `font.size.bodyLg` | `--font-body-lg` | `--text-body-lg` | `1.125rem` | `1.125rem` | = | aprovado | ADMIN_POLIS src/styles/tokens.css |
| `font.size.body` | `--font-body` | `--text-body` | `0.875rem` | `0.875rem` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `font.size.cta` | `--font-cta` | `--text-cta` | `0.875rem` | `0.875rem` | = | observado | ADMIN_POLIS src/styles/tokens.css |
| `font.size.label` | `--font-label` | `--text-label` | `0.8125rem` | `0.8125rem` | = | aprovado | ADMIN_POLIS src/styles/tokens.css; 0.75rem → 0.8125rem (13 px) em 2026-12-22: legibilidade de rótulos (auditoria Apple HIG H4/H5) |
| `font.size.page` | `--font-page` | `--text-page` | `1.5rem` | `1.5rem` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `font.size.caption` | `--font-caption` | `--text-caption` | `0.75rem` | `0.75rem` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `font.lineHeight.display` | `--lh-display` | `--text-display--line-height` | `1.08` | `1.08` | = | aprovado | ADMIN_POLIS src/styles/tokens.css |
| `font.lineHeight.h3` | `--lh-h3` | `--text-h3--line-height` | `1.15` | `1.15` | = | aprovado | ADMIN_POLIS src/styles/tokens.css |
| `font.lineHeight.titleMd` | `--lh-title-md` | `--text-title--line-height` | `1.33` | `1.33` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `font.lineHeight.body` | `--lh-body` | `--text-body-lg--line-height` `--text-body--line-height` | `1.5` | `1.5` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `font.lineHeight.label` | `--lh-label` | `--text-cta--line-height` `--text-label--line-height` | `1.38` | `1.38` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `font.lineHeight.page` | `--lh-page` | `--text-page--line-height` | `1.25` | `1.25` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `font.lineHeight.caption` | `--lh-caption` | `--text-caption--line-height` | `1.33` | `1.33` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `font.weight.title` | `--weight-title` | — | `500` | `500` | = | observado | ADMIN_POLIS src/styles/tokens.css |
| `font.weight.body` | `--weight-body` | — | `400` | `400` | = | observado | ADMIN_POLIS src/styles/tokens.css |
| `font.weight.heading` | `--weight-heading` | — | `600` | `600` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |

### 2.6 `tokens/radius.json` (9)

| Token | CSS | Tailwind | Valor (fonte) | Claro | Escuro | Nível | Origem · decisão |
|---|---|---|---|---|---|---|---|
| `radius.pill` | `--radius-pill` | `--radius-pill` | `999px` | `999px` | = | aprovado | ADMIN_POLIS src/styles/tokens.css |
| `radius.hair` | `--radius-hair` | `--radius-hair` | `3px` | `3px` | = | aprovado | ADMIN_POLIS src/styles/tokens.css |
| `radius.tile` | `--radius-tile` | `--radius-tile` | `14px` | `14px` | = | aprovado | ADMIN_POLIS src/styles/tokens.css |
| `radius.field` | `--radius-field` | `--radius-field` | `8px` | `8px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `radius.panel` | `--radius-panel` | `--radius-panel` | `12px` | `12px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `radius.media` | `--radius-media` | `--radius-media` | `16px` | `16px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `radius.xl` | `--radius-xl` | `--radius-xl` | `24px` | `24px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `radius.item` | `--radius-item` | `--radius-item` | `8px` | `8px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `radius.tag` | `--radius-tag` | `--radius-tag` | `6px` | `6px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |

### 2.7 `tokens/spacing.json` (32)

| Token | CSS | Tailwind | Valor (fonte) | Claro | Escuro | Nível | Origem · decisão |
|---|---|---|---|---|---|---|---|
| `space.1` | `--space-1` | — | `4px` | `4px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `space.2` | `--space-2` | — | `8px` | `8px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `space.3` | `--space-3` | — | `12px` | `12px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `space.4` | `--space-4` | — | `16px` | `16px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `space.5` | `--space-5` | — | `20px` | `20px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `space.6` | `--space-6` | — | `24px` | `24px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `space.7` | `--space-7` | — | `28px` | `28px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `space.8` | `--space-8` | — | `32px` | `32px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `space.9` | `--space-9` | — | `36px` | `36px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `space.10` | `--space-10` | — | `40px` | `40px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `space.12` | `--space-12` | — | `48px` | `48px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `space.16` | `--space-16` | — | `64px` | `64px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `space.24` | `--space-24` | — | `96px` | `96px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `layout.gutter` | `--gutter` | — | `{space.8}` | `32px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `layout.sectionY` | `--section-y` | — | `{space.24}` | `96px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `layout.gapCard` | `--gap-card` | — | `{space.4}` | `16px` | = | aprovado | ADMIN_POLIS src/styles/tokens.css |
| `layout.gapSplit` | `--gap-split` | — | `{space.16}` | `64px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `layout.container` | `--container` | — | `1200px` | `1200px` | = | aprovado | ADMIN_POLIS src/styles/tokens.css |
| `layout.containerNarrow` | `--container-narrow` | — | `720px` | `720px` | = | aprovado | ADMIN_POLIS src/styles/tokens.css |
| `layout.containerWide` | `--container-wide` | — | `1360px` | `1360px` | = | aprovado | ADMIN_POLIS src/styles/tokens.css |
| `layout.containerSite` | `--container-site` | — | `1440px` | `1440px` | = | observado | ADMIN_POLIS src/styles/tokens.css |
| `layout.containerMedia` | `--container-media` | — | `1074px` | `1074px` | = | observado | ADMIN_POLIS src/styles/tokens.css |
| `layout.navH` | `--nav-h` | — | `72px` | `72px` | = | observado | ADMIN_POLIS src/styles/tokens.css |
| `layout.heroMinH` | `--hero-min-h` | — | `75.75rem` | `75.75rem` | = | observado | ADMIN_POLIS src/styles/tokens.css |
| `layout.featureRowH` | `--feature-row-h` | — | `46.75rem` | `46.75rem` | = | observado | ADMIN_POLIS src/styles/tokens.css |
| `layout.featureMockH` | `--feature-mock-h` | — | `35.5rem` | `35.5rem` | = | observado | ADMIN_POLIS src/styles/tokens.css |
| `layout.showcasePanelH` | `--showcase-panel-h` | — | `37.875rem` | `37.875rem` | = | observado | ADMIN_POLIS src/styles/tokens.css |
| `layout.heroFieldW` | `--hero-field-w` | — | `28.75rem` | `28.75rem` | = | observado | ADMIN_POLIS src/styles/tokens.css |
| `control.hitMin` | `--hit-min` | — | `44px` | `44px` | = | aprovado | ADMIN_POLIS src/styles/tokens.css |
| `control.sm` | `--control-h-sm` | — | `36px` | `36px` | = | aprovado | ADMIN_POLIS src/styles/tokens.css |
| `control.md` | `--control-h-md` | — | `40px` | `40px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `control.lg` | `--control-h-lg` | — | `48px` | `48px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |

### 2.8 `tokens/grid.json` (17)

| Token | CSS | Tailwind | Valor (fonte) | Claro | Escuro | Nível | Origem · decisão |
|---|---|---|---|---|---|---|---|
| `grid.cols` | `--grid-cols` | — | `12` | `12` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `grid.gutter` | `--grid-gutter` | — | `{space.6}` | `24px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `grid.maxW` | `--grid-max-w` | — | `1440px` | `1440px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `grid.readW` | `--grid-read-w` | — | `960px` | `960px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `grid.measure` | `--measure` | — | `70ch` | `70ch` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `grid.masterW` | `--grid-master-w` | — | `360px` | `360px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `grid.kpiH` | `--kpi-h` | — | `112px` | `112px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `density.rowH` | `--density-row-h` | — | `{space.12}` | `48px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `density.cardPad` | `--density-card-pad` | — | `{space.5}` | `20px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `density.gap` | `--density-gap` | — | `{space.6}` | `24px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `density.compactRowH` | `--density-compact-row-h` | — | `{space.9}` | `36px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `density.compactCardPad` | `--density-compact-card-pad` | — | `{space.4}` | `16px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `density.compactGap` | `--density-compact-gap` | — | `{space.4}` | `16px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `logo.sm` | `--logo-h-sm` | — | `{space.4}` | `16px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `logo.md` | `--logo-h-md` | — | `{space.5}` | `20px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `logo.lg` | `--logo-h-lg` | — | `{space.7}` | `28px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `logo.xl` | `--logo-h-xl` | — | `{space.12}` | `48px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |

### 2.9 `tokens/semantic.json` (18)

| Token | CSS | Tailwind | Valor (fonte) | Claro | Escuro | Nível | Origem · decisão |
|---|---|---|---|---|---|---|---|
| `surface.canvas` | `--surface-canvas` | — | `{color.bg}` | `#FBFAFA` | `#17171A` | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `surface.card` | `--surface-card` | — | `{color.surface}` | `#FFFFFF` | `#202023` | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `surface.raised` | `--surface-raised` | — | `{color.surface}` | `#FFFFFF` | `#202023` | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `surface.muted` | `--surface-muted` | — | `{color.bgSubtle}` | `#F4F4F4` | `#222225` | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `role.textPrimary` | `--text-primary` | — | `{color.text}` | `#000000` | `#FBFAFA` | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `role.textSecondary` | `--text-secondary` | — | `{color.textMuted}` | `#00040996` | `#FCFCFC96` | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `role.borderSubtle` | `--border-subtle` | — | `{color.border}` | `#0000001A` | `#FBFAFA1A` | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `role.accent` | `--accent` | — | `{color.action}` | `#2965B0` | `#759BCB` | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `role.success` | `--status-success` | — | `{color.success}` | `#2965B0` | `#759BCB` | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `role.warning` | `--status-warning` | — | `{color.warning}` | `#B25000` | `#C68046` | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `role.danger` | `--status-danger` | — | `{color.danger}` | `#D70015` | `#E66975` | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `diagram.surface` | `--diagram-surface` | — | `#FFFFFF` | `#FFFFFF` | `#202023` | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `diagram.root` | `--diagram-root` | — | `#F3F4F6` | `#F3F4F6` | `#29292C` | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `diagram.border` | `--diagram-border` | — | `#E5E7EB` | `#E5E7EB` | `#FBFAFA1A` | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `diagram.core` | `--diagram-core` | — | `#4B5563` | `#4B5563` | `#FCFCFC96` | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `diagram.coreW` | `--diagram-core-w` | — | `1.5px` | `1.5px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `diagram.text` | `--diagram-text` | — | `#111112` | `#111112` | `#FBFAFA` | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `diagram.muted` | `--diagram-muted` | — | `#4B5563` | `#4B5563` | `#FCFCFC96` | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |

### 2.10 `tokens/elevation.json` (9)

| Token | CSS | Tailwind | Valor (fonte) | Claro | Escuro | Nível | Origem · decisão |
|---|---|---|---|---|---|---|---|
| `shadow.sm` | `--shadow-sm` | `--shadow-sm` | `{"offsetX":"0","offsetY":"1px","blur":"2px","color":"rgba(17, 17, 18, 0.06)"}` | `{"offsetX":"0","offsetY":"1px","blur":"2px","color":"rgba(17, 17, 18, 0.06)"}` | = | aprovado | ADMIN_POLIS src/styles/tokens.css |
| `shadow.float` | `--shadow-float` | `--shadow-float` | `{"offsetX":"0","offsetY":"8px","blur":"24px","color":"rgba(17, 17, 18, 0.08)"}` | `{"offsetX":"0","offsetY":"8px","blur":"24px","color":"rgba(17, 17, 18, 0.08)"}` | = | aprovado | ADMIN_POLIS src/styles/tokens.css |
| `shadow.overlay` | `--shadow-overlay` | `--shadow-overlay` | `{"offsetX":"0","offsetY":"24px","blur":"64px","color":"rgba(17, 17, 18, 0.14)"}` | `{"offsetX":"0","offsetY":"24px","blur":"64px","color":"rgba(17, 17, 18, 0.14)"}` | = | aprovado | ADMIN_POLIS src/styles/tokens.css |
| `z.nav` | `--z-nav` | — | `10` | `10` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `z.sheet` | `--z-sheet` | — | `30` | `30` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `z.modal` | `--z-modal` | — | `40` | `40` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `z.dropdown` | `--z-dropdown` | — | `20` | `20` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `z.toast` | `--z-toast` | — | `50` | `50` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |
| `z.tooltip` | `--z-tooltip` | — | `60` | `60` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 · GRID-1 |

### 2.11 `tokens/motion.json` (6)

| Token | CSS | Tailwind | Valor (fonte) | Claro | Escuro | Nível | Origem · decisão |
|---|---|---|---|---|---|---|---|
| `motion.duration.fast` | `--dur-fast` | — | `150ms` | `150ms` | = | aprovado | ADMIN_POLIS src/styles/tokens.css |
| `motion.duration.base` | `--dur-base` | — | `300ms` | `300ms` | = | aprovado | ADMIN_POLIS src/styles/tokens.css |
| `motion.duration.slow` | `--dur-slow` | — | `500ms` | `500ms` | = | aprovado | ADMIN_POLIS src/styles/tokens.css |
| `motion.easing.standard` | `--ease-standard` | `--ease-standard` | `[0.2,0,0,1]` | `[0.2,0,0,1]` | = | aprovado | ADMIN_POLIS src/styles/tokens.css |
| `motion.easing.decel` | `--ease-decel` | `--ease-decel` | `[0,0,0,1]` | `[0,0,0,1]` | = | aprovado | ADMIN_POLIS src/styles/tokens.css |
| `motion.easing.emphasized` | `--ease-emphasized` | `--ease-emphasized` | `[0.3,0,0,1.15]` | `[0.3,0,0,1.15]` | = | aprovado | ADMIN_POLIS src/styles/tokens.css |

### 2.12 `tokens/breakpoints.json` (4)

| Token | CSS | Tailwind | Valor (fonte) | Claro | Escuro | Nível | Origem · decisão |
|---|---|---|---|---|---|---|---|
| `breakpoint.sm` | — | `--breakpoint-sm` | `40rem` | `40rem` | = | aprovado | ADMIN_POLIS src/styles/globals.css @theme |
| `breakpoint.md` | — | `--breakpoint-md` | `48rem` | `48rem` | = | aprovado | ADMIN_POLIS src/styles/globals.css @theme |
| `breakpoint.lg` | — | `--breakpoint-lg` | `64rem` | `64rem` | = | aprovado | ADMIN_POLIS src/styles/globals.css @theme |
| `breakpoint.xl` | — | `--breakpoint-xl` | `80rem` | `80rem` | = | aprovado | ADMIN_POLIS src/styles/globals.css @theme |

### 2.13 `tokens/shell.json` (25)

| Token | CSS | Tailwind | Valor (fonte) | Claro | Escuro | Nível | Origem · decisão |
|---|---|---|---|---|---|---|---|
| `shell.rail.w` | `--shell-rail-w` | — | `56px` | `56px` | = | aprovado | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| `shell.rail.wMin` | `--shell-rail-w-min` | — | `48px` | `48px` | = | aprovado | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| `shell.rail.wMax` | `--shell-rail-w-max` | — | `64px` | `64px` | = | aprovado | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| `shell.sidebar.w` | `--shell-sidebar-w` | — | `260px` | `260px` | = | aprovado | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| `shell.sidebar.wMin` | `--shell-sidebar-w-min` | — | `200px` | `200px` | = | aprovado | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| `shell.sidebar.wMax` | `--shell-sidebar-w-max` | — | `320px` | `320px` | = | aprovado | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| `shell.inspector.w` | `--shell-inspector-w` | — | `300px` | `300px` | = | aprovado | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 |
| `shell.inspector.wMin` | `--shell-inspector-w-min` | — | `240px` | `240px` | = | aprovado | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| `shell.inspector.wMax` | `--shell-inspector-w-max` | — | `360px` | `360px` | = | aprovado | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| `shell.canvas.wMin` | `--shell-canvas-w-min` | — | `480px` | `480px` | = | aprovado | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| `shell.toolbar.h` | `--shell-toolbar-h` | — | `52px` | `52px` | = | aprovado | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| `shell.toolbar.hCompact` | `--shell-toolbar-h-compact` | — | `48px` | `48px` | = | aprovado | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| `shell.hitFine` | `--hit-min-fine` | — | `32px` | `32px` | = | aprovado | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| `shell.backdrop.blur` | `--shell-backdrop-blur` | — | `8px` | `8px` | = | aprovado | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| `shell.backdrop.opacity` | `--shell-backdrop-opacity` | — | `0.35` | `0.35` | = | aprovado | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| `motion.panel.dur` | `--dur-panel` | — | `220ms` | `220ms` | = | aprovado | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| `motion.panel.ease` | `--ease-panel` | — | `[0.2,0,0,1]` | `[0.2,0,0,1]` | = | aprovado | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| `motion.overlay.dur` | `--dur-overlay` | — | `260ms` | `260ms` | = | aprovado | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| `motion.overlay.ease` | `--ease-overlay` | — | `[0.16,1,0.3,1]` | `[0.16,1,0.3,1]` | = | aprovado | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| `motion.segmented.dur` | `--dur-segmented` | — | `180ms` | `180ms` | = | aprovado | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| `motion.segmented.ease` | `--ease-segmented` | — | `[0.25,0.1,0.25,1]` | `[0.25,0.1,0.25,1]` | = | aprovado | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| `motion.disclosure.dur` | `--dur-disclosure` | — | `200ms` | `200ms` | = | aprovado | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| `motion.disclosure.chevron` | `--dur-chevron` | — | `180ms` | `180ms` | = | aprovado | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| `motion.disclosure.ease` | `--ease-disclosure` | — | `[0,0,0.58,1]` | `[0,0,0.58,1]` | = | aprovado | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| `motion.crossfade` | `--dur-crossfade` | — | `120ms` | `120ms` | = | aprovado | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |

### 2.14 `themes/mobile.json` (12)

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
| `brand/organon-wordmark.png` | Raster do Canva; logo da empresa no Odoo |
| `brand/organon-wordmark.svg` | **Logo oficial** (vetor) |
| `brand/scripts` | Gerador do vetor |

O logo é **só o escrito** ÓRGANON, com a letra própria da marca, em SVG de uma cor (`--color-brand-wordmark`, clareia no tema escuro). Componente: `<Logo size="sm|md|lg|xl" />` (`@organon/ui`), alturas `--logo-h-*`. O ícone quadrado serve só para app e favicon.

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
| `casa-abrigo` | habitação | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `aviacao` | transporte | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `telecomunicacoes` | tecnologia e conectividade | rascunho | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `internet` | tecnologia e conectividade | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `planejamento-tecnico` | trabalho e indústria | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `leitura` | educação | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `comunidade` | habitação | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `marcador` | forma abstrata | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `edificio-construcao` | habitação | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `busca` | tecnologia e conectividade | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `saude-mental-neurologia` | saúde | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `saude-cardiovascular` | saúde | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `saude-respiratoria` | saúde | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `medicamentos` | saúde | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `beneficio-financeiro` | economia e finanças | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `unidade-federativa` | território | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `unidade-federativa-2` | território | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `arvore` | meio ambiente | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `vegetacao` | meio ambiente | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `palmeira` | meio ambiente | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `florestas` | meio ambiente | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `diversidade-grupos-populacionais` | pessoas e comunidade | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `energia-solar` | energia e clima | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `calor` | energia e clima | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `clima-arido-semiarido` | meio ambiente | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `saude-mental-neurociencia` | saúde | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `pecuaria` | agropecuária | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `bairro-cidade` | habitação | aprovado | âncora autoral ORGANON, 2026-12-22 |
| `pecuaria-leiteira` | agropecuária | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `bairro-cidade-2` | habitação | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `animais-domesticos-caes` | animais | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `pesca` | agropecuária | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `cidadao-trabalhador` | pessoas e comunidade | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `fauna-silvestre` | animais | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `lavoura-campo` | agropecuária | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `incendio-erupcao` | desastres e emergências | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `cuidado-doacao` | saúde | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `saude-materna-e-infantil` | saúde | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `familia-cuidado` | pessoas e comunidade | aprovado | âncora autoral ORGANON, 2026-12-22 |
| `sede-de-governo` | instituições e governo | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `predio-publico` | instituições e governo | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `predio-publico-classico` | instituições e governo | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `patrimonio-historico` | cultura e religião | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `clima` | energia e clima | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `industria` | trabalho e indústria | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `emprego` | trabalho e indústria | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `acolhimento` | pessoas e comunidade | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `predio-residencial` | habitação | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `casa` | habitação | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `bairro-comunidade` | habitação | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `lar` | habitação | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `livros-acervo` | educação | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `livros-conhecimento` | educação | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `documentos-tecnologia` | forma abstrata | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `estatisticas` | dados e indicadores | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `documentos-telas` | dados e indicadores | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `escola-estudante` | educação | aprovado | âncora autoral ORGANON, 2026-12-22 |
| `retrato` | pessoas e comunidade | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `casal` | pessoas e comunidade | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `trabalhador-rural` | agropecuária | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `retrato-com-folha` | pessoas e comunidade | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `saude-respiratoria-2` | saúde | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `poupanca` | economia e finanças | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `unidade-federativa-3` | território | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `montanha-geometria` | forma abstrata | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `montanha-geometria-2` | forma abstrata | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `acesso-convergencia` | instituições e governo | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `casa-2` | habitação | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `pagamento-beneficio` | economia e finanças | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `edificio-moradia` | habitação | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `premio` | forma abstrata | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `orcamento` | dados e indicadores | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `simbolo-de-linhas` | forma abstrata | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `montanha-geometria-3` | forma abstrata | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `emblema` | instituições e governo | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `tribunal-banco-instituicao` | instituições e governo | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `casa-rural` | habitação | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `casa-celeiro` | habitação | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `casa-3` | habitação | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `clima-arido-semiarido-2` | meio ambiente | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `casa-garagem` | habitação | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `casa-de-tijolos` | habitação | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `casa-4` | habitação | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `casa-5` | habitação | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `localizacao` | mobilidade e sinalização | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `unidade-federativa-4` | território | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `cavalo` | animais | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `cidadao` | pessoas e comunidade | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `dialogo-participacao` | participação cívica | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `ensino-superior` | educação | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `voto` | participação cívica | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `cupula` | forma abstrata | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `sol-nascente` | energia e clima | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `justica` | justiça | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `saude-respiratoria-3` | saúde | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `moeda` | economia e finanças | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `transporte-rodoviario` | transporte | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `circulo` | forma abstrata | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `sol` | energia e clima | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `animais-domesticos-caes-2` | animais | aprovado | lote 1 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `edificio-comunitario` | habitação | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `biodiversidade-marinha` | meio ambiente | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `aprovacao` | serviços e atendimento | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `saude-mental-cuidado` | saúde | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `esporte` | lazer, esporte e cultura | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `diversidade` | pessoas e comunidade | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `estacao` | instituições e governo | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `transporte-individual` | transporte | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `forcas-armadas` | defesa e segurança | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `prazo` | serviços e atendimento | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `meta` | dados e indicadores | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `familia-protecao-da-infancia` | pessoas e comunidade | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `escrita` | educação | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `ouvidoria` | serviços e atendimento | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `escola-universidade-publica` | educação | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `transporte-ferroviario` | transporte | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `energia-eletrica` | energia e clima | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `infancia` | pessoas e comunidade | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `mulher` | pessoas e comunidade | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `servicos-digitais` | tecnologia e conectividade | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `abastecimento` | água e saneamento | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `alimentacao` | alimentação | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `desempenho` | dados e indicadores | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `indicadores` | dados e indicadores | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `frio` | energia e clima | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `cuidado-saude-geral` | saúde | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `maternidade` | saúde | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `envio` | serviços e atendimento | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `cidade` | habitação | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `usuario` | pessoas e comunidade | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `logistica` | transporte | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `animais-domesticos-gatos` | animais | rascunho | âncora autoral ORGANON, 2026-12-22 |
| `pronto-atendimento` | saúde | aprovado | âncora autoral ORGANON, 2026-12-22 |
| `aves-fauna-silvestre` | animais | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `gestacao` | saúde | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `transporte-coletivo` | transporte | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `aves-paz` | animais | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `edificio-institucional` | instituições e governo | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `ajuda` | assistência social | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `pesquisa` | ciência e tecnologia | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `transporte-escolar` | educação | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `transporte-publico-urbano` | transporte | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `cidade-portuaria` | território | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `incendio-defesa-civil` | desastres e emergências | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `dialogo-debate` | participação cívica | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `rodovias` | transporte | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `exames-de-imagem` | saúde | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `ciencia-e-tecnologia` | ciência e tecnologia | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `acesso-entrada` | serviços e atendimento | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `tratamento` | saúde | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `comunicacao` | comunicação | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `habitacao-coletiva` | habitação | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `predio-institucional` | instituições e governo | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `cidade-urbanismo` | território | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `petroleo-e-gas` | energia e clima | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `transporte-maritimo` | transporte | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `bairro` | habitação | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `servidor-publico` | trabalho e indústria | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `parceria` | instituições e governo | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `formulario` | serviços e atendimento | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `pagamento-cartao` | economia e finanças | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `relacoes-exteriores` | relações internacionais | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `documentos-arquivo` | serviços e atendimento | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `moradia` | habitação | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `ilhas` | meio ambiente | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `oceano` | meio ambiente | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `bairro-vila` | habitação | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `rins` | saúde | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `pesquisa-cientifica` | ciência e tecnologia | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `poder-legislativo` | instituições e governo | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `petroleo` | energia e clima | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `agua` | água e saneamento | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `agua-potavel` | água e saneamento | aprovado | kit (Archive.zip), C2PA: Claude |
| `saneamento` | água e saneamento | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `campanha` | comunicação | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `nautica` | lazer, esporte e cultura | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `musica` | lazer, esporte e cultura | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `atendimento-domiciliar` | habitação | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `tribunal-banco` | instituições e governo | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `familia` | pessoas e comunidade | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `mapa-nacional` | território | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `comunidade-diversa` | pessoas e comunidade | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `sistema-prisional` | justiça | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `lavoura-campo-2` | agropecuária | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `cao-de-assistencia` | animais | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `saude-mental-identidade` | saúde | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `codigo-de-barras` | serviços e atendimento | rascunho | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `seta-direcional` | interface | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `apoio` | saúde | aprovado | kit (Archive.zip), C2PA: Claude |
| `montanhas` | meio ambiente | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `lago` | meio ambiente | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `atendimento-presencial` | serviços e atendimento | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `higiene` | água e saneamento | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `consulta-publica` | participação cívica | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `biblioteca` | educação | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `abrigo` | habitação | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `correios-ou-escola` | instituições e governo | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `predio-governamental` | instituições e governo | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `poder-executivo` | instituições e governo | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |
| `hortifruti` | agropecuária | aprovado | lote 2 (comando_handoff_geracao_em_lote), gerado em 2026-12-22 |

Lista completa dos 200 slugs: `illustrations/manifest.json`. Uso: `<Illustration name="agua-potavel" />` ou `<SemanticIcon name="…" variant="illustration" />` (`@organon/ui`).

## 5. Ícones de interface (roteamento semântico)

Os ícones de UI vêm de Lucide (ISC), escolhidos por chave semântica em `packages/ui/src/icons/semantic-icons.json`. O inventário completo está em `packages/ui/docs/Icons.md`.

## 6. App Shell (diretriz Apple HIG + Microsoft Fluent)

Especificação completa: `docs/design-system/app-shell.md`. Tokens: `tokens/shell.json`. Implementação: `AppShell` em `@organon/ui`.

```text
+---------------------------------------------------------------+
| Toolbar (--shell-toolbar-h 52 · 56 no toque)  [≡] título  [◫]  |
+----+-------------+----------------------------+----------------+
|Rail| Sidebar     | Main Canvas (1fr)          | Inspector      |
| 56 | 260 (200–320)| mín. 480                  | 300 (240–360)  |
+----+-------------+----------------------------+----------------+
```

| Breakpoint | Sidebar | Inspector | Navegação |
|---|---|---|---|
| `xl` ≥ 1280 | fixa | fixo | sidebar (rail opcional) |
| `lg` 1024–1279 | fixa | overlay (sheet) | sidebar |
| `md` 768–1023 | overlay (drawer) | overlay (sheet) | toolbar + drawer |
| `sm` < 768 | sheet "Mais" | bottom sheet | **tab bar** (4 + "Mais") |

Movimento: painel 220 ms `--ease-panel`; overlay 260 ms `--ease-overlay`, scrim com blur 8 px e opacidade 0,35; segmented 180 ms; disclosure 200 ms (chevron 90° em 180 ms). Com Reduce Motion, tudo vira cross-fade de 120 ms.

## 7. Grid, proporções, densidade e tipografia (GRID-1)

Especificação completa, com as 30 seções: `docs/design-system/ui-spec.md`. Primitivas: `Grid`, `Col`, `MasterDetail`, `Measure`, `Diagram`.

| Breakpoint | Colunas | Gutter | Margem | Largura máx. |
|---|---|---|---|---|
| `xl` ≥ 1280 | 12 | 24 | 32 | 1440, centralizado |
| `lg` 1024–1279 | 12 | 20 | 24 | fluida |
| `md` 768–1023 | 8 | 16 | 20 | fluida |
| `sm` < 768 | 4 | 12 | 16 | fluida |

```text
1440 = sidebar 260 | canvas 880 | inspector 300        (≈ 20 : 58 : 22)
KPI      [ 3 ][ 3 ][ 3 ][ 3 ]     gráfico + resumo  [    8    ][  4 ]
painéis  [    6   ][   6    ]     tabela, timeline  [      12       ]
raio interno = raio externo − padding
```

| Elemento | Raio | Padding |
|---|---|---|
| Modal, sheet | 16 | 24 |
| Card | 12 | 20 · compacta 16 |
| Botão, input, segmented | 8 ou pílula | 8 × 12 |
| Item da sidebar | 8 | 6 × 12 |
| Tooltip, tag | 6 | 4 × 8 |

| Papel | Utilitária | Medida |
|---|---|---|
| H1 | `text-page` | 24 / 600 / 1,25 |
| H2 | `text-title` | 18 / 600 / 1,33 |
| H3 | `text-cta` | 14 / 600 / 1,4 |
| Corpo | `text-body` | 14 / 400 / 1,5 (16 no toque) |
| Rótulo | `text-label` | 13 / 500 / 1,38 |
| Legenda | `text-caption` | 12 / 400 / 1,33 |

Densidade: Confortável = linha 48, padding 20, gap 24. Compacta (`data-density="compact"`) = linha 36, padding 16, gap 16. Camadas: nav 10 · dropdown 20 · sheet 30 · modal 40 · toast 50 · tooltip 60.

Diagramas: plano e monocromático. Raiz cinza → módulos brancos em duas colunas → base com borda 1,5. Setas ↓ com respiro de 12; itens separados por `·`. Sem sombra e sem gradiente.

## 8. Pendências de decisão

| Id | Pergunta | Estado |
|---|---|---|
| DS-ICON-1 | Paleta das ilustrações: kit (#2F55C9) ou azul da marca (#2965B0)? | **resolvido**: azul da marca (dono, 2026-12-22, "Corrija os 16") |
| DS-ICON-2 | Aprovar as 200 ilustrações (etapa 5 do kit) | **aprovado** pelo dono em 2026-12-22; 5 redesenhadas por contraste voltaram a `rascunho` |
| BRAND-1a | Nome da fonte do logo | **resolvido**: Copperplate Gothic LT Pro 31AB (lido no PDF do Canva) |
| BRAND-1b | Rampa `--viz-2..4` derivada do azul antigo | **resolvido**: derivada do azul da marca (80/50/25 %) |
| SHELL-1 | Aprovar os tokens de `shell.json` (diretriz do dono) | **aprovado** pelo dono em 2026-12-22 ("Aprovar 61 tokens") |
| GRID-1 | Aprovar grid, densidade, tipografia, raios, camadas e tokens semânticos (adendo do dono) | **aprovado** pelo dono em 2026-12-22 ("aprovo") |
| TOKENS-1 | Aprovar os tokens `proposto` usados em produção (auditoria C7) | **aprovado** pelo dono em 2026-12-22 ("Aprovar 61 tokens"); registro em `docs/design-system/audits/2026-12-22-tokens-para-aprovar.md` |
