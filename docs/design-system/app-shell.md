# App Shell ORGANON — especificação (Apple HIG + Microsoft Fluent)

**Origem (fato):** diretriz técnica enviada pelo dono em 2026-12-22. **Tokens:** `packages/design-system/tokens/shell.json` (nível `aprovado` pelo dono em 2026-12-22, decisão SHELL-1). **Implementação:** `AppShell` (`packages/ui/src/layouts/AppShell.tsx`) e `apps/web/app/layouts/app-layout.tsx`.

## 1. Estrutura

```text
+-------------------------------------------------------------------+
| Toolbar (--shell-toolbar-h: 52 · 56 no toque)                     |
| [≡] marca · área atual                         [conta]  [◫]       |
+----+--------------+------------------------------+----------------+
|Rail| Sidebar      | Main Canvas (1fr)            | Inspector      |
| 56 | 260          | mín. 480                     | 300            |
|opc.| 200–320 ↔    | rola sozinho                 | 240–360 ↔      |
+----+--------------+------------------------------+----------------+
```

| Zona | Token | Faixa | Toggle | Estado salvo |
|---|---|---|---|---|
| App Rail | `--shell-rail-w` | 48–64 | — (prop `rail`, opcional) | — |
| Sidebar | `--shell-sidebar-w` | `--shell-sidebar-w-min/max` | `[≡]`, ⌘/Ctrl + B | `organon-shell-sidebar` (aberta, largura) |
| Main Canvas | `--shell-canvas-w-min` | ≥ 480 no desktop | — | — |
| Inspector | `--shell-inspector-w` | `--shell-inspector-w-min/max` | `[◫]`, ⌘/Ctrl + I | `organon-shell-inspector` |
| Toolbar | `--shell-toolbar-h` | 48 / 52 / 56 | — | — |

## 2. Responsividade: Persistent → Overlay → Stacked

| Breakpoint | Sidebar | Inspector | Navegação |
|---|---|---|---|
| `xl` ≥ 1280 | fixa, redimensionável | fixo, redimensionável | sidebar |
| `lg` 1024–1279 | fixa, redimensionável | overlay (sheet lateral) | sidebar |
| `md` 768–1023 | overlay (drawer) | overlay (sheet lateral) | toolbar + drawer |
| `sm` < 768 | — | bottom sheet | tab bar inferior: 4 áreas + "Mais" |

## 3. Requisitos (EARS / RFC 2119)

| Id | Requisito | Verificação |
|---|---|---|
| SH-1 | A partir de `lg`, o shell MUST ter `height: 100dvh` e cada coluna MUST rolar sozinha (`overflow-y: auto`). | teste `app-shell` + captura |
| SH-2 | WHEN a pessoa recolhe um painel, THEN o canvas MUST manter `min-width: --shell-canvas-w-min` sem quebrar o layout. | captura 1280 |
| SH-3 | O botão de painel MUST ter `aria-expanded` e `aria-controls`. | teste |
| SH-4 | WHEN ⌘/Ctrl + B (ou + I) for pressionado fora de um campo de texto, THEN a sidebar (ou o inspector) MUST alternar. | teste |
| SH-5 | WHEN um painel abre em overlay, THEN o foco MUST ficar preso no painel; Esc e o scrim MUST fechar; o foco MUST voltar ao gatilho. | teste |
| SH-6 | Painéis fixos MUST usar borda de 1 px `border-line`; a sombra `shadow-overlay` MUST aparecer só em overlay. | revisão |
| SH-7 | O redimensionador MUST ser `role="separator"` com `aria-valuenow/min/max`; ←/→ mudam 16 px; Home/End vão aos limites. | teste |
| SH-8 | WHEN `prefers-reduced-motion: reduce`, THEN deslizes MUST virar cross-fade de 120 ms. | tokens `reducedMotion` |
| SH-9 | WHEN a rota muda no cliente, THEN o foco MUST ir para o `<h1>` do canvas (`tabindex="-1"`) e o título MUST ser anunciado. | teste |
| SH-10 | A Toolbar MUST ter `padding-top: env(safe-area-inset-top)`; a tab bar e o rodapé da sidebar MUST ter `env(safe-area-inset-bottom)`; as laterais MUST respeitar `env(safe-area-inset-left/right)`. | revisão + `viewport-fit=cover` |
| SH-11 | Alvos MUST medir ≥ 44×44 com toque e SHOULD medir ≥ 32×32 com mouse (`--hit-min-fine`). | medição Playwright |
| SH-12 | A tab bar MUST ter no máximo 5 itens; o restante vai para "Mais". | teste |

## 4. Componentes

- **Segmented Control:** 2 a 4 opções curtas; `role="tablist"`, itens `role="tab"` + `aria-selected`; pílula com `--dur-segmented` e `--ease-segmented`; não recarrega o shell.
- **Disclosure / Accordion:** cabeçalho ≥ 36 (mouse) e 44 (toque); chevron gira 90° em `--dur-chevron`; `aria-expanded` no botão; estado salvo no `localStorage` com a prop `persistKey`.
- **Empty State:** centrado no canvas; ícone ou ilustração neutra, título de 16–18, descrição de 1 linha de 13–14 e ação primária opcional.

## 5. Premissas e limites

- **Premissa:** o App Rail fica disponível como prop, mas o app web não o usa hoje (há 7 áreas; a sidebar basta).
- **Premissa:** o Inspector aparece só nas rotas que passam `aside`; hoje nenhuma rota do shell global passa.
- **Limite:** não foi testado com VoiceOver nem no Safari real.
