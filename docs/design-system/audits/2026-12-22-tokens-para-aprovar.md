# Registro de aprovação de tokens (auditoria C7, atualizado com GRID-1 em 2026-12-22)

**Fato:** em 2026-12-22 o dono aprovou os 77 tokens GRID-1 ("aprovo") e depois os 61 desta lista ("Aprovar 61 tokens"). A aprovação cobre só tokens, não os 5 ícones redesenhados. **Pendente:** `color.surface` (`--color-surface`, tema claro, `themes/light.json`) ficou fora desta lista por falha da auditoria e segue `proposto`. A coluna "usos" conta ocorrências diretas da var CSS (ou do alias Tailwind) em `apps/web/app` e `packages/ui/src`. O agente não muda `level` para `aprovado`.

| ✓ | Token | CSS | Valor | Usos | Decisão | Origem |
|---|---|---|---|---|---|---|
| [x] | `radius.pill` | `--radius-pill` | `"999px"` | 102 | — | ADMIN_POLIS src/styles/tokens.css |
| [x] | `control.hitMin` | `--hit-min` | `"44px"` | 90 | — | ADMIN_POLIS src/styles/tokens.css |
| [x] | `shadow.float` | `--shadow-float` | `{"offsetX": "0", "offsetY": "8px", "blur": "24px", "color": "rgba(17, 17, 18, 0.08)"}` | 19 | — | ADMIN_POLIS src/styles/tokens.css |
| [x] | `motion.duration.fast` | `--dur-fast` | `"150ms"` | 17 | — | ADMIN_POLIS src/styles/tokens.css |
| [x] | `radius.hair` | `--radius-hair` | `"3px"` | 10 | — | ADMIN_POLIS src/styles/tokens.css |
| [x] | `shadow.sm` | `--shadow-sm` | `{"offsetX": "0", "offsetY": "1px", "blur": "2px", "color": "rgba(17, 17, 18, 0.06)"}` | 8 | — | ADMIN_POLIS src/styles/tokens.css |
| [x] | `control.sm` | `--control-h-sm` | `"36px"` | 7 | — | ADMIN_POLIS src/styles/tokens.css |
| [x] | `motion.duration.base` | `--dur-base` | `"300ms"` | 7 | — | ADMIN_POLIS src/styles/tokens.css |
| [x] | `shadow.overlay` | `--shadow-overlay` | `{"offsetX": "0", "offsetY": "24px", "blur": "64px", "color": "rgba(17, 17, 18, 0.14)"}` | 7 | — | ADMIN_POLIS src/styles/tokens.css |
| [x] | `motion.overlay.dur` | `--dur-overlay` | `"260ms"` | 5 | — | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| [x] | `motion.overlay.ease` | `--ease-overlay` | `[0.16, 1, 0.3, 1]` | 5 | — | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| [x] | `motion.panel.dur` | `--dur-panel` | `"220ms"` | 4 | — | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| [x] | `motion.panel.ease` | `--ease-panel` | `[0.2, 0, 0, 1]` | 4 | — | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| [x] | `font.size.label` | `--font-label` | `"0.8125rem"` | 3 | — | ADMIN_POLIS src/styles/tokens.css; 0.75rem → 0.8125rem (13 px) em 2026-12-22: legibilidade de rótulos (auditoria Apple HIG H4/H5) |
| [x] | `motion.easing.standard` | `--ease-standard` | `[0.2, 0, 0, 1]` | 3 | — | ADMIN_POLIS src/styles/tokens.css |
| [x] | `illustration.color.bg` | `--illus-bg` | `"#FFFFFF"` | 2 | DS-ICON-1 (pendente) | Kit de ícones (Archive.zip → ICONS/tokens.css, 'valores sugeridos: confirmar com o vetor original'), recebido em 2026-12-22 |
| [x] | `layout.containerNarrow` | `--container-narrow` | `"720px"` | 2 | — | ADMIN_POLIS src/styles/tokens.css |
| [x] | `motion.disclosure.chevron` | `--dur-chevron` | `"180ms"` | 2 | — | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| [x] | `motion.disclosure.dur` | `--dur-disclosure` | `"200ms"` | 2 | — | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| [x] | `motion.disclosure.ease` | `--ease-disclosure` | `[0, 0, 0.58, 1]` | 2 | — | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| [x] | `motion.segmented.dur` | `--dur-segmented` | `"180ms"` | 2 | — | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| [x] | `shell.backdrop.blur` | `--shell-backdrop-blur` | `"8px"` | 2 | — | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| [x] | `shell.inspector.wMax` | `--shell-inspector-w-max` | `"360px"` | 2 | — | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| [x] | `shell.sidebar.wMax` | `--shell-sidebar-w-max` | `"320px"` | 2 | — | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| [x] | `shell.toolbar.h` | `--shell-toolbar-h` | `"52px"` | 2 | — | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| [x] | `layout.container` | `--container` | `"1200px"` | 1 | — | ADMIN_POLIS src/styles/tokens.css |
| [x] | `layout.containerWide` | `--container-wide` | `"1360px"` | 1 | — | ADMIN_POLIS src/styles/tokens.css |
| [x] | `motion.crossfade` | `--dur-crossfade` | `"120ms"` | 1 | — | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| [x] | `motion.duration.slow` | `--dur-slow` | `"500ms"` | 1 | — | ADMIN_POLIS src/styles/tokens.css |
| [x] | `motion.segmented.ease` | `--ease-segmented` | `[0.25, 0.1, 0.25, 1]` | 1 | — | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| [x] | `radius.tile` | `--radius-tile` | `"14px"` | 1 | — | ADMIN_POLIS src/styles/tokens.css |
| [x] | `shell.backdrop.opacity` | `--shell-backdrop-opacity` | `0.35` | 1 | — | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| [x] | `shell.canvas.wMin` | `--shell-canvas-w-min` | `"480px"` | 1 | — | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| [x] | `shell.inspector.w` | `--shell-inspector-w` | `"300px"` | 1 | — | Adendo de Grid, Proporções e Tokens Espaciais do dono (Apple HIG + Fluent), recebido em 2026-12-22 |
| [x] | `shell.inspector.wMin` | `--shell-inspector-w-min` | `"240px"` | 1 | — | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| [x] | `shell.rail.w` | `--shell-rail-w` | `"56px"` | 1 | — | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| [x] | `shell.sidebar.w` | `--shell-sidebar-w` | `"260px"` | 1 | — | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| [x] | `shell.sidebar.wMin` | `--shell-sidebar-w-min` | `"200px"` | 1 | — | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| [x] | `breakpoint.lg` | `—` | `"64rem"` | 0 | — | ADMIN_POLIS src/styles/globals.css @theme |
| [x] | `breakpoint.md` | `—` | `"48rem"` | 0 | — | ADMIN_POLIS src/styles/globals.css @theme |
| [x] | `breakpoint.sm` | `—` | `"40rem"` | 0 | — | ADMIN_POLIS src/styles/globals.css @theme |
| [x] | `breakpoint.xl` | `—` | `"80rem"` | 0 | — | ADMIN_POLIS src/styles/globals.css @theme |
| [x] | `color.palette.paper` | `—` | `"#FFFFFF"` | 0 | — | ADMIN_POLIS src/styles/tokens.css --color-surface |
| [x] | `font.lineHeight.display` | `--lh-display` | `1.08` | 0 | — | ADMIN_POLIS src/styles/tokens.css |
| [x] | `font.lineHeight.h3` | `--lh-h3` | `1.15` | 0 | — | ADMIN_POLIS src/styles/tokens.css |
| [x] | `font.size.bodyLg` | `--font-body-lg` | `"1.125rem"` | 0 | — | ADMIN_POLIS src/styles/tokens.css |
| [x] | `illustration.color.green` | `--illus-green` | `"#3E7A4A"` | 0 | DS-ICON-1 (pendente) | Kit de ícones (Archive.zip → ICONS/tokens.css, 'valores sugeridos: confirmar com o vetor original'), recebido em 2026-12-22 |
| [x] | `illustration.color.ink` | `--illus-ink` | `"#111111"` | 0 | DS-ICON-1 (pendente) | Kit de ícones (Archive.zip → ICONS/tokens.css, 'valores sugeridos: confirmar com o vetor original'), recebido em 2026-12-22 |
| [x] | `illustration.color.navy` | `--illus-navy` | `"#1B1E6B"` | 0 | DS-ICON-1 (pendente) | Kit de ícones (Archive.zip → ICONS/tokens.css, 'valores sugeridos: confirmar com o vetor original'), recebido em 2026-12-22 |
| [x] | `illustration.color.red` | `--illus-red` | `"#E2452F"` | 0 | DS-ICON-1 (pendente) | Kit de ícones (Archive.zip → ICONS/tokens.css, 'valores sugeridos: confirmar com o vetor original'), recebido em 2026-12-22 |
| [x] | `illustration.color.yellow` | `--illus-yellow` | `"#F2C230"` | 0 | DS-ICON-1 (pendente) | Kit de ícones (Archive.zip → ICONS/tokens.css, 'valores sugeridos: confirmar com o vetor original'), recebido em 2026-12-22 |
| [x] | `illustration.size.lg` | `--illus-size-lg` | `"128px"` | 0 | DS-ICON-1 (pendente) | Kit de ícones (Archive.zip → ICONS/tokens.css, 'valores sugeridos: confirmar com o vetor original'), recebido em 2026-12-22 |
| [x] | `illustration.size.md` | `--illus-size-md` | `"64px"` | 0 | DS-ICON-1 (pendente) | Kit de ícones (Archive.zip → ICONS/tokens.css, 'valores sugeridos: confirmar com o vetor original'), recebido em 2026-12-22 |
| [x] | `illustration.size.sm` | `--illus-size-sm` | `"32px"` | 0 | DS-ICON-1 (pendente) | Kit de ícones (Archive.zip → ICONS/tokens.css, 'valores sugeridos: confirmar com o vetor original'), recebido em 2026-12-22 |
| [x] | `layout.gapCard` | `--gap-card` | `"{space.4}"` | 0 | — | ADMIN_POLIS src/styles/tokens.css |
| [x] | `motion.easing.decel` | `--ease-decel` | `[0, 0, 0, 1]` | 0 | — | ADMIN_POLIS src/styles/tokens.css |
| [x] | `motion.easing.emphasized` | `--ease-emphasized` | `[0.3, 0, 0, 1.15]` | 0 | — | ADMIN_POLIS src/styles/tokens.css |
| [x] | `shell.hitFine` | `--hit-min-fine` | `"32px"` | 0 | — | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| [x] | `shell.rail.wMax` | `--shell-rail-w-max` | `"64px"` | 0 | — | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| [x] | `shell.rail.wMin` | `--shell-rail-w-min` | `"48px"` | 0 | — | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
| [x] | `shell.toolbar.hCompact` | `--shell-toolbar-h-compact` | `"48px"` | 0 | — | Diretriz de App Shell do dono (Apple HIG + Microsoft Fluent), recebida em 2026-12-22 |
