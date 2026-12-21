# BottomSheet

**Fonte:** `src/components/BottomSheet.tsx`

Ações rápidas e confirmação móvel (SOT §4.8 + CLEMA).

## Variantes
`snap`: `peek` (30dvh) · `half` (55dvh) · `full` (92dvh)

## Props
`open` · `onClose` · `title` · `description?` · `snap?` · `onSnapChange?` · `footer?` · `closeLabel?`

## Estados
aberto/fechado · por snap (`data-snap`)

## Acessibilidade
`role=dialog` + `aria-modal`, título em `aria-labelledby`, foco preso, Esc e scrim fecham, foco volta ao gatilho. Alça = botão (clique alterna; ↑/↓ mudam o snap), gesto nunca é a única via.

## Do
Ação primária no `footer` (zona do polegar).

## Don't
Não aninhe sheets. Não use para conteúdo longo de leitura.
