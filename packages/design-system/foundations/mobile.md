# Mobile (apresentação CLEMA)

Fonte: README do handoff CLEMA (`design-handoff-cleansea-app/README.md`, §App shell e §Shared patterns) · ADR-0001 §2 · tokens: `themes/mobile.json`.

- O CLEMA contribui **só medidas** de shell e densidade. Cores, tipografia e raios vêm do SOT (os tokens do CLEMA — #0071E3, #248A3D etc. — não entram).
- Frame 390×844 · header 56 · bottom bar 68 · drawer 296 · FAB 52 · toque 44 (mín.) / 48 (padrão) / 52 (terminal) / 56 (resposta grande) · conteúdo com padding 16 e gap 12 (= `space-4`/`space-3`).
- CSS: `--mobile-frame-w/h`, `--mobile-header-h`, `--mobile-bottom-bar-h`, `--mobile-drawer-w`, `--mobile-fab`, `--mobile-touch-min/-/-terminal/-lg`, `--mobile-content-pad/-gap`.
- React Native: `import { light, dark, mobile } from '@organon/design-system/native'` — números em px, cores `#RRGGBB(AA)`, responsivo avaliado em 390.
- Raios do CLEMA (4/6/8/10/28) mapeiam para a escala do SOT: campo 12, painel 16, mídia 24, pílula para chips e botões.
